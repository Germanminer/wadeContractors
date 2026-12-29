import type { PageSlug } from "@/lib/pages";

/**
 * Cache tags. The data loaders in ./data.ts tag their cached results with these names, and the Payload
 * hooks in src/hooks/revalidate.ts expire a tag when an editor publishes a change. Every page that used
 * the data then renders again on its next visit.
 *
 * No Next.js imports here: the Payload config imports this file, also in the `payload` CLI.
 */
export const cacheTags = {
	media: "media",
	siteSettings: "site-settings",
	page: (slug: PageSlug) => `page:${slug}` as const,
} as const;

export type CacheTag = typeof cacheTags.media | typeof cacheTags.siteSettings | `page:${PageSlug}`;
