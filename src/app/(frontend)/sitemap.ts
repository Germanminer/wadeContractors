import type { MetadataRoute } from "next";
import { getPage } from "@/lib/cms/data";
import { siteURL } from "@/lib/cms/metadata";
import { pages } from "@/lib/pages";

/** /sitemap.xml: every fixed page (src/lib/pages.ts), with the date of its last publish. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const base = await siteURL();
	return Promise.all(
		pages.map(async (p) => {
			const page = await getPage(p.slug);
			return {
				url: `${base}${p.path === "/" ? "" : p.path}`,
				...(page.updatedAt ? { lastModified: new Date(page.updatedAt) } : {}),
			};
		}),
	);
}
