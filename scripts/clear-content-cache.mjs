/**
 * Runs before `next build`. Next.js keeps the CMS data of the last build in .next/cache/fetch-cache and
 * uses it again, also when the content or the database (CLOUDFLARE_ENV) changed. Then the new build
 * shows old content. Without this folder, each build reads the database.
 */
import { rmSync } from "node:fs";

rmSync(new URL("../.next/cache/fetch-cache", import.meta.url), { recursive: true, force: true });
