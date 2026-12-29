/**
 * Runs before `next build`. Writes the size of each file in public/videos to src/lib/video-sizes.json.
 * worker.ts needs the size for a part of a video (src/lib/video-range.ts), and the asset binding does not give it.
 */
import { readdirSync, statSync, writeFileSync } from "node:fs";

const videos = new URL("../public/videos/", import.meta.url);
const sizes = {};
for (const entry of readdirSync(videos, { recursive: true, withFileTypes: true })) {
	if (!entry.isFile()) continue;
	const full = `${entry.parentPath}/${entry.name}`.replace(/[\\/]+/g, "/");
	sizes[full.slice(full.lastIndexOf("/public/videos/") + "/public".length)] = statSync(full).size;
}
writeFileSync(new URL("../src/lib/video-sizes.json", import.meta.url), `${JSON.stringify(Object.fromEntries(Object.entries(sizes).sort()), null, "\t")}\n`);
