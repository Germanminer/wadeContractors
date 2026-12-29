import type { Access, FieldAccess, PayloadRequest, Where } from "payload";

/**
 * Access rules. The REST API at /api is public, so these functions are the security boundary,
 * not the admin menus. Roles: "admin" (developer) and "editor" (client staff).
 *
 * | Action                               | Visitor | Editor | Admin |
 * | Read published content               | Yes     | Yes    | Yes   |
 * | Read drafts and old versions         | No      | Yes    | Yes   |
 * | Create, edit, publish, unpublish     | No      | Yes    | Yes   |
 * | Move to trash and restore            | No      | Yes    | Yes   |
 * | Delete permanently                   | No      | No     | Yes   |
 * | List users, create users, set roles  | No      | No     | Yes   |
 * | Change own name, email and password  | No      | Yes    | Yes   |
 * | Read contact form messages           | No      | Yes    | Yes   |
 *
 * The developer can turn off the CMS for the client (src/globals/CmsAccess.ts). An editor then keeps only the last two
 * rows, and sees the same content as a visitor. Use `canEdit` for content, and `loggedIn` only for messages.
 *
 * Local API calls skip these rules unless they pass `overrideAccess: false`. Public pages must
 * pass it, or filter for published content themselves.
 */

export type Role = "admin" | "editor";

type MaybeUser = PayloadRequest["user"];

export const isAdmin = (user: MaybeUser): boolean => (user as { role?: Role } | null)?.role === "admin";
export const isLoggedIn = (user: MaybeUser): boolean => Boolean(user);

/** An admin, or an editor while the CMS for the client is on. src/collections/Users.ts fills in `canEdit` for each request. */
export const canEdit = (user: MaybeUser): boolean => isAdmin(user) || (user as { canEdit?: boolean | null } | null)?.canEdit === true;

/** For `admin.hidden`: takes content out of the menu of a user who cannot edit it. */
export const hiddenFromReaders = ({ user }: { user: unknown }): boolean => !canEdit(user as MaybeUser);

/** Any logged-in user (editor or admin), also when the CMS for the client is off. */
export const loggedIn: Access = ({ req: { user } }) => isLoggedIn(user);

/** Users who can edit content. */
export const editors: Access = ({ req: { user } }) => canEdit(user);

/** Admins only. */
export const adminOnly: Access = ({ req: { user } }) => isAdmin(user);

/** Field level: admins only. */
export const adminOnlyField: FieldAccess = ({ req: { user } }) => isAdmin(user);

/**
 * Read for a collection with drafts. Visitors see only published documents that are not in the trash.
 * `trash` adds the deletedAt condition. Without it, `?trash=true` would show trashed documents to visitors.
 */
export const publishedOrEditor =
	({ trash }: { trash: boolean }): Access =>
	({ req: { user } }) => {
		if (canEdit(user)) return true;
		const published: Where = { _status: { equals: "published" } };
		return trash ? { and: [published, { deletedAt: { exists: false } }] } : published;
	};

/**
 * Delete for a collection with trash. Editors may move to the trash (Payload passes data.deletedAt).
 * Only admins may delete permanently (data is undefined).
 */
export const trashOrAdminDelete: Access = ({ req: { user }, data }) => {
	if (!canEdit(user)) return false;
	if (isAdmin(user)) return true;
	return Boolean((data as { deletedAt?: unknown } | undefined)?.deletedAt);
};

/** Access for a content collection with drafts and trash. */
export const contentAccess = ({ trash }: { trash: boolean }) => ({
	read: publishedOrEditor({ trash }),
	readVersions: editors,
	create: editors,
	update: editors,
	delete: trash ? trashOrAdminDelete : adminOnly,
});

/** Access for a page global with drafts. Visitors read only the published version. */
export const globalAccess = {
	read: (({ req: { user } }) => (canEdit(user) ? true : { _status: { equals: "published" } })) as Access,
	readVersions: editors,
	update: editors,
};
