/**
 * Publishes Site settings with the business details from src/lib/site.ts, if nobody published them yet.
 * The contact form sends its messages to the published email address, so a new database needs this.
 * `pnpm setup-site` runs it. The database is the one that CLOUDFLARE_ENV names (src/payload.config.ts): local when it is
 * not set.
 *
 * Usage: pnpm seed-settings
 */
import config from "@payload-config";
import { getPayload } from "payload";
import { SKIP_REVALIDATE } from "@/hooks/revalidate";
import { siteName, standardSettings } from "@/lib/site";

const payload = await getPayload({ config });
if ((await payload.findGlobal({ slug: "site-settings" }))._status === "published") {
	payload.logger.info("Site settings is already published. Nothing changed.");
} else {
	await payload.updateGlobal({
		slug: "site-settings",
		context: { [SKIP_REVALIDATE]: true },
		data: { ...standardSettings, socialLinks: [...standardSettings.socialLinks], businessName: siteName, _status: "published" },
	});
	payload.logger.info("Published Site settings.");
}
process.exit(0);
