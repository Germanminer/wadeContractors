#!/usr/bin/env node
/**
 * Adds a staging environment: a second Worker (<name>-staging) with its own database and buckets, so
 * you can test changes on real Cloudflare without touching production data. Only for sites that need it.
 *
 *   pnpm add-staging
 *
 * It:
 *  1. makes the staging D1 databases and R2 buckets and adds an "env.staging" block to wrangler.jsonc;
 *  2. adds the scripts migrate:staging, build:staging and deploy:staging to package.json;
 *  3. sets the staging secrets;
 *  4. runs the migrations and makes the admin user (from .dev.vars) in the staging database.
 * It does not deploy. See README.md, "Staging".
 *
 * --dry-run: see scripts/lib.mjs.
 */
import { ask, closePrompts, dryRun, ensureD1, ensureR2, fail, info, putSecrets, read, readDevVars, run, secret, step, write } from "./lib.mjs";

const LOCATION = "oc";
const MARKER = /\n(\t+)\}\n\t+\/\/ @staging-env[^\n]*\n/;

const name = JSON.parse(read("package.json")).name;
if (name === "site-template" || read("wrangler.jsonc").includes("__D1_CMS_ID__")) fail("Run `pnpm setup-site` first.");
const staging = `${name}-staging`;

step("Check the Cloudflare login");
if (!dryRun) {
	const whoami = run("pnpm", ["exec", "wrangler", "whoami"], { capture: true });
	if (!/You are logged in/i.test(whoami)) fail("Run `pnpm exec wrangler login` first.");
}

const config = read("wrangler.jsonc");
if (MARKER.test(config)) {
	const production = config.match(/"PAYLOAD_SERVER_URL": "https:\/\/[^.]+\.([^."]+)\.workers\.dev"/);
	const subdomain = await ask("Your workers.dev subdomain", { fallback: production?.[1] ?? "" });
	const serverURL = `https://${staging}.${subdomain}.workers.dev`;
	closePrompts();

	step("Make the staging databases and buckets");
	const cmsId = ensureD1(`${staging}-cms`, LOCATION);
	const cacheId = ensureD1(`${staging}-cache-tags`, LOCATION);
	ensureR2(`${staging}-cms`, LOCATION);
	ensureR2(`${staging}-cache`, LOCATION);

	step("Add env.staging to wrangler.jsonc");
	const random = () => String(100000 + Math.floor(Math.random() * 899999));
	const block = `
		/**
		 * Staging (pnpm add-staging): its own Worker, database and buckets. Deploy with pnpm run deploy:staging.
		 */
		"staging": {
			"name": "${staging}",
			"vars": { "PAYLOAD_SERVER_URL": "${serverURL}" },
			"assets": { "binding": "ASSETS", "directory": ".open-next/assets" },
			"images": { "binding": "IMAGES" },
			"services": [{ "binding": "WORKER_SELF_REFERENCE", "service": "${staging}" }],
			"d1_databases": [
				{ "binding": "D1", "database_name": "${staging}-cms", "database_id": "${cmsId}", "remote": true },
				{ "binding": "NEXT_TAG_CACHE_D1", "database_name": "${staging}-cache-tags", "database_id": "${cacheId}", "remote": true }
			],
			"r2_buckets": [
				{ "binding": "R2", "bucket_name": "${staging}-cms", "remote": true },
				{ "binding": "NEXT_INC_CACHE_R2_BUCKET", "bucket_name": "${staging}-cache", "remote": true }
			],
			"limits": { "cpu_ms": 2000 },
			"ratelimits": [
				{ "name": "AUTH_LOGIN_LIMIT", "namespace_id": "${random()}", "simple": { "limit": 10, "period": 60 } },
				{ "name": "AUTH_EMAIL_LIMIT", "namespace_id": "${random()}", "simple": { "limit": 3, "period": 60 } }
			],
			"durable_objects": { "bindings": [{ "name": "NEXT_CACHE_DO_QUEUE", "class_name": "DOQueueHandler" }] },
			"migrations": [{ "tag": "v1", "new_sqlite_classes": ["DOQueueHandler"] }]
		}
`;
	write("wrangler.jsonc", config.replace(MARKER, (_, indent) => `\n${indent}},${block}`));
	run("pnpm", ["cf-typegen"], { capture: true });
} else {
	step("wrangler.jsonc already has env.staging. Skipped.");
}

step("Add the staging scripts to package.json");
const pkg = JSON.parse(read("package.json"));
pkg.scripts["migrate:staging"] = "cross-env CLOUDFLARE_ENV=staging NODE_OPTIONS=--no-deprecation payload migrate";
pkg.scripts["build:staging"] = "cross-env CLOUDFLARE_ENV=staging opennextjs-cloudflare build";
pkg.scripts["deploy:staging"] = "pnpm migrate:staging && pnpm build:staging && opennextjs-cloudflare deploy --env staging";
write("package.json", `${JSON.stringify(pkg, null, "\t")}\n`);

step("Set the staging secrets");
putSecrets("staging", { PAYLOAD_SECRET: secret(), PREVIEW_SECRET: secret() });

step("Staging database: migrations and admin user");
const vars = readDevVars();
if (!vars.ADMIN_EMAIL || !vars.ADMIN_PASSWORD) fail("ADMIN_EMAIL and ADMIN_PASSWORD are missing from .dev.vars.");
run("pnpm", ["migrate:staging"], { cloud: true });
run("pnpm", ["payload", "run", "scripts/create-admin.ts"], {
	cloud: true,
	env: { ADMIN_EMAIL: vars.ADMIN_EMAIL, ADMIN_PASSWORD: vars.ADMIN_PASSWORD, CLOUDFLARE_ENV: "staging" },
});

step("Done. Next steps (README.md, \"Staging\"):");
info("1. Commit and push wrangler.jsonc and package.json.");
info(`2. In Cloudflare, connect the same GitHub repo to the Worker "${staging}". Deploy command: pnpm run deploy:staging.`);
info("   Production branch for that Worker: staging (or the branch that you test on).");
