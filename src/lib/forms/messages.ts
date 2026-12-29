/**
 * Contact form messages: save first, then send. A failed email then never loses a message.
 *
 * This file must not import Payload, the Payload config or src/lib/cms/data.ts. Server Actions build in their
 * own webpack layer, so each import adds a second copy of Payload to the Worker, and the Worker then starts too
 * slowly for Cloudflare (deploy error 10021). It reads and writes the table of the "messages" collection
 * (src/collections/Messages.ts) directly.
 */

/** Resend keeps a repeat key for 24 hours. A retry in that time never gives the client two copies. */
const KEEP_SENT_DAYS = 90;
const MAX_HISTORY = 30;

export type FormDeps = {
	db: D1Database;
	/** The name in the "From" line. */
	siteName: string;
	resendKey?: string;
	/** An address on the domain that is verified in Resend. */
	from?: string;
	fetcher?: typeof fetch;
	now?: () => Date;
};

export type NewMessage = {
	name: string;
	/** Of the visitor. The client's "Reply" goes to this address. */
	email?: string;
	phone?: string;
	subject: string;
	/** The full text of the email. */
	text: string;
};

export type HistoryLine = { at: string; ok: boolean; text: string };
export type MessageStatus = "waiting" | "sent" | "failed";

/** What the dashboard keeps. It has no personal data. */
export type MessageState = { id: string; createdAt: string; status: MessageStatus; error: string | null; sends: number; resendId: string | null; sentAt: string | null; isTest: boolean };
export type SavedMessage = MessageState & { name: string; email: string | null; phone: string | null; subject: string; text: string; history: HistoryLine[] };

type Row = {
	id: string; name: string; email: string | null; phone: string | null; subject: string; text: string; status: MessageStatus; error: string | null;
	sends: number; resend_id: string | null; sent_at: string | null; is_test: number; history: string | null; created_at: string;
};

const STATE_COLUMNS = "id, created_at, status, error, sends, resend_id, sent_at, is_test";
const toState = (row: Row): MessageState => ({
	id: row.id, createdAt: row.created_at, status: row.status, error: row.error, sends: row.sends, resendId: row.resend_id, sentAt: row.sent_at, isTest: row.is_test === 1,
});
const readHistory = (row: Row): HistoryLine[] => (row.history ? (JSON.parse(row.history) as HistoryLine[]) : []);
const toMessage = (row: Row): SavedMessage => ({ ...toState(row), name: row.name, email: row.email, phone: row.phone, subject: row.subject, text: row.text, history: readHistory(row) });

/** One line for an email header. A line break could add a header. */
const oneLine = (text: string, max: number): string => text.replace(/[\r\n\t]+/g, " ").trim().slice(0, max);
const nowText = (deps: FormDeps): string => (deps.now?.() ?? new Date()).toISOString();

