import config from "@payload-config";
import { unstable_cache } from "next/cache";
import { draftMode } from "next/headers";
import { cache } from "react";
import { getPayload } from "payload";
import type { PageSlug } from "@/lib/pages";
import { siteName, standardSettings } from "@/lib/site";
import type { Config, Media, SiteSetting } from "@/payload-types";
import { cacheTags } from "./tags";

/**
 * The site's content, read from Payload with the Local API. Server only.
 *
 * - Visitors see published content only: every query runs with the access rules of a visitor
 *   (`overrideAccess: false`, no user), so drafts never show.
 * - In a preview (draft mode, editors only) the same loaders read the latest drafts, uncached.
 * - Results are cached with unstable_cache and tagged (./tags.ts). A publish expires the tag
 *   (src/hooks/revalidate.ts), and the pages that used the data render again on their next visit.
 */

const getPayloadClient = () => getPayload({ config });

/** Visitor reads: published only, access rules applied, no user. */
const published = { overrideAccess: false, draft: false } as const;
/** Preview reads (draft mode): the latest drafts. Only a logged-in editor can turn on draft mode. */
const preview = { overrideAccess: true, draft: true } as const;
type Reads = typeof published | typeof preview;

/** True in a preview: an editor opened the page through /preview. False at build time and for visitors. */
export async function isPreview(): Promise<boolean> {
	try {
		return (await draftMode()).isEnabled;
	} catch {
		// No request (build time): never a preview.
		return false;
	}
}

/** A loader that is cached for visitors (tagged, see ./tags.ts) and read fresh, with drafts, in a preview. */
function cached<T>(load: (reads: Reads) => Promise<T>, key: string[], options: { tags: string[] }): () => Promise<T> {
	const forVisitors = unstable_cache(() => load(published), key, options);
	return async () => ((await isPreview()) ? load(preview) : forVisitors());
}

/**
 * The address of an uploaded photo. Relative, so it works on every host. Served from the private R2
 * bucket through the Worker. `v` changes when the photo changes, so browsers may cache the address
 * for a long time.
 */
export function mediaSrc(media: Pick<Media, "filename" | "updatedAt">): string {
	return `/api/media/file/${encodeURIComponent(media.filename ?? "")}?v=${Date.parse(media.updatedAt).toString(36)}`;
}

export type Photo = { src: string; alt: string; width: number; height: number };

/** A photo for next/image, or undefined when the upload is missing (for example not loaded or deleted). */
export function photo(value: number | Media | null | undefined): Photo | undefined {
	if (!value || typeof value !== "object" || !value.filename) return undefined;
	return { src: mediaSrc(value), alt: value.alt, width: value.width ?? 1200, height: value.height ?? 800 };
}

/** The photos of a list, without the ones that are missing. */
export const photos = (values: (number | Media)[] | null | undefined): Photo[] => (values ?? []).flatMap((value) => photo(value) ?? []);

// ---------------------------------------------------------------------------------------------------
// Site settings

export type SiteSettings = SiteSetting & { phone: string; email: string; address: string };

/** Business details. An empty field shows the standard detail from src/lib/site.ts. */
export const getSiteSettings = cache(
	cached(
		async (reads): Promise<SiteSettings> => {
			const payload = await getPayloadClient();
			const doc = await payload.findGlobal({ ...reads, slug: "site-settings", depth: 1 });
			return {
				...doc,
				businessName: doc?.businessName || siteName,
				phone: doc?.phone || standardSettings.phone,
				email: doc?.email || standardSettings.email,
				address: doc?.address || standardSettings.address,
			};
		},
		["cms-site-settings"],
		{ tags: [cacheTags.siteSettings, cacheTags.media] },
	),
);

// ---------------------------------------------------------------------------------------------------
// Pages

export type PageData<S extends PageSlug = PageSlug> = Config["globals"][S];

const pageLoaders = new Map<PageSlug, () => Promise<PageData>>();

/** One fixed page (src/lib/pages.ts) with its fields and photos. */
const loadPage = cache(async (slug: PageSlug): Promise<PageData> => {
	let load = pageLoaders.get(slug);
	if (!load) {
		load = cached(
			async (reads) => {
				const payload = await getPayloadClient();
				return (await payload.findGlobal({ ...reads, slug, depth: 2 })) as PageData;
			},
			["cms-page", slug],
			{ tags: [cacheTags.page(slug), cacheTags.media] },
		);
		pageLoaders.set(slug, load);
	}
	return load();
});

/** One page, with the field types of that page. Published content, or the latest draft in a preview. */
export const getPage = <S extends PageSlug>(slug: S): Promise<PageData<S>> => loadPage(slug) as Promise<PageData<S>>;
