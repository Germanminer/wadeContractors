import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";
import d1NextTagCache from "@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache";

/**
 * Page cache for content from Payload: "small site using revalidation" in
 * https://opennext.js.org/cloudflare/caching
 *
 * - incrementalCache (R2, binding NEXT_INC_CACHE_R2_BUCKET): the rendered pages and the cached
 *   Payload data. The deploy uploads the pages built at build time.
 * - tagCache (D1, binding NEXT_TAG_CACHE_D1): when each cache tag last expired. A publish in Payload
 *   expires tags (src/hooks/revalidate.ts), so the pages that use them render again.
 * - queue (Durable Object NEXT_CACHE_DO_QUEUE): renders stale pages again in the background.
 * - enableCacheInterception: a cached page is served without loading the Next.js server, which
 *   saves CPU time. It does not work with PPR, which this site does not use.
 *
 * Both buckets are private. Visitors reach the cache only through the Worker.
 */
export default defineCloudflareConfig({
	incrementalCache: r2IncrementalCache,
	queue: doQueue,
	tagCache: d1NextTagCache,
	enableCacheInterception: true,
});
