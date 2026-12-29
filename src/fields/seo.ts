import type { Field } from "payload";

/** Search engine and share settings for one page. Empty values fall back to the site defaults. */
export const seoFields: Field[] = [
	{
		name: "meta",
		type: "group",
		label: false,
		fields: [
			{
				name: "title",
				type: "text",
				label: "Page title",
				maxLength: 100,
				admin: {
					description:
						"Shows in the browser tab and in Google results. Keep it under 60 characters. Empty: the standard title of this page.",
				},
			},
			{
				name: "description",
				type: "textarea",
				label: "Page description",
				maxLength: 200,
				admin: { description: "Shows under the title in Google results. One or two sentences, under 160 characters. Empty: the standard description of this page." },
			},
			{
				name: "image",
				type: "upload",
				relationTo: "media",
				label: "Share image",
				admin: { description: "Shows when someone shares the page on social media. Empty: the default share image in Site settings." },
			},
		],
	},
];
