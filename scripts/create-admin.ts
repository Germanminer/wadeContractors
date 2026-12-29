/**
 * Makes the admin user from ADMIN_EMAIL and ADMIN_PASSWORD, if no user has that email yet.
 * `pnpm setup-site` and `pnpm add-staging` run it. The database is the one that CLOUDFLARE_ENV names
 * (see src/payload.config.ts): local when it is not set.
 *
 * Usage: ADMIN_EMAIL=... ADMIN_PASSWORD=... pnpm payload run scripts/create-admin.ts
 */
import config from "@payload-config";
import { getPayload } from "payload";
import { SKIP_REVALIDATE } from "@/hooks/revalidate";

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
if (!email || !password) {
	console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD.");
	process.exit(1);
}

const where = process.env.CLOUDFLARE_ENV ? `the ${process.env.CLOUDFLARE_ENV} database` : "the local database";
const payload = await getPayload({ config });
const { totalDocs } = await payload.count({ collection: "users", where: { email: { equals: email } } });
if (totalDocs > 0) {
	payload.logger.info(`${email} already exists in ${where}. Nothing changed.`);
} else {
	await payload.create({
		collection: "users",
		data: { email, password, name: "Admin", role: "admin" },
		context: { [SKIP_REVALIDATE]: true },
	});
	payload.logger.info(`Made the admin user ${email} in ${where}.`);
}
process.exit(0);
