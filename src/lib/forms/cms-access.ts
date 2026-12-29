/**
 * The switch "CMS for the client" (src/globals/CmsAccess.ts). The dashboard turns it on or off with a signed request.
 *
 * This file must not import Payload. The reason is in ./messages.ts.
 */

/** On until the dashboard turns it off for the first time. */
export async function readEditing(db: D1Database): Promise<boolean> {
	const row = await db.prepare("SELECT editing FROM cms_access LIMIT 1").first<{ editing: number | null }>();
	return row?.editing !== 0;
}

export async function setEditing(db: D1Database, on: boolean, now = new Date()): Promise<void> {
	await db
		.prepare("INSERT INTO cms_access (id, editing, created_at, updated_at) VALUES (1, ?1, ?2, ?2) ON CONFLICT (id) DO UPDATE SET editing = ?1, updated_at = ?2")
		.bind(on ? 1 : 0, now.toISOString())
		.run();
}
