import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { sqliteD1Adapter } from "@payloadcms/db-d1-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { r2Storage } from "@payloadcms/storage-r2";
import { type CloudflareContext, getCloudflareContext } from "@opennextjs/cloudflare";
import { buildConfig, type PayloadLogger } from "payload";
import type { GetPlatformProxyOptions } from "wrangler";

import { Media } from "./collections/Media";
import { Messages } from "./collections/Messages";
import { Users } from "./collections/Users";
import { contentBlocks } from "./blocks";
import { CmsAccess } from "./globals/CmsAccess";
import { pageGlobals } from "./globals/pages";
import { SiteSettings } from "./globals/SiteSettings";
import { editorEmailAdapter } from "./lib/cms/email";
import { pagePathFor } from "./lib/cms/preview";
import { editorName } from "./lib/site";

/**
 * Payload CMS config. Based on the Payload 3.x template `with-cloudflare-d1`.
 *
 * WHICH DATABASE A COMMAND USES
 * - In the deployed Worker: the D1 and R2 bindings of that Worker.
 * - In `next dev`, `next build` and the `payload` CLI: the bindings that Wrangler gives for the
 *   environment in CLOUDFLARE_ENV.
 *   - CLOUDFLARE_ENV not set: the LOCAL database and bucket in .wrangler/state. Always local.
 *   - CLOUDFLARE_ENV=production (or staging): the REMOTE Cloudflare resources of that environment.
 * Only an explicit CLOUDFLARE_ENV reaches a real database. `pnpm run deploy` sets it.
 */

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const realpath = (value: string) => {
	try {
		return fs.existsSync(value) ? fs.realpathSync(value) : undefined;
	} catch {
		return undefined;
	}
};

// True when this file runs inside the `payload` CLI or `next` (dev or build), not inside the Worker.
const isCLI = process.argv.some((value) => {
	const resolved = realpath(value);
	if (!resolved) return false;
	return (
		resolved.endsWith(path.join("payload", "bin.js")) ||
		resolved.endsWith(path.join("next", "dist", "bin", "next"))
	);
});
const isProduction = process.env.NODE_ENV === "production";
const cloudflareEnv = process.env.CLOUDFLARE_ENV || undefined;

// JSON log lines, so Workers Logs can read them.
const createLog =
	(level: string, fn: typeof console.log) => (objOrMsg: object | string, msg?: string) => {
		if (typeof objOrMsg === "string") {
			fn(JSON.stringify({ level, msg: objOrMsg }));
		} else {
			fn(JSON.stringify({ level, ...objOrMsg, msg: msg ?? (objOrMsg as { msg?: string }).msg }));
		}
	};

const cloudflareLogger = {
	level: process.env.PAYLOAD_LOG_LEVEL || "info",
	trace: createLog("trace", console.debug),
	debug: createLog("debug", console.debug),
	info: createLog("info", console.log),
	warn: createLog("warn", console.warn),
	error: createLog("error", console.error),
	fatal: createLog("fatal", console.error),
	silent: () => {},
} as unknown as PayloadLogger;

const cloudflare =
	isCLI || !isProduction
		? await getCloudflareContextFromWrangler()
		: await getCloudflareContext({ async: true });

/**
 * Secrets and settings. The Worker gets them from Cloudflare (wrangler secret put / vars).
 * Locally, Wrangler reads .dev.vars and getPlatformProxy passes the values in cloudflare.env.
 * Do not put them in .env files: OpenNext copies .env values into the Worker bundle.
 */
const setting = (name: string): string =>
	process.env[name] || ((cloudflare.env as unknown as Record<string, string | undefined>)[name] ?? "");

/**
 * Workers Builds (it sets WORKERS_CI=1) runs `payload migrate` and `next build` without the Worker
 * secrets. Payload refuses to start without a secret, but nothing in those steps signs a login token,
 * so a fixed value is enough there. The deployed Worker does not have WORKERS_CI, so it always uses
 * its own PAYLOAD_SECRET.
 */
const workersBuildsSecret = process.env.WORKERS_CI === "1" ? "workers-builds-only-not-used-at-runtime" : "";

