import type { GlobalConfig } from "payload";

const nobody = () => false;

/**
 * The switch "CMS for the client" of the developer's dashboard. While `editing` is off, editors still sign in and read
 * the messages, but they cannot see or change pages, photos and settings. Admins always can.
 *
 * Only src/lib/forms/cms-access.ts changes it, directly in the database, so an editor can never turn it on here.
 */
export const CmsAccess: GlobalConfig = {
	slug: "cms-access",
	admin: { hidden: true },
	access: { read: nobody, update: nobody },
	fields: [{ name: "editing", type: "checkbox", defaultValue: true }],
};
