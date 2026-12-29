import type { Access, CollectionConfig, FieldAccess } from "payload";
import { adminOnly, isAdmin, type Role } from "@/access";
import { siteName } from "@/lib/site";

/** Admins see every user. Editors see only their own account. Visitors see none. */
const selfOrAdmin: Access = ({ req: { user } }) => {
	if (!user) return false;
	if (isAdmin(user)) return true;
	return { id: { equals: user.id } };
};

/**
 * Only an admin may set a role. Exception: the very first account (created on the
 * "create first user" screen, when the database has no users) may set it, and becomes an admin.
 */
const roleAccess: FieldAccess = async ({ req }) => {
	if (isAdmin(req.user)) return true;
	if (req.user) return false;
	const { totalDocs } = await req.payload.count({ collection: "users", overrideAccess: true, req });
	return totalDocs === 0;
};

/** Only src/lib/forms/sign-in.ts reads and writes these fields, directly in the database. */
const signInField = { hidden: true, access: { read: () => false, create: () => false, update: () => false } } as const;

/** Admin panel logins. Client staff are editors. The developer is an admin. */
export const Users: CollectionConfig = {
	slug: "users",
	labels: { singular: "User", plural: "Users" },
	admin: {
		useAsTitle: "name",
		defaultColumns: ["name", "email", "role"],
		group: "Settings",
		// Editors do not see Users in the menu. They still open their own account from the account icon.
		hidden: ({ user }) => !isAdmin(user as never),
	},
	auth: {
		maxLoginAttempts: 5,
		// 10 minutes.
		lockTime: 10 * 60 * 1000,
		forgotPassword: {
			// One hour to use the link.
			expiration: 60 * 60 * 1000,
			generateEmailSubject: () => `Reset your password for the ${siteName} website editor`,
			generateEmailHTML: (args) => {
				const url = `${args?.req?.payload.config.serverURL ?? ""}/admin/reset/${args?.token ?? ""}`;
				return [
					"<p>Hello,</p>",
					`<p>Someone asked to reset the password for your ${siteName} website editor account.</p>`,
					`<p><a href="${url}">Choose a new password</a></p>`,
					"<p>The link works for one hour. If you did not ask for this, ignore this email. Your password stays the same.</p>",
				].join("\n");
			},
		},
	},
	access: {
		read: selfOrAdmin,
		create: adminOnly,
		update: selfOrAdmin,
		delete: adminOnly,
		// Only admins see and manage users in the admin panel.
		unlock: adminOnly,
	},
	hooks: {
		beforeChange: [
			// The first account is always an admin, whatever was sent.
			async ({ data, operation, req }) => {
				if (operation !== "create") return data;
				const { totalDocs } = await req.payload.count({ collection: "users", overrideAccess: true, req });
				if (totalDocs === 0) data.role = "admin" satisfies Role;
				return data;
			},
		],
	},
	fields: [
		{
			name: "name",
			type: "text",
			label: "Name",
			required: true,
			admin: { description: "Your full name, for example: Sam Smith." },
		},
		{
			name: "role",
			type: "select",
			label: "Role",
			required: true,
			defaultValue: "editor",
			// Stored in the login token, so access checks do not need a database read.
			saveToJWT: true,
			options: [
				{ label: "Editor (staff)", value: "editor" },
				{ label: "Admin (developer)", value: "admin" },
			],
			access: {
				create: roleAccess,
				update: ({ req: { user } }) => isAdmin(user),
			},
			admin: {
				description: "Editors change the website content. Admins also manage users and can delete for good.",
			},
		},
		// Not in the database. Payload reads the user again for each request, so the switch works at once (src/access/index.ts).
		{
			name: "canEdit",
			type: "checkbox",
			virtual: true,
			admin: { hidden: true },
			access: { create: () => false, update: () => false },
			hooks: {
				afterRead: [
					async ({ data, req }) =>
						data?.role === "admin" || (await req.payload.findGlobal({ slug: "cms-access", overrideAccess: true, depth: 0, req })).editing !== false,
				],
			},
		},
		// The one-click sign-in from the developer's dashboard.
		{ name: "signInHash", type: "text", ...signInField },
		{ name: "signInExpires", type: "number", ...signInField },
	],
};
