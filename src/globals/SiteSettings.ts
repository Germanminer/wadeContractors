import type { GlobalConfig } from "payload";
import { globalAccess, hiddenFromReaders } from "@/access";
import { revalidateGlobal } from "@/hooks/revalidate";
import { previewAutosave } from "@/lib/cms/preview";
import { cacheTags } from "@/lib/cms/tags";

const phoneValidate = (value: unknown) =>
	!value || (typeof value === "string" && /^\+?[\d ()-]{6,20}$/.test(value.trim()))
		? true
		: "Enter only numbers and spaces, for example: 07 123 4567.";

/** Business details. They show in the header, the footer and on the Contact page. */
export const SiteSettings: GlobalConfig = {
	slug: "site-settings",
	label: "Site settings",
	admin: { group: "Settings", hidden: hiddenFromReaders, description: "Business details. They show on every page and on the Contact page." },
	access: globalAccess,
	hooks: revalidateGlobal(cacheTags.siteSettings),
	versions: { drafts: { autosave: previewAutosave }, max: 20 },
	fields: [
		{
			name: "businessName",
			type: "text",
			label: "Business name",
			required: true,
			admin: { description: "Shows in the header, the footer and the browser tab." },
		},
		{
			name: "tagline",
			type: "text",
			label: "Tagline",
			admin: { description: "One short line about the business. The default description for search engines." },
		},
		{
			type: "row",
			fields: [
				{ name: "phone", type: "text", label: "Phone number", validate: phoneValidate, admin: { width: "50%" } },
				{ name: "email", type: "email", label: "Email address", admin: { width: "50%" } },
			],
		},
		{ name: "address", type: "textarea", label: "Address", admin: { description: "One line for each part of the address." } },
		{
			name: "hours",
			type: "textarea",
			label: "Opening hours",
			admin: { description: "One line for each day or group of days, for example: Mon–Fri 8am–5pm." },
		},
		{
			name: "socialLinks",
			type: "array",
			label: "Social media links",
			labels: { singular: "Link", plural: "Links" },
			fields: [
				{
					type: "row",
					fields: [
						{
							name: "platform",
							type: "select",
							label: "Platform",
							required: true,
							options: ["Facebook", "Instagram", "LinkedIn", "YouTube", "TikTok", "X"].map((p) => ({ label: p, value: p.toLowerCase() })),
							admin: { width: "30%" },
						},
						{
							name: "url",
							type: "text",
							label: "Address",
							required: true,
							validate: (value: unknown) =>
								typeof value === "string" && value.startsWith("https://") ? true : "Start the address with https://.",
							admin: { width: "70%" },
						},
					],
				},
			],
		},
		{
			name: "defaultShareImage",
			type: "upload",
			relationTo: "media",
			label: "Default share image",
			admin: { description: "Shows when someone shares a page that has no share image of its own. 1200 × 630 pixels is best." },
		},
	],
};