export default buildConfig({
	// The one canonical address. Login emails and previews use it.
	serverURL: setting("PAYLOAD_SERVER_URL") || "http://localhost:3000",
	admin: {
		user: Users.slug,
		importMap: {
			baseDir: path.resolve(dirname),
		},
		// The developer's branding, not Payload's. Payload is MIT licensed: see node_modules/payload/LICENSE.md.
		// Without these values Payload uses its own name, favicon and share image.
		meta: {
			titleSuffix: ` – ${editorName}`,
			description: editorName,
			icons: [
				{ rel: "icon", type: "image/png", url: "/cms/pb-mark-192.png" },
				{ rel: "apple-touch-icon", type: "image/png", url: "/cms/pb-apple-touch-icon.png" },
			],
			defaultOGImageType: "off",
			openGraph: { siteName: editorName, title: editorName, description: editorName },
			robots: "noindex, nofollow",
		},
		// Live Preview: the page next to the form, with the latest draft. It opens /preview, which checks the
		// login and the preview secret, then turns on draft mode (src/app/(frontend)/preview/route.ts).
		// The address must be absolute: Payload uses its origin to send "saved" messages to the page.
		livePreview: {
			globals: [...pageGlobals.map((g) => g.slug), SiteSettings.slug],
			url: ({ globalConfig, req }) => {
				const pagePath = pagePathFor(globalConfig?.slug ?? "");
				if (!pagePath) return null;
				const query = new URLSearchParams({ path: pagePath, secret: setting("PREVIEW_SECRET") });
				return `${req.payload.config.serverURL}/preview?${query}`;
			},
			breakpoints: [
				{ name: "phone", label: "Phone", width: 390, height: 844 },
				{ name: "computer", label: "Computer", width: 1280, height: 800 },
			],
		},
		components: {
			// "Log out" in the top right of every page.
			actions: ["@/components/admin/LogoutButton#LogoutButton"],
			graphics: {
				Logo: "@/components/admin/Brand#Logo",
				Icon: "@/components/admin/Brand#Icon",
			},
			afterLogin: ["@/components/admin/Brand#PoweredBy"],
		},
	},
	auth: {
		// Workers allow at most 100,000 PBKDF2 iterations. The default (600,000) makes logins fail there.
		passwordHashIterations: 100000,
	},
	collections: [Media, Messages, Users],
	// Menu order: the groups appear in the order of their first item.
	globals: [...pageGlobals, SiteSettings, CmsAccess],
	// The optional page sections (README.md, "Page design"). Listed here so their types exist for RenderBlocks.
	blocks: contentBlocks,
	editor: lexicalEditor(),
	// The site does not use GraphQL. The (payload) folder has no GraphQL routes either.
	graphQL: { disable: true },
	// Password reset emails through Resend. Without RESEND_API_KEY and EMAIL_FROM_ADDRESS nothing is sent;
	// locally the email goes to the log. See src/lib/cms/email.ts.
	email: editorEmailAdapter({
		apiKey: setting("RESEND_API_KEY"),
		fromAddress: setting("EMAIL_FROM_ADDRESS"),
		fromName: editorName,
	}),
	secret: setting("PAYLOAD_SECRET") || workersBuildsSecret,
	typescript: {
		outputFile: path.resolve(dirname, "payload-types.ts"),
	},
	db: sqliteD1Adapter({
		binding: cloudflare.env.D1,
		// Outside production builds Payload changes the tables to match the config ("push"). Allow that
		// only on the LOCAL database: real environments change only through src/migrations.
		push: !cloudflareEnv,
	}),
	logger: isProduction ? cloudflareLogger : undefined,
	plugins: [
		r2Storage({
			bucket: cloudflare.env.R2,
			collections: { media: true },
		}),
	],
});

// Adapted from the Payload template, which adapted it from @opennextjs/cloudflare.
function getCloudflareContextFromWrangler(): Promise<CloudflareContext> {
	return import(/* webpackIgnore: true */ `${"__wrangler".replaceAll("_", "")}`).then(
		({ getPlatformProxy }) =>
			getPlatformProxy({
				environment: cloudflareEnv,
				// Remote resources only when an environment is named. See the note at the top.
				remoteBindings: Boolean(cloudflareEnv),
			} satisfies GetPlatformProxyOptions),
	);
}
