import type { Metadata, Viewport } from "next";
import { SiteDocument } from "@/components/site/SiteDocument";
import { getSiteSettings } from "@/lib/cms/data";
import { siteURL } from "@/lib/cms/metadata";
import "./globals.css";

/** Site-wide defaults. Each page sets its own title and description (src/lib/cms/metadata.ts). */
export async function generateMetadata(): Promise<Metadata> {
	const [settings, base] = await Promise.all([getSiteSettings(), siteURL()]);
	return {
		metadataBase: new URL(base),
		title: { default: settings.businessName, template: `%s | ${settings.businessName}` },
		description: settings.tagline || undefined,
		icons: { icon: "/favicon.ico" },
	};
}

export const viewport: Viewport = {
	width: "device-width",
	initialScale: 1,
};

/** Root layout of the public site. The admin panel has its own root layout in src/app/(payload). */
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
	return <SiteDocument>{children}</SiteDocument>;
}
