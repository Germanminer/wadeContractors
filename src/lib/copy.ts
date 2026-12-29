import type { PageSlug } from "@/lib/pages";

/**
 * The standard text of each page. The admin form starts with it, and the site shows it when a field is empty.
 * `title` and `description` are for search engines.
 *
 * A blank line starts a new paragraph. `[text](/path)` makes a link (src/lib/text.ts).
 * No Next.js imports here: the Payload config imports this file.
 */
const tail = "Wade Contractors - Earthmoving, effluent management, laser drainage Waikato farm contractors.";

export const pageCopy: Record<PageSlug, { heading: string; text: string; title: string; description: string }> = {
	"home-page": {
		heading: "Agricultural and Earthmoving Contractors in the Waikato",
		text: `Wade Contractors is a family business near Te Aroha. We have provided agricultural contracting services in the Waikato for over 30 years. We are dairy and goat farmers ourselves, so we understand what a job on a working farm needs.

Our work covers earthworks, site works, drainage, farm tracks, effluent ponds and muck spreading. We also have [machinery for hire](/hire) by the day or week, including a 10 tonne muck spreader.`,
		title: "Agricultural Contractors Waikato | Earthmoving, Site Works & Drainage | Wade Contractors",
		description:
			"Family-run agricultural and earthmoving contractors in Te Aroha, working across the Waikato for over 30 years. Earthworks, site works, drainage, farm tracks and muck spreading.",
	},
	"about-page": {
		heading: "About Wade Contractors",
		text: `The Wade family are dairy farmers as well as being agricultural contractors and it's this combination of skill sets which brings a unique understanding of the requirements of their farmer clients.

"Because we are farmers, we know what's needed on farm and we understand the challenges farmers face," says Kevin Wade who became an agricultural contractor by chance about 40 years ago.

"My father Arthur, who was a contractor from Wardville, had adapted a Ford 5000 tractor for contracting which ended up on my farm and when neighbours saw it, they started asking me to use it to do work for them," says Kevin who with wife Robyn, was then milking cows and raising a young family on a dairy farm just south of Te Aroha.

As their own farm has developed, now a mix of dairy and goats, the ideas and innovations have continued. Today son Klinton manages the contracting business while their other son Gary runs the dairy goat, and existing dairy cow farming operations.

Having just previously built a dairy goat milking shed with 40 sets of cups and a spacious goat house for up to 700 goats, they have a unique appreciation for the needs of their clients. Regularly cleaning out the shavings from the goat house is an essential part of the operation and Wade Contractors has the equipment to remove the shavings and either compost or spread them onto paddocks. It's a service they also offer to other goat and chicken farmers.

"We are keen to develop composting techniques and manage the process for other farmers as we see the material taken from the goat houses as being a very useful input for the farming system," says Kevin.

Klinton says Wade Contractors also has the skills and equipment to help in the site preparation for new goat or cow houses, poultry sheds, dairies, stand-off pads, water and effluent storage facilities, races, tanker tracks and drainage projects.

The lazer blades the company has designed and built allow for accurate leveling or contouring of construction sites. "We can get it accurate to plus or minus 10mm and have three sets of lazer gear which can be fitted to other equipment as well as the lazer blade," says Klinton.

Recent large projects include preparing the new Fonterra factory site at Waitoa, earthworks for a very large water storage tank which required very precise contouring, construction and cleaning of effluent storage ponds, using a digger with a 10 metre extension and goat housing site works.

Wade Contractors has five full time staff but during the busy times from February to June, numbers grow to 13. The machinery and equipment that the company uses includes diggers, a grader, rollers, trucks and trailers for sand, metal and fertiliser cartage, tractors and scoops, an effluent spreader, lazer blade and mole plough.

The company offers its services to clients throughout the Waikato. See our [services](/services), our [machinery for hire](/hire), or the [Wade Contractors home page](/).`,
		title: "About Wade Contractors | Te Aroha Family Farm Contractors",
		description: "Meet the Wade family of Te Aroha: dairy and goat farmers, and agricultural contractors. Earthworks, drainage and effluent work across the Waikato.",
	},
	"services-page": {
		heading: "Services",
		text: "Here's an introduction into what we do, click through the titles for more information, then feel free to give us a call or use our contact form.",
		title: "Services | Wade Contractors",
		description: `Earthmoving | Effluent management | Precision levelling · ${tail}`,
	},
	"hire-page": {
		heading: "Machine hire - Daily or weekly rates",
		text: "Contact us for a price",
		title: "Equipment Hire | Wade Contractors",
		description: "Earthmoving and site works · Track and race repairs · Culverts and Bridges · Effluent Spreading · Family Business. Welcome to Wade Contractors.",
	},
	"earthmoving-page": {
		heading: "Site works",
		text: "WE HAVE ALL THE EQUIPMENT AND EXPERTISE YOU NEED FOR COST EFFECTIVE SITE WORKS. USING OUR EXPERIENCE GAINED ON THE JOB WE CAN HELP YOU GET THE JOB DONE ON TIME AND ON BUDGET. CHECK OUT OUR GALLERY FOR MORE DETAILS ON THE TYPES OF PROJECT WE ARE USED TO WORKING ON.",
		title: "Earth Moving & Site Works | Wade Contractors",
		description: "Earthmoving and site works · Family Business. Welcome to Wade Contractors.",
	},
	"laser-grader-page": {
		heading: "Laser Grader Hireage",
		text: "WATCH OUR VIDEO BELOW TO SEE THE LASER GRADER IN ACTION – WHEN YOUR PROJECT NEEDS TO BE PRECISE GIVE US A CALL.",
		title: "Laser Grader Hireage | Wade Contractors",
		description: "Laser Grader Hireage · Family Business. Welcome to Wade Contractors.",
	},
	"effluent-spreading-page": {
		heading: "Effluent Spreading",
		text: "DAIRY EFFLUENT IS A SOURCE OF NITROGEN AND TRACE ELEMENTS THAT CAN INCREASE PASTURE PRODUCTION. IN ADDITION THE ORGANIC MATTER CONTAINED WITHIN IT WILL ALSO IMPROVE SOIL WATER HOLDING CAPABILITY, SOIL AERATION, DRAINAGE AND SOIL TILLAGE CHARACTERISTICS. RESEARCH IS SHOWING THAT 100 COWS WILL PRODUCE APPROXIMATELY 590KG PER YEAR OF NITROGEN BACK INTO THE SOIL IF SPREAD ON PADDOCKS EFFICIENTLY. WE WILL WORK WITH YOU TO DEVELOP A PLAN THAT SUITS YOUR CONDITIONS.",
		title: "Effluent Spreading | Wade Contractors",
		description: "Effluent Spreading · Family Business. Welcome to Wade Contractors.",
	},
	"effluent-ponds-page": {
		heading: "Effluent Pond Construction",
		text: `Ponds provide temporary storage of effluent, when soil conditions are not suitable for irrigation.

Having a well designed and constructed pond will save you capital cost and comply with consent conditions.

We will ensure:

Construction complies with the regulatory requirements
Soil type and ground levels are taken into account
The pond is positioned correctly

We will work with you and provide consultancy and expert advice.`,
		title: "Effluent Pond Construction | Wade Contractors",
		description: `Effluent Pond Construction · ${tail}`,
	},
	"culverts-page": {
		heading: "Culverts",
		text: "",
		title: "Culverts | Wade Contractors",
		description: `Culverts and Bridges · ${tail}`,
	},
	"laser-drainage-page": {
		heading: "Laser Drainage & Novo-flow Trenching",
		text: "PRECISION WHERE YOU NEED IT, CHECK OUT THE VIDEOS BELOW TO SEE THE ATTENTION TO DETAIL. MOLE PLOUGH SIDE UNLOADING GRAVEL BIN",
		title: "Laser Drainage | Wade Contractors",
		description: `Laser Drainage & Novo-flow Trenching · ${tail}`,
	},
	"track-repairs-page": {
		heading: "Track and Race Repairs",
		text: `KEEP THE HERD PRODUCTIVE!

WE WILL CONSTRUCT A SOUND BASE WITH STRONG FOUNDATION MATERIAL. PROVIDING:-
ADEQUATE COMPACTION.
A SUITABLE WEARING / WALKING SURFACE
CROWN THE RACE.
CONSTRUCT AN EFFICIENT DRAINAGE SYSTEM.
USE A FENCING DESIGN THAT KEEPS COWS OUT OF THE DRAIN BUT PROVIDES ACCESS FOR CLEANING.
WE WILL ALSO INCLUDE A MAINTENANCE PROGRAM`,
		title: "Track & Race Repairs | Wade Contractors",
		description: `Track and Race Repairs · ${tail}`,
	},
};

