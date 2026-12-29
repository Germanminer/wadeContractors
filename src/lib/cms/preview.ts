import { pagePath } from "@/lib/pages";

/** A site path for a redirect: must start with one "/", so a link can never send the editor to another site. */
export function safePath(path: string | null): string {
	if (!path || !path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) return "/";
	return path;
}

/**
 * The site page that shows a global, for Live Preview. Undefined: the global has no page of its own.
 * Site settings show on every page, so their preview opens the home page.
 */
export function pagePathFor(slug: string): string | undefined {
	if (slug === "site-settings") return "/";
	return pagePath(slug);
}

/**
 * Drafts save themselves 1 second after the editor stops typing, so the Live Preview updates without
 * a "Save draft" click. A draft never changes the public site: only "Publish changes" does
 * (src/hooks/revalidate.ts). Payload updates one autosave version, so the version list stays short.
 */
export const previewAutosave = { interval: 1000 } as const;
