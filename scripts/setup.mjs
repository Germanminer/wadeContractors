#!/usr/bin/env node
/**
 * First-time setup of a new site from this template. Run it once after "Use this template":
 *
 *   pnpm install
 *   pnpm exec wrangler login
 *   pnpm setup-site
 *
 * It asks for the names, then:
 *  1. writes the Worker name, the business name and the address into the config files;
 *  2. makes the production D1 databases and R2 buckets (in Oceania) and writes their ids;
 *  3. sets the production secrets PAYLOAD_SECRET and PREVIEW_SECRET on the Worker;
 *  4. writes .dev.vars (local secrets and the admin login; Git ignores it);
 *  5. makes the tables, the admin user and Site settings in the local and the production database.
 * It does not deploy. Each step skips work that is already done, so you can run it again after an error.
 *
 * --dry-run: see scripts/lib.mjs.
 */
import path from "node:path";
import {
	ask,
	closePrompts,
	dryRun,
	ensureD1,
	ensureR2,
	fail,
	info,
	password,
	putSecrets,
	read,
	readDevVars,
	root,
	run,
	secret,
	step,
	updateDevVars,
	write,
} from "./lib.mjs";

const LOCATION = "oc"; // Oceania. D1 and R2 keep the data near New Zealand visitors.
const ADMIN_EMAIL = "admin@pascalburri.co.nz";

const fresh = read("wrangler.jsonc").includes("__D1_CMS_ID__");

// The template repo itself must keep its placeholders.
const remote = run("git", ["remote", "-v"], { capture: true });
if (/cloudflare-next-payload-template(\.git)?\s/.test(remote) && !dryRun) {
	fail("This is the template repo. Click \"Use this template\" on GitHub, then run this in the new repo.");
}

// ---------------------------------------------------------------------------------------------------
step("Check the Cloudflare login");
if (!dryRun) {
	const whoami = run("pnpm", ["exec", "wrangler", "whoami"], { capture: true });
	if (!/You are logged in/i.test(whoami)) fail("Run `pnpm exec wrangler login` first.");
	info("Logged in.");
}

// ---------------------------------------------------------------------------------------------------
let name;
let serverURL;
if (fresh) {
	step("Questions");
	const folder = path
		.basename(root)
		.toLowerCase()
		.replace(/[^a-z0-9-]+/g, "-")
		.replace(/^-+|-+$/g, "");
	name = await ask("Worker name (lower case, digits and dashes)", {
		fallback: folder,
		validate: (v) =>
			/^[a-z0-9][a-z0-9-]{0,40}[a-z0-9]$/.test(v) && v !== "site-template"
				? undefined
				: "Use 2 to 42 lower-case letters, digits or dashes. Do not start or end with a dash.",
	});
	const businessName = await ask("Business name", {
		fallback: name.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
		validate: (v) => (v.includes('"') || v.includes("`") || v.includes("\\") ? 'Do not use ", ` or \\.' : undefined),
	});
	const subdomain = await ask("Your workers.dev subdomain (Cloudflare dashboard > Workers & Pages > Account details)", {
		validate: (v) => (/^[a-z0-9-]+$/.test(v) ? undefined : "Enter only the subdomain, for example: my-account."),
	});
	const domain = await ask("Custom domain, for example www.example.co.nz (optional, press Enter to skip)", {
		validate: (v) => (!v || /^[a-z0-9.-]+\.[a-z]{2,}$/.test(v) ? undefined : "Enter a domain name only, without https://."),
	});
	serverURL = `https://${name}.${subdomain}.workers.dev`;
	closePrompts();

	step("Write the names into the config files");
	write(
		"wrangler.jsonc",
		read("wrangler.jsonc")
			.replaceAll("site-template", name)
			.replace("__SERVER_URL__", serverURL)
			.replace("__RATELIMIT_LOGIN_ID__", String(100000 + Math.floor(Math.random() * 800000)))
			.replace("__RATELIMIT_EMAIL_ID__", String(900000 + Math.floor(Math.random() * 99999)))
			.replace(
				"// @custom-domain",
				domain
					? `// "routes": [{ "pattern": "${domain}", "custom_domain": true }],`
					: `// "routes": [{ "pattern": "www.example.co.nz", "custom_domain": true }],`,
			),
	);
	write("package.json", read("package.json").replace('"name": "site-template"', `"name": "${name}"`));
	write("src/lib/site.ts", read("src/lib/site.ts").replace('"Site template"', JSON.stringify(businessName)));
	info(`Worker: ${name}. Address: ${serverURL}`);
	if (domain) info(`Custom domain ${domain} is written as a comment in wrangler.jsonc (env.production).`);
} else {
	name = JSON.parse(read("package.json")).name;
	serverURL = read("wrangler.jsonc").match(/"PAYLOAD_SERVER_URL": "([^"]+)"/)?.[1];
	step(`The config files already have the names (Worker: ${name}). The questions are skipped.`);
}