export const aboutCopy = {
	teamCaption: "From left to right: Klinton, Gary, Robyn & Kevin Wade with Mark Sayer & Tony Vincent",
	teamText: `It's a team effort at Wade Contractors with the whole family doing their bit to ensure the job gets done to the best possible standards for you.

We are approachable and available, so give us a call any time and we will work out a solution with you.`,
};

export const servicesClosing =
	"Give us a call if you have a project that you think we could help with that doesn't quite fit into these categories. We can apply our services and expertise to any kind of farm contracting project and we would be happy to discuss your requirements with you. Call or email us today and get the ball rolling.";

export const graderHireNote = "THE LASER GRADER IS ALSO AVAILABLE FOR HIRE.";

/** The service cards on the Home page. Staff change `text` on the Home page form. */
export const homeCards = [
	{
		key: "earthmovingCard",
		src: "/excavator.jpg",
		name: "Earthmoving & Site Works",
		link: "/services/earth-moving-site-works",
		text: "Agricultural earthmoving and site preparation for goat and cow houses, poultry sheds, dairies and stand-off pads. Our laser blades level a site to within 10mm.",
	},
	{
		key: "tracksCard",
		src: "/servicePics/motorGrader.jpg",
		name: "Farm Tracks, Races & Tanker Tracks",
		link: "/services/track-and-race-repairs",
		text: "We build and repair farm races and tracks with a sound base, good compaction, a crowned surface and drainage. We can also set up a maintenance program.",
	},
	{
		key: "spreadingCard",
		src: "/servicePics/EffluentSpreading.jpg",
		name: "Effluent & Muck Spreading",
		link: "/services/effluent-spreading",
		text: "We spread dairy effluent on paddocks. We also clear shavings from goat houses and chicken sheds, then compost or spread them.",
	},
	{
		key: "pondsCard",
		src: "/digger.webp",
		name: "Effluent Pond Construction",
		link: "/services/effluent-construction",
		text: "We build and clean effluent storage ponds, positioned for your soil type and ground levels and built to meet consent conditions.",
	},
	{
		key: "drainageCard",
		src: "/servicePics/LaserDrainage.jpg",
		name: "Laser Drainage",
		link: "/services/laser-drainage",
		text: "Laser-guided drainage and Novo-flow trenching for farm paddocks, with a mole plough and a side unloading gravel bin.",
	},
	{
		key: "culvertsCard",
		src: "/culvert.webp",
		name: "Culverts & Bridges",
		link: "/services/culverts",
		text: "Culverts and bridges for farm crossings. See photos and video of our work.",
	},
] as const;
