import { draftMode } from "next/headers";
import ContactForm from "@/components/site/ContactForm";
import Footer from "@/components/site/Footer";
import Navbar from "@/components/site/Navbar";
import { PreviewBar } from "@/components/site/PreviewBar";
import { getSiteSettings } from "@/lib/cms/data";

/**
 * The public site's <html> document: header, <main>, footer and the contact form panel.
 * Used by the (frontend) root layout and by src/app/global-not-found.tsx. The admin panel has its
 * own root layout in src/app/(payload), so the site's CSS and shell never load there.
 * The importing file loads globals.css.
 */
export async function SiteDocument({ children }: { children: React.ReactNode }) {
	const [settings, { isEnabled: preview }] = await Promise.all([getSiteSettings(), draftMode()]);
	const { businessName, phone, email, address } = settings;
	return (
		<html lang="en-NZ">
			<body className="flex min-h-screen flex-col" suppressHydrationWarning>
				<Navbar phone={phone} email={email} />
				<a
					href="#main-content"
					className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-white focus:px-4 focus:py-2 focus:rounded-md focus:shadow-lg"
				>
					Skip to main content
				</a>
				{/* Editors only, in a preview: "unpublished changes" bar and live refresh. Visitors never get it. */}
				{preview && <PreviewBar />}
				{/* Pages render inside <main>. Do not add another <main> in a page. */}
				<main id="main-content" className="flex-1">
					{children}
				</main>
				<Footer businessName={businessName} phone={phone} address={address} />
				<ContactForm phone={phone} />
			</body>
		</html>
	);
}
