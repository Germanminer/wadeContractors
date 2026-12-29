/**
 * The Worker entry (wrangler.jsonc "main"). It wraps the OpenNext Worker and changes one thing:
 * resized photos from Payload.
 *
 * next/image asks for /_next/image?url=/api/media/file/<name>?v=<version>&w=..&q=.. . OpenNext
 * reads a relative image address only from the static assets, and uploads are not static assets:
 * they are in the private R2 bucket (binding R2). So for those addresses this file gives OpenNext's
 * own image handler a reader for the bucket. Resizing, formats and limits stay OpenNext's.
 *
 * It also keeps search engines away from a preview address, leads each other address to the live one
 * (src/lib/preview-host.ts), and it
 * limits the login and password reset API for each visitor IP address (rateLimited below).
 *
 * Videos in public/videos/ go through this file too (wrangler.jsonc "run_worker_first"), so that they play on an
 * iPhone: src/lib/video-range.ts.
 *
 * See https://opennext.js.org/cloudflare/howtos/custom-worker
 */

// The OpenNext build makes these files. They have no TypeScript types.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { default as openNextWorker } from "./.open-next/worker.js";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { handleImageRequest } from "./.open-next/cloudflare/images.js";

// Durable Objects for the page cache (open-next.config.ts).
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";

import { isPreviewHost, liveRedirect } from "./src/lib/preview-host";
import { rangeResponse } from "./src/lib/video-range";
import videoSizes from "./src/lib/video-sizes.json";

const MEDIA_PREFIX = "/api/media/file/";

/** Reads /api/media/file/<name> from the private bucket, in the shape of a static asset response. */
function bucketAssets(env: CloudflareEnv): { fetch(url: URL | string): Promise<Response> } {
	return {
		async fetch(url) {
			const { pathname, searchParams } = new URL(url);
			if (!pathname.startsWith(MEDIA_PREFIX)) return env.ASSETS!.fetch(url);
			const object = await env.R2.get(decodeURIComponent(pathname.slice(MEDIA_PREFIX.length)));
			if (!object) return new Response("Not found", { status: 404 });
			const headers = new Headers();
			object.writeHttpMetadata(headers);
			// The address changes (?v=) when the photo changes, so the resized copy can be kept for a long time.
			if (searchParams.has("v")) headers.set("Cache-Control", "public, max-age=31536000, immutable");
			return new Response(object.body, { headers });
		},
	};
}

/**
 * Login and password reset requests, and the rate limit binding for each (wrangler.jsonc "ratelimits").
 * Login: 10 tries a minute for each IP address, so a whole office of staff is never blocked.
 * Forgot password: 3 emails a minute for each IP address, so nobody can fill an inbox or use up the
 * Resend quota. Payload also locks an account for 10 minutes after 5 wrong passwords (src/collections/Users.ts).
 */
const LIMITED_PATHS: Record<string, "AUTH_LOGIN_LIMIT" | "AUTH_EMAIL_LIMIT"> = {
	"/api/users/login": "AUTH_LOGIN_LIMIT",
	"/api/users/first-register": "AUTH_LOGIN_LIMIT",
	"/api/users/reset-password": "AUTH_LOGIN_LIMIT",
	"/api/users/unlock": "AUTH_LOGIN_LIMIT",
	"/api/users/forgot-password": "AUTH_EMAIL_LIMIT",
};

/** A 429 answer in Payload's error shape, so the admin panel shows the message. Otherwise null. */
async function rateLimited(request: Request, url: URL, env: CloudflareEnv): Promise<Response | null> {
	const path = url.pathname.toLowerCase().replace(/\/+$/, "");
	const bindingName = request.method === "POST" ? LIMITED_PATHS[path] : undefined;
	const limiter = bindingName ? env[bindingName] : undefined;
	if (!limiter) return null;
	const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
	const { success } = await limiter.limit({ key: `${path}:${ip}` });
	if (success) return null;
	return Response.json(
		{ errors: [{ message: "Too many attempts. Wait 1 minute, then try again." }] },
		{ status: 429, headers: { "Retry-After": "60" } },
	);
}

async function answer(request: Request, url: URL, env: CloudflareEnv, ctx: ExecutionContext): Promise<Response> {
	const limited = await rateLimited(request, url, env);
	if (limited) return limited;
	if (url.pathname === "/_next/image" && url.searchParams.get("url")?.startsWith(MEDIA_PREFIX)) {
		return handleImageRequest(url, request.headers, { ...env, ASSETS: bucketAssets(env) });
	}
	if (url.pathname.startsWith("/videos/") && env.ASSETS) {
		const size = (videoSizes as Record<string, number>)[url.pathname];
		return rangeResponse(request, await env.ASSETS.fetch(request), size);
	}
	return openNextWorker.fetch(request, env, ctx);
}

export default {
	async fetch(request: Request, env: CloudflareEnv, ctx: ExecutionContext): Promise<Response> {
		const url = new URL(request.url);
		const live = liveRedirect(url, env.PAYLOAD_SERVER_URL);
		if (live) return new Response(null, { status: 307, headers: { Location: live, "Cache-Control": "no-store" } });
		const response = await answer(request, url, env, ctx);
		if (!isPreviewHost(url.hostname)) return response;
		// robots.txt still permits the pages, because a search engine must open a page to see this header.
		const headers = new Headers(response.headers);
		headers.set("X-Robots-Tag", "noindex, nofollow");
		return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
	},
} satisfies ExportedHandler<CloudflareEnv>;
