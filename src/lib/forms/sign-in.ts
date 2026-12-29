/**
 * One-click sign-in to /admin from the developer's dashboard. The dashboard asks for a code with a signed request, and the
 * browser then opens it. A code works once, for 60 seconds, and only for the first admin. The database has only its hash.
 *
 * This file must not import Payload. The reason is in ./messages.ts.
 */
const SECONDS = 60;

async function hash(code: string): Promise<string> {
	const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(code)));
	return Array.from(digest, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Null when the website has no admin user. A new code replaces the old one. */
export async function makeSignInCode(db: D1Database, now = Date.now() / 1000): Promise<string | null> {
	const code = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
	const user = await db
		.prepare("UPDATE users SET sign_in_hash = ?1, sign_in_expires = ?2 WHERE id = (SELECT id FROM users WHERE role = 'admin' ORDER BY created_at, id LIMIT 1) RETURNING id")
		.bind(await hash(code), Math.floor(now) + SECONDS)
		.first();
	return user && code;
}

/** The id of the user, or null when the code is wrong, old or used. The code does not work after this. */
export async function spendSignInCode(db: D1Database, code: string, now = Date.now() / 1000): Promise<number | null> {
	return db
		.prepare("UPDATE users SET sign_in_hash = NULL, sign_in_expires = NULL WHERE sign_in_hash = ?1 AND sign_in_expires > ?2 AND role = 'admin' RETURNING id")
		.bind(await hash(code), now)
		.first<number>("id");
}
