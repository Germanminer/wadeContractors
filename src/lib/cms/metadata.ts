import config from "@payload-config";
import type { Metadata } from "next";
import { pageCopy } from "@/lib/copy";
import { pages, type PageSlug } from "@/lib/pages";
import { getPage, getSiteSettings, photo } from "./data";

/** The site's canonical address (PAYLOAD_SERVER_URL), the same one Payload uses. No slash at the end. */
export async function siteURL(): Promise<string> {
	return (await config).serverURL.replace(/\/$/, "");
}

/** Title, description, canonical address and share image of one fixed page. */
export async function pageMetadata(slug: PageSlug): Promise<Metadata> {
	const [pageData, settings, base] = await Promise.all([getPage(slug), getSiteSettings(), siteURL()]);
	const page = pages.find((p) => p.slug === slug)!;
	const meta = pageData.meta ?? {};
	const title = meta.title || pageCopy[slug].title;
	const description = meta.description || pageCopy[slug].description;
	const image = photo(meta.image) ?? photo(settings.defaultShareImage) ?? { src: "/team.jpg", width: undefined, height: undefined, alt: "The Wade Contractors team" };
	return {
		metadataBase: new URL(base),
		title: { absolute: title },
		description,
		alternates: { canonical: page.path },
		openGraph: {
			title,
			description,
			url: page.path,
			siteName: settings.businessName,
			type: "website",
			images: [{ url: image.src, width: image.width, height: image.height, alt: image.alt }],
		},
	};
}