// ---------------------------------------------------------------------------------------------------
step("Make the production databases and buckets");
const cmsId = ensureD1(`${name}-cms`, LOCATION);
const cacheId = ensureD1(`${name}-cache-tags`, LOCATION);
ensureR2(`${name}-cms`, LOCATION);
ensureR2(`${name}-cache`, LOCATION);
write("wrangler.jsonc", read("wrangler.jsonc").replace("__D1_CMS_ID__", cmsId).replace("__D1_CACHE_ID__", cacheId));

// ---------------------------------------------------------------------------------------------------
step("Set the production secrets");
// Different values from the local ones. Nobody needs to know them, so they are not written anywhere.
putSecrets("production", { PAYLOAD_SECRET: secret(), PREVIEW_SECRET: secret() });

// ---------------------------------------------------------------------------------------------------
step("Write .dev.vars (local only, Git ignores it)");
const current = readDevVars();
const admin = { ADMIN_EMAIL: current.ADMIN_EMAIL || ADMIN_EMAIL, ADMIN_PASSWORD: current.ADMIN_PASSWORD || password() };
updateDevVars({
	PAYLOAD_SECRET: current.PAYLOAD_SECRET || secret(),
	PREVIEW_SECRET: current.PREVIEW_SECRET || secret(),
	PAYLOAD_SERVER_URL: current.PAYLOAD_SERVER_URL || "http://localhost:3000",
	...admin,
});
info(`Admin login: ${admin.ADMIN_EMAIL}. The password is in .dev.vars. Copy both to your password manager.`);
// After .dev.vars: wrangler types reads the secret names from it for CloudflareEnv.
run("pnpm", ["cf-typegen"], { capture: true });

// ---------------------------------------------------------------------------------------------------
step("Local database: tables and admin user");
run("pnpm", ["db:local"]);
run("pnpm", ["payload", "run", "scripts/create-admin.ts"], { env: admin });
run("pnpm", ["seed-settings"]);

step("Production database: migrations and admin user");
run("pnpm", ["migrate:production"], { cloud: true });
run("pnpm", ["payload", "run", "scripts/create-admin.ts"], { cloud: true, env: { ...admin, CLOUDFLARE_ENV: "production" } });
run("pnpm", ["seed-settings"], { cloud: true, env: { CLOUDFLARE_ENV: "production" } });

// ---------------------------------------------------------------------------------------------------
step("Done. Next steps (README.md, \"Start a new site\"):");
console.log(`
   1. Run \`pnpm check\`, then commit and push to GitHub.
   2. In Cloudflare, connect the GitHub repo to the Worker "${name}" (Workers Builds).
      Deploy command: pnpm run deploy. Turn off builds for non-production branches.
   3. After the first deploy, open ${serverURL ?? "the site"}/admin and log in with the admin login in .dev.vars.
   4. Fill in Site settings and the pages, then publish them.
`);
