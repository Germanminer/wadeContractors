import type { Field } from "payload";
import { aboutCopy, graderHireNote, homeCards, pageCopy, servicesClosing } from "@/lib/copy";
import type { PageSlug } from "@/lib/pages";
import { pageGlobal } from "./pageGlobal";

/**
 * The fixed pages. Each needs an entry in src/lib/pages.ts and a route file in src/app/(frontend).
 * The fields are only the text and photos that staff change. The route file designs the page with Tailwind.
 * The form starts with the standard text from src/lib/copy.ts, and an empty field shows that text again.
 */

// A function, so that the standard text stays out of the database tables.
const start = (text: string) => ({ defaultValue: () => text });
const TEXT_HELP = "An empty line starts a new paragraph. For a link, type [text](/hire). Empty: the standard text shows.";

const textField = (name: string, label: string, text: string, description = TEXT_HELP): Field => ({
	name,
	type: "textarea",
	label,
	...(text ? start(text) : {}),
	admin: { description, rows: Math.min(Math.max(Math.ceil(text.length / 90), 3), 24) },
});

const top = (slug: PageSlug): Field[] => [
	{ name: "heading", type: "text", ...start(pageCopy[slug].heading), admin: { description: "The title at the top of the page. Empty: the standard title shows." } },
	textField("text", "Text", pageCopy[slug].text, pageCopy[slug].text ? TEXT_HELP : "Optional. It shows below the title. An empty line starts a new paragraph."),
];

const photosField = (name: string, label: string): Field => ({
	name,
	type: "upload",
	relationTo: "media",
	hasMany: true,
	label,
	admin: { description: "Your photos replace all the standard photos here. Drag a photo to move it. Empty: the standard photos show." },
});

export const HomePage = pageGlobal("home-page", {
	fields: [
		...top("home-page"),
		photosField("heroPhotos", "Photos at the top"),
		{
			type: "collapsible",
			label: "Text of the service cards",
			admin: { initCollapsed: true },
			fields: homeCards.map((card) => textField(card.key, card.name, card.text, "One or two sentences. Empty: the standard text shows.")),
		},
		photosField("galleryPhotos", "Wade Contractors in Action: photos"),
	],
});

export const AboutPage = pageGlobal("about-page", {
	fields: [
		...top("about-page"),
		{ name: "teamPhoto", type: "upload", relationTo: "media", label: "Team photo", admin: { description: "Empty: the standard photo shows." } },
		{ name: "teamCaption", type: "text", label: "Names below the team photo", ...start(aboutCopy.teamCaption), admin: { description: "Empty: the standard text shows." } },
		textField("teamText", "Text below the names", aboutCopy.teamText),
	],
});

export const ServicesPage = pageGlobal("services-page", {
	fields: [...top("services-page"), textField("closing", "Text below the services", servicesClosing)],
});

export const HirePage = pageGlobal("hire-page", {
	fields: [
		...top("hire-page"),
		{
			name: "machines",
			type: "array",
			labels: { singular: "Machine", plural: "Machines" },
			admin: { description: "Your list replaces all the standard machines, so add each machine that people can hire. Empty: the standard machines show." },
			fields: [
				{ name: "name", type: "text", required: true, admin: { description: "For example: 10 tonne roller." } },
				{ name: "note", type: "text", admin: { description: "Optional. One short line below the name." } },
				{ name: "photo", type: "upload", relationTo: "media", required: true },
			],
		},
	],
});

export const EarthmovingPage = pageGlobal("earthmoving-page", { fields: [...top("earthmoving-page"), photosField("photos", "Board Drain Crossing: photos")] });
export const LaserGraderPage = pageGlobal("laser-grader-page", { fields: [...top("laser-grader-page"), textField("hireNote", "Hire note", graderHireNote)] });
export const EffluentSpreadingPage = pageGlobal("effluent-spreading-page", { fields: top("effluent-spreading-page") });
export const EffluentPondsPage = pageGlobal("effluent-ponds-page", { fields: [...top("effluent-ponds-page"), photosField("photos", "Photos")] });
export const CulvertsPage = pageGlobal("culverts-page", { fields: [...top("culverts-page"), photosField("photos", "Our Work in Action: photos")] });
export const LaserDrainagePage = pageGlobal("laser-drainage-page", { fields: [...top("laser-drainage-page"), photosField("photos", "Photos")] });
export const TrackRepairsPage = pageGlobal("track-repairs-page", { fields: top("track-repairs-page") });

export const pageGlobals = [
	HomePage,
	AboutPage,
	ServicesPage,
	HirePage,
	EarthmovingPage,
	LaserGraderPage,
	EffluentSpreadingPage,
	EffluentPondsPage,
	CulvertsPage,
	LaserDrainagePage,
	TrackRepairsPage,
];
