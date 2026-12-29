import type { Metadata } from "next";
import { NotFoundMessage, notFoundTitle } from "@/components/site/NotFoundMessage";
import { SiteDocument } from "@/components/site/SiteDocument";
import { generateMetadata as siteMetadata, viewport } from "./(frontend)/layout";
import "./(frontend)/globals.css";

/**
 * 404 for a URL that matches no route. The app has two root layouts (site and admin), so Next.js
 * needs this file (next.config.ts: experimental.globalNotFound) to show the 404 inside the site shell.
 */
export async function generateMetadata(): Promise<Metadata> {
	return { ...(await siteMetadata()), title: notFoundTitle };
}
export { viewport };

export default function GlobalNotFound() {
	return (
		<SiteDocument>
			<NotFoundMessage />
		</SiteDocument>
	);
}
