/** Safari plays a video only when the site answers a Range request with status 206. */
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import { rangeResponse, readRange } from "../src/lib/video-range.ts";

test("reads the range of a file with 100 bytes", () => {
	assert.deepEqual(readRange("bytes=0-1", 100), { start: 0, end: 1 });
	assert.deepEqual(readRange("bytes=90-", 100), { start: 90, end: 99 });
	assert.deepEqual(readRange("bytes=0-500", 100), { start: 0, end: 99 });
	assert.deepEqual(readRange("bytes=-10", 100), { start: 90, end: 99 });
	assert.equal(readRange("bytes=100-", 100), "outside");
	for (const header of [null, "", "bytes=-", "bytes=5-2", "bytes=0-1,4-5", "items=0-1"]) assert.equal(readRange(header, 100), null, String(header));
});

const file = () => {
	const chunks = ["0123", "4567", "89"].map((t) => new TextEncoder().encode(t));
	const body = new ReadableStream({ pull: (c) => (chunks.length ? c.enqueue(chunks.shift()) : c.close()) });
	return new Response(body, { headers: { ETag: '"a"', "Content-Type": "video/mp4" } });
};
const ask = (headers, method = "GET") => rangeResponse(new Request("https://x.nz/videos/a.mp4", { headers, method }), file(), 10);

test("sends only the part that the browser asked for", async () => {
	for (const [range, text, shown] of [["bytes=0-1", "01", "0-1"], ["bytes=3-8", "345678", "3-8"], ["bytes=4-7", "4567", "4-7"], ["bytes=9-", "9", "9-9"], ["bytes=0-", "0123456789", "0-9"]]) {
		const response = ask({ Range: range });
		assert.equal(response.status, 206);
		assert.equal(response.headers.get("Content-Range"), `bytes ${shown}/10`);
		assert.equal(response.headers.get("Content-Length"), String(text.length));
		assert.equal(await response.text(), text);
	}
});

test("the list of sizes has each video", () => {
	const sizes = JSON.parse(readFileSync("src/lib/video-sizes.json", "utf8"));
	const files = readdirSync("public/videos", { recursive: true, withFileTypes: true }).filter((f) => f.isFile());
	assert.equal(Object.keys(sizes).length, files.length);
	for (const [path, size] of Object.entries(sizes)) assert.equal(statSync(`public${path}`).size, size, path);
});

test("sends the full file without a range, or when the file changed", async () => {
	for (const headers of [{}, { Range: "bytes=0-1", "If-Range": '"old"' }]) {
		const response = ask(headers);
		assert.equal(response.status, 200);
		assert.equal(response.headers.get("Accept-Ranges"), "bytes");
		assert.equal(await response.text(), "0123456789");
	}
	assert.equal(ask({ Range: "bytes=50-" }).status, 416);
});
