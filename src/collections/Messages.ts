import type { CollectionConfig } from "payload";
import { adminOnly, loggedIn } from "@/access";

const nobody = () => false;

/**
 * Messages from the contact form. src/lib/forms/messages.ts writes them directly in the database, so nobody can
 * create or change one here. Sent messages delete themselves after 90 days.
 */
export const Messages: CollectionConfig = {
	slug: "messages",
	labels: { singular: "Message", plural: "Messages" },
	admin: {
		useAsTitle: "name",
		defaultColumns: ["name", "subject", "createdAt", "status"],
		group: "Messages",
		description: "Messages from the contact form. Sent messages delete themselves after 90 days.",
		// The daily test of the dashboard is not a real message.
		baseListFilter: () => ({ isTest: { not_equals: true } }),
	},
	defaultSort: "-createdAt",
	access: { read: loggedIn, create: nobody, update: nobody, delete: adminOnly },
	fields: [
		{ name: "id", type: "text", admin: { hidden: true } },
		{ name: "name", type: "text", required: true },
		{ name: "email", type: "text" },
		{ name: "phone", type: "text" },
		{ name: "subject", type: "text", required: true },
		{ name: "text", type: "textarea", label: "Message", required: true },
		{
			name: "status",
			type: "select",
			label: "Email",
			required: true,
			defaultValue: "waiting",
			options: [
				{ label: "Waiting", value: "waiting" },
				{ label: "Sent", value: "sent" },
				{ label: "Failed", value: "failed" },
			],
		},
		{ name: "error", type: "text", admin: { condition: (data) => Boolean(data?.error) } },
		// Only for the program: how often Resend accepted it, its id there, and what happened.
		{ name: "sends", type: "number", required: true, defaultValue: 0, admin: { hidden: true } },
		{ name: "resendId", type: "text", admin: { hidden: true } },
		{ name: "sentAt", type: "date", admin: { hidden: true } },
		{ name: "isTest", type: "checkbox", defaultValue: false, admin: { hidden: true } },
		{ name: "history", type: "json", admin: { hidden: true } },
	],
};
