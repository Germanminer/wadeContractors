import type { MetadataRoute } from "next";
import { siteURL } from "@/lib/cms/metadata";

/** /robots.txt: search engines may read the site, but not the admin panel, the API or previews. */
export default async function robots(): Promise<MetadataRoute.Robots> {
	const base = await siteURL();
	return {
		rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/preview"] },
		sitemap: `${base}/sitemap.xml`,
	};
}
