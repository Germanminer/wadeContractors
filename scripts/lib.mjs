/**
 * Shared helpers for scripts/setup.mjs and scripts/add-staging.mjs. Node built-ins only.
 *
 * --dry-run: no Cloudflare commands run (they only print), but local files change. Use it only on a
 * throwaway copy of the template, to test the scripts.
 */
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const dryRun = process.argv.includes("--dry-run");
const isWindows = process.platform === "win32";

export const file = (name) => path.join(root, name);
export const read = (name) => fs.readFileSync(file(name), "utf8");
export const write = (name, text) => fs.writeFileSync(file(name), text);

export const secret = (bytes = 32) => randomBytes(bytes).toString("hex");

/** A password with letters and digits only, so it is safe in .dev.vars and in a shell. */
export function password(length = 24) {
	const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
	const bytes = randomBytes(length);
	return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

export const step = (text) => console.log(`\n== ${text}`);
export const info = (text) => console.log(`   ${text}`);

export function fail(text) {
	console.error(`\nSTOPPED: ${text}`);
	process.exit(1);
}

/**
 * Runs a command in the project folder. `input` goes to stdin. `capture` returns stdout instead of
 * showing it. In --dry-run mode a command with `cloud: true` only prints.
 */
export function run(command, args, { input, capture = false, cloud = false, env = {} } = {}) {
	const shown = `${command} ${args.join(" ")}`;
	if (dryRun && cloud) {
		info(`[dry run] ${shown}`);
		return "";
	}
	info(`> ${shown}`);
	// pnpm is a .cmd file on Windows, which needs a shell. The arguments are plain words (names, ids,
	// flags), never values from a secret: secrets go through stdin.
	const result = spawnSync(isWindows ? shown : command, isWindows ? [] : args, {
		cwd: root,
		input,
		encoding: "utf8",
		shell: isWindows,
		stdio: [input === undefined ? "inherit" : "pipe", capture ? "pipe" : "inherit", capture ? "pipe" : "inherit"],
		env: { ...process.env, ...env },
	});
	if (result.status !== 0) {
		if (capture) console.error(result.stdout, result.stderr);
		fail(`"${shown}" failed. Fix the problem, then run the script again. It skips the steps that are done.`);
	}
	return capture ? result.stdout : "";
}

export const wrangler = (args, options) => run("pnpm", ["exec", "wrangler", ...args], options);

let prompts;
const lines = [];
const waiting = [];

/** Asks a question on the terminal. An empty answer gives the default. Call closePrompts() at the end. */
export async function ask(question, { fallback = "", validate } = {}) {
	if (!prompts) {
		// One reader for all questions, so answers piped in on stdin are not lost between questions.
		prompts = createInterface({ input: process.stdin });
		prompts.on("line", (line) => (waiting.length ? waiting.shift()(line) : lines.push(line)));
		prompts.on("close", () => waiting.splice(0).forEach((resolve) => resolve("")));
	}
	for (;;) {
		process.stdout.write(`${question}${fallback ? ` [${fallback}]` : ""}: `);
		const line = lines.length ? lines.shift() : await new Promise((resolve) => waiting.push(resolve));
		if (!process.stdin.isTTY) process.stdout.write(`${line}\n`);
		const answer = line.trim() || fallback;
		const problem = validate?.(answer);
		if (!problem) return answer;
		console.log(`   ${problem}`);
		if (!process.stdin.isTTY && !lines.length) fail("No more answers on stdin.");
	}
}

/** Stops reading the terminal, so the script can run commands that read stdin. */
export function closePrompts() {
	prompts?.close();
	prompts = undefined;
}

/** Makes a D1 database if it does not exist, and returns its id. */
export function ensureD1(name, location) {
	if (dryRun) {
		info(`[dry run] wrangler d1 create ${name} --location ${location}`);
		return `dry-run-${name}`;
	}
	const list = JSON.parse(wrangler(["d1", "list", "--json"], { capture: true }));
	const existing = list.find((db) => db.name === name);
	if (existing) {
		info(`D1 database ${name} already exists.`);
		return existing.uuid;
	}
	wrangler(["d1", "create", name, "--location", location, "--update-config=false"], { cloud: true });
	const created = JSON.parse(wrangler(["d1", "list", "--json"], { capture: true })).find((db) => db.name === name);
	if (!created) fail(`Could not find the new D1 database ${name}.`);
	return created.uuid;
}

/** Makes an R2 bucket if it does not exist. */
export function ensureR2(name, location) {
	if (dryRun) {
		info(`[dry run] wrangler r2 bucket create ${name} --location ${location}`);
		return;
	}
	const list = wrangler(["r2", "bucket", "list"], { capture: true });
	if (new RegExp(`^name:\\s+${name}\\s*$`, "m").test(list)) {
		info(`R2 bucket ${name} already exists.`);
		return;
	}
	wrangler(["r2", "bucket", "create", name, "--location", location, "--update-config=false"], { cloud: true });
}

/** Sets Worker secrets for one environment. The values go through stdin, never on the command line. */
export function putSecrets(envName, values) {
	for (const [name, value] of Object.entries(values)) {
		wrangler(["secret", "put", name, "--env", envName], { input: value, cloud: true });
	}
}

/** Reads .dev.vars into an object. Comments and blank lines are ignored. */
export function readDevVars() {
	if (!fs.existsSync(file(".dev.vars"))) return {};
	const values = {};
	for (const line of read(".dev.vars").split(/\r?\n/)) {
		const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
		if (match) values[match[1]] = match[2];
	}
	return values;
}

/** Sets keys in .dev.vars and keeps every other line. Starts from .dev.vars.example when there is no file. */
export function updateDevVars(values) {
	const source = fs.existsSync(file(".dev.vars")) ? read(".dev.vars") : read(".dev.vars.example");
	const lines = source.split(/\r?\n/);
	const done = new Set();
	const next = lines.map((line) => {
		const match = line.match(/^([A-Z0-9_]+)=/);
		if (match && match[1] in values) {
			done.add(match[1]);
			return `${match[1]}=${values[match[1]]}`;
		}
		return line;
	});
	for (const [key, value] of Object.entries(values)) if (!done.has(key)) next.push(`${key}=${value}`);
	write(".dev.vars", next.join("\n"));
}