async function shortHash(text: string): Promise<string> {
	const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
	return Array.from(digest.subarray(0, 8), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** The email address in the published Site settings. */
async function clientAddress(db: D1Database): Promise<string | null> {
	const row = await db.prepare("SELECT email FROM site_settings WHERE _status = 'published' LIMIT 1").first<{ email: string | null }>();
	return row?.email?.trim() || null;
}

type SendResult = { ok: true; id: string } | { ok: false; error: string };

async function sendEmail(deps: FormDeps, message: { id: string; sends: number; isTest: boolean } & NewMessage): Promise<SendResult> {
	if (!deps.resendKey) return { ok: false, error: "RESEND_API_KEY is not set on this website." };
	if (!deps.from) return { ok: false, error: "EMAIL_FROM_ADDRESS is not set on this website." };
	let to: string | null;
	try {
		// Resend accepts this address and delivers it nowhere, so a test never reaches the client.
		to = message.isTest ? "delivered+contact-form@resend.dev" : await clientAddress(deps.db);
	} catch {
		return { ok: false, error: "The Site settings could not be read." };
	}
	if (!to) return { ok: false, error: "Site settings has no email address, or it is not published." };
	const from = `${oneLine(deps.siteName, 100).replace(/["<>\\,;:@()[\]]/g, "")} website <${deps.from}>`;
	try {
		const response = await (deps.fetcher ?? fetch)("https://api.resend.com/emails", {
			method: "POST",
			signal: AbortSignal.timeout(10_000),
			headers: {
				Authorization: `Bearer ${deps.resendKey}`,
				"Content-Type": "application/json",
				// The key changes after a send that Resend accepted, and when the address changes.
				"Idempotency-Key": `message/${message.id}/${message.sends}/${await shortHash(`${from}|${to}`)}`,
			},
			body: JSON.stringify({ from, to: [to], ...(message.email ? { reply_to: message.email } : {}), subject: oneLine(message.subject, 200), text: message.text }),
		});
		const body = ((await response.json().catch(() => null)) ?? {}) as { id?: string; message?: string };
		if (response.ok && body.id) return { ok: true, id: body.id };
		return { ok: false, error: `Resend refused it (${response.status}): ${oneLine(body.message ?? "no reason given", 200)}` };
	} catch {
		return { ok: false, error: "Resend did not answer." };
	}
}

/** Sends a saved message and saves the result. `sends` stops a second request that arrives at the same time. */
export async function sendSaved(deps: FormDeps, id: string, sends: number): Promise<SavedMessage | null> {
	const row = await deps.db.prepare("SELECT * FROM messages WHERE id = ?").bind(id).first<Row>();
	if (!row || row.sends !== sends) return row && toMessage(row);
	const result = await sendEmail(deps, { id, sends, isTest: row.is_test === 1, name: row.name, email: row.email ?? undefined, subject: row.subject, text: row.text });
	const at = nowText(deps);
	const again = readHistory(row).length > 1;
	const line: HistoryLine = { at, ok: result.ok, text: result.ok ? (again ? "Sent again" : "Sent to Resend") : result.error };
	const history = JSON.stringify([...readHistory(row), line].slice(-MAX_HISTORY));
	const update = result.ok
		? deps.db.prepare("UPDATE messages SET status = 'sent', error = NULL, sends = sends + 1, resend_id = ?1, sent_at = ?2, history = ?3, updated_at = ?2 WHERE id = ?4 AND sends = ?5 RETURNING *").bind(result.id, at, history, id, sends)
		: deps.db.prepare("UPDATE messages SET status = 'failed', error = ?1, history = ?2, updated_at = ?3 WHERE id = ?4 AND sends = ?5 RETURNING *").bind(result.error, history, at, id, sends);
	const saved = (await update.first<Row>()) ?? (await deps.db.prepare("SELECT * FROM messages WHERE id = ?").bind(id).first<Row>());
	return saved && toMessage(saved);
}

async function save(deps: FormDeps, message: NewMessage, isTest: boolean): Promise<string> {
	const id = crypto.randomUUID();
	const at = nowText(deps);
	const history: HistoryLine[] = [{ at, ok: true, text: "Saved on the website" }];
	await deps.db
		.prepare(
			`INSERT INTO messages (id, name, email, phone, subject, text, status, sends, is_test, history, created_at, updated_at)
			VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'waiting', 0, ?7, ?8, ?9, ?9)`,
		)
		.bind(id, message.name, message.email || null, message.phone || null, oneLine(message.subject, 200), message.text, isTest ? 1 : 0, JSON.stringify(history), at)
		.run();
	return id;
}

/**
 * Handles a message from a visitor. True when the message is saved or sent, so the visitor can see "We have your
 * message". False when both failed: then show the phone number.
 */
export async function receiveMessage(deps: FormDeps, message: NewMessage): Promise<boolean> {
	let id: string;
	try {
		id = await save(deps, message, false);
	} catch (error) {
		console.error("Contact form: the message was not saved.", String(error));
		const result = await sendEmail(deps, { ...message, id: crypto.randomUUID(), sends: 0, isTest: false });
		if (!result.ok) console.error("Contact form: the message was not sent either.", result.error);
		return result.ok;
	}
	try {
		const sent = await sendSaved(deps, id, 0);
		if (sent?.status !== "sent") console.error("Contact form: the message is saved but not sent.", sent?.error);
	} catch (error) {
		console.error("Contact form: the message is saved but not sent.", String(error));
	}
	return true;
}

/** Saves and sends a test message with the same steps as a real one. Only the newest test stays. */
export async function sendTest(deps: FormDeps): Promise<SavedMessage | null> {
	await deps.db.prepare("DELETE FROM messages WHERE is_test = 1").run();
	const id = await save(deps, { name: "Daily test", subject: "Contact form test", text: "This is an automatic test of the contact form." }, true);
	return sendSaved(deps, id, 0);
}

/** The state of each message, newest first, and never the content. It also deletes sent messages after 90 days. */
export async function readStates(deps: FormDeps): Promise<MessageState[]> {
	const limit = new Date((deps.now?.() ?? new Date()).getTime() - KEEP_SENT_DAYS * 86_400_000).toISOString();
	await deps.db.prepare("DELETE FROM messages WHERE status = 'sent' AND created_at < ?").bind(limit).run();
	// Messages that are not sent come first, so that the limit never hides one.
	const { results } = await deps.db.prepare(`SELECT ${STATE_COLUMNS} FROM messages ORDER BY status = 'sent', created_at DESC LIMIT 1000`).all<Row>();
	return results.map(toState);
}

export async function listMessages(deps: FormDeps, count: number): Promise<SavedMessage[]> {
	const limit = Math.min(Math.max(Math.trunc(count) || 50, 1), 200);
	const { results } = await deps.db.prepare("SELECT * FROM messages WHERE is_test = 0 ORDER BY created_at DESC LIMIT ?").bind(limit).all<Row>();
	return results.map(toMessage);
}
