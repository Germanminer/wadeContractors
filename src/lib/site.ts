/** Fixed facts about the site. Staff change the business details in the admin panel (Site settings). */
export const siteName = "Wade Contractors";

/** The admin panel name: the login page, the tab title and the sender of login emails. */
export const editorName = `${siteName} website editor`;

/**
 * The business details at the start. scripts/seed-settings.ts publishes them, and the site shows them when a
 * field in Site settings is empty.
 */
export const standardSettings = {
	phone: "0277 250 250",
	email: "office@wadecontractors.co.nz",
	address: "544 Alexandra Road\nRD1 Te Aroha\n3391, New Zealand",
	socialLinks: [
		{ platform: "facebook", url: "https://www.facebook.com/WadeContractors/" },
		{ platform: "instagram", url: "https://www.instagram.com/wade_contractors_/" },
		{ platform: "youtube", url: "https://www.youtube.com/@klintonwade4523" },
	],
} as const;
