/**
 * The site's fixed pages. Each page is a Payload global (src/globals) with a route file in
 * src/app/(frontend). This list drives the sitemap, Live Preview and the cache tags. The header menu is in
 * src/components/site/Navbar.tsx.
 *
 * To add a page, see README.md, "Add a page".
 *
 * No Next.js imports here: the Payload config imports this file, also in the `payload` CLI.
 */
export const pages = [
	{ slug: "home-page", path: "/", label: "Home" },
	{ slug: "about-page", path: "/about", label: "About us" },
	{ slug: "services-page", path: "/services", label: "Services" },
	{ slug: "hire-page", path: "/hire", label: "Equipment hire" },
	{ slug: "earthmoving-page", path: "/services/earth-moving-site-works", label: "Site works" },
	{ slug: "laser-grader-page", path: "/services/laser-grader-hireage", label: "Laser grader hireage" },
	{ slug: "effluent-spreading-page", path: "/services/effluent-spreading", label: "Effluent spreading" },
	{ slug: "effluent-ponds-page", path: "/services/effluent-construction", label: "Effluent ponds" },
	{ slug: "culverts-page", path: "/services/culverts", label: "Culverts" },
	{ slug: "laser-drainage-page", path: "/services/laser-drainage", label: "Laser drainage" },
	{ slug: "track-repairs-page", path: "/services/track-and-race-repairs", label: "Track and race repairs" },
] as const;

export type PageSlug = (typeof pages)[number]["slug"];

export const pagePath = (slug: string): string | undefined => pages.find((p) => p.slug === slug)?.path;
