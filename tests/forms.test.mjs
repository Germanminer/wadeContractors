/** Contact form: save first, then send. Run it with `pnpm test`. It uses a database in memory and a false Resend. */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { readEditing, setEditing } from "../src/lib/forms/cms-access.ts";
import { readDashboardRequest } from "../src/lib/forms/dashboard-key.ts";
import { makeSignInCode, spendSignInCode } from "../src/lib/forms/sign-in.ts";
import { listMessages, readStates, receiveMessage, sendSaved, sendTest } from "../src/lib/forms/messages.ts";

/** The part of D1 that the module uses, on node:sqlite. */
function d1(db) {
	const prepare = (sql, values = []) => ({
		bind: (...next) => prepare(sql, next),
		first: async (column) => { const row = db.prepare(sql).get(...values); return (column ? row?.[column] : row) ?? null; },
		all: async () => ({ results: db.prepare(sql).all(...values) }),
		run: async () => db.prepare(sql).run(...values),
	});
	return { prepare };
}

function setup({ answers = [], email = "client@example.co.nz", now = "2026-12-25T00:00:00.000Z" } = {}) {
	const sqlite = new DatabaseSync(":memory:");
	sqlite.exec(`CREATE TABLE messages (id text PRIMARY KEY, name text, email text, phone text, subject text, text text, status text, error text, sends numeric,
		resend_id text, sent_at text, is_test integer, history text, created_at text, updated_at text);
		CREATE TABLE site_settings (id integer PRIMARY KEY, email text, _status text)`);
	sqlite.prepare("INSERT INTO site_settings VALUES (1, ?, 'published')").run(email);
	const sent = [];
	const deps = {
		db: d1(sqlite), siteName: "Test Site", resendKey: "re_test", from: "website@example.co.nz", now: () => new Date(deps.time), time: now,
		fetcher: async (url, init) => {
			sent.push({ url, key: init.headers["Idempotency-Key"], ...JSON.parse(init.body) });
			const answer = answers.shift() ?? 200;
			if (answer === "down") throw new Error("down");
			return Response.json(answer === 200 ? { id: `resend-${sent.length}` } : { message: "The domain is not verified" }, { status: answer });
		},
	};
	return { sqlite, deps, sent };
}
const visitor = { name: "Sam", email: "sam@example.com", phone: "027 123 4567", subject: "Website message from Sam\r\nBcc: other@example.com", text: "Hello" };

test("a message is saved, then sent to the address in Site settings", async () => {
	const { deps, sent } = setup();
	assert.equal(await receiveMessage(deps, visitor), true);
	const [message] = await listMessages(deps, 50);
	assert.equal(message.status, "sent");
	assert.equal(message.resendId, "resend-1");
	assert.deepEqual(sent[0].to, ["client@example.co.nz"]);
	assert.equal(sent[0].reply_to, "sam@example.com");
	assert.equal(sent[0].subject, "Website message from Sam Bcc: other@example.com");
});

test("a refused email keeps the message, and a repeat uses the same key", async () => {
	const { deps, sent } = setup({ answers: [403, "down", 200] });
	assert.equal(await receiveMessage(deps, visitor), true);
	const [state] = await readStates(deps);
	assert.equal(state.status, "failed");
	assert.match(state.error, /not verified/);
	assert.equal(JSON.stringify(state).includes("Sam"), false);
	assert.equal((await sendSaved(deps, state.id, 0)).error, "Resend did not answer.");
	const again = await sendSaved(deps, state.id, 0);
	assert.equal(again.status, "sent");
	assert.equal(again.error, null);
	assert.deepEqual(again.history.map((h) => h.ok), [true, false, false, true]);
	assert.equal(new Set(sent.map((s) => s.key)).size, 1);
	// A second request with the old count sends nothing.
	await sendSaved(deps, state.id, 0);
	assert.equal(sent.length, 3);
	// After a bounce, a new send gets a new key.
	await sendSaved(deps, state.id, 1);
	assert.notEqual(sent[3].key, sent[2].key);
});

test("missing settings are a clear error, not a lost message", async () => {
	for (const [change, error] of [[{ resendKey: undefined }, /RESEND_API_KEY/], [{ from: undefined }, /EMAIL_FROM_ADDRESS/]]) {
		const { deps, sent } = setup();
		Object.assign(deps, change);
		assert.equal(await receiveMessage(deps, visitor), true);
		assert.match((await readStates(deps))[0].error, error);
		assert.equal(sent.length, 0);
	}
	const { deps } = setup({ email: null });
	await receiveMessage(deps, visitor);
	assert.match((await readStates(deps))[0].error, /no email address/);
});

test("when the save fails, the email still goes out. When both fail, the visitor learns it", async () => {
	const { sqlite, deps, sent } = setup({ answers: [200, 500] });
	sqlite.exec("DROP TABLE messages");
	assert.equal(await receiveMessage(deps, visitor), true);
	assert.equal(sent.length, 1);
	assert.equal(await receiveMessage(deps, visitor), false);
});

