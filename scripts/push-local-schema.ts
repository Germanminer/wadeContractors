/**
 * Updates the LOCAL database tables to match the Payload config ("push"), then stops.
 * `next build` runs in production mode and never pushes, so `pnpm check` runs this first.
 * It refuses to run when CLOUDFLARE_ENV is set: real databases change only through src/migrations.
 *
 * Usage: pnpm db:local
 */
import config from "@payload-config";
import { getPayload } from "payload";

if (process.env.CLOUDFLARE_ENV) {
	console.error("db:local works only on the local database. Unset CLOUDFLARE_ENV.");
	process.exit(1);
}

const payload = await getPayload({ config });
payload.logger.info("Local database tables match the Payload config.");
process.exit(0);
