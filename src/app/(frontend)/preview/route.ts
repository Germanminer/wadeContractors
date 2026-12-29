import config from "@payload-config";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { getPayload } from "payload";
import { canEdit } from "@/access";
import { safePath } from "@/lib/cms/preview";

/**
 * GET /preview?path=/products/verti-mix&secret=... : turns on draft mode and opens the page, so it shows
 * the latest drafts. The admin panel's Live Preview opens this address (src/payload.config.ts).
 * Only a logged-in user who can edit pages, with the preview secret, gets draft mode. Everyone else gets a 403.
 */
export async function GET(request: Request): Promise<Response> {
	const url = new URL(request.url);
	const path = safePath(url.searchParams.get("path"));

	const payload = await getPayload({ config });
	// Wrangler secret on Cloudflare; .dev.vars locally. Never in a .env file (OpenNext bundles those).
	const secret = process.env.PREVIEW_SECRET || (await getCloudflareContext({ async: true })).env.PREVIEW_SECRET;
	if (!secret || url.searchParams.get("secret") !== secret) {
		return new Response("This preview link is not valid.", { status: 403 });
	}
	const { user } = await payload.auth({ headers: request.headers });
	if (!canEdit(user)) {
		return new Response("Log in to the website editor first, then open the preview again.", { status: 403 });
	}

	(await draftMode()).enable();
	redirect(path);
}