test("a test goes to Resend and never to the client, and only the newest one stays", async () => {
	const { deps, sent } = setup();
	await sendTest(deps);
	await sendTest(deps);
	assert.ok(sent.every((s) => s.to[0].endsWith("@resend.dev")));
	assert.equal((await readStates(deps)).filter((s) => s.isTest).length, 1);
	assert.equal((await listMessages(deps, 50)).length, 0);
});

test("sent messages go after 90 days, and unsent messages stay", async () => {
	const { deps } = setup({ answers: [200, 500] });
	await receiveMessage(deps, visitor);
	await receiveMessage(deps, visitor);
	deps.time = "2027-04-01T00:00:00.000Z";
	assert.deepEqual((await readStates(deps)).map((s) => s.status), ["failed"]);
});

test("a sign-in code works once, for 60 seconds, for the first admin", async () => {
	const sqlite = new DatabaseSync(":memory:");
	const db = d1(sqlite);
	sqlite.exec("CREATE TABLE users (id integer PRIMARY KEY, role text, created_at text, sign_in_hash text, sign_in_expires numeric); INSERT INTO users (id, role, created_at) VALUES (1, 'editor', '1')");
	assert.equal(await makeSignInCode(db, 1000), null);
	sqlite.exec("INSERT INTO users (id, role, created_at) VALUES (2, 'admin', '3'), (3, 'admin', '2')");
	const code = await makeSignInCode(db, 1000);
	assert.equal(code.length, 64);
	assert.equal(JSON.stringify(sqlite.prepare("SELECT * FROM users").all()).includes(code), false);
	assert.equal(await spendSignInCode(db, "wrong", 1001), null);
	assert.equal(await spendSignInCode(db, code, 1061), null);
	assert.equal(await spendSignInCode(db, code, 1059), 3);
	assert.equal(await spendSignInCode(db, code, 1059), null);
	const first = await makeSignInCode(db, 1000);
	await makeSignInCode(db, 1000);
	assert.equal(await spendSignInCode(db, first, 1001), null);
});

test("the CMS for the client is on until the dashboard turns it off", async () => {
	const sqlite = new DatabaseSync(":memory:");
	const db = d1(sqlite);
	sqlite.exec("CREATE TABLE cms_access (id integer PRIMARY KEY, editing integer DEFAULT true, updated_at text, created_at text)");
	assert.equal(await readEditing(db), true);
	for (const on of [false, false, true]) {
		await setEditing(db, on);
		assert.equal(await readEditing(db), on);
	}
	assert.equal(sqlite.prepare("SELECT count(*) AS n FROM cms_access").get().n, 1);
});

const base64Url = (data) => Buffer.from(data).toString("base64url");
async function signer() {
	const pair = await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"]);
	const publicKey = base64Url(await crypto.subtle.exportKey("raw", pair.publicKey));
	const sign = async (claims, header = { alg: "EdDSA" }) => {
		const text = `${base64Url(JSON.stringify(header))}.${base64Url(JSON.stringify(claims))}`;
		return `Bearer ${text}.${base64Url(await crypto.subtle.sign("Ed25519", pair.privateKey, new TextEncoder().encode(text)))}`;
	};
	return { publicKey, sign };
}

test("only a new request that the dashboard signed for this website is accepted", async () => {
	const [mine, other] = await Promise.all([signer(), signer()]);
	const host = "www.example.co.nz";
	const good = { aud: host, exp: 1060, act: "send", id: "m1", sends: 0 };
	const read = async (value, key = mine.publicKey) => readDashboardRequest(await value, host, key, 1000);
	assert.deepEqual(await read(mine.sign(good)), { act: "send", id: "m1", sends: 0 });
	assert.deepEqual(await read(mine.sign({ ...good, act: "sign-in" })), { act: "sign-in" });
	assert.deepEqual(await read(mine.sign({ ...good, act: "editing", on: false })), { act: "editing", on: false });
	assert.equal(await read(mine.sign({ ...good, act: "editing", on: "no" })), null);
	assert.equal(await read(other.sign(good)), null);
	assert.equal(await read(mine.sign({ ...good, aud: "www.other.co.nz" })), null);
	assert.equal(await read(mine.sign({ ...good, exp: 999 })), null);
	assert.equal(await read(mine.sign({ ...good, exp: 90_000 })), null);
	assert.equal(await read(mine.sign({ ...good, act: "delete" })), null);
	assert.equal(await read(mine.sign(good, { alg: "none" })), null);
	assert.equal(await read((await mine.sign(good)).replace(/\.[^.]*$/, ".")), null);
	assert.equal(await read(mine.sign(good), "not a key"), null);
	for (const value of [null, "", "Bearer ", "a.b.c"]) assert.equal(await read(value), null);
});
