/** Search engines must not show a preview, and must show the site of the client. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { isPreviewHost, liveRedirect } from "../src/lib/preview-host.ts";

test("a preview address is not for search engines", () => {
	for (const host of ["weka.germanminer12.workers.dev", "weka.pascalburri.co.nz", "Weka.PascalBurri.co.nz."]) assert.equal(isPreviewHost(host), true, host);
	for (const host of ["www.weka.co.nz", "weka.co.nz", "notpascalburri.co.nz", "pascalburri.co.nz.example.com", "workers.dev.nz"]) assert.equal(isPreviewHost(host), false, host);
});

test("each address leads to the live one, only after the launch", () => {
	const go = (from, main) => liveRedirect(new URL(from), main);
	const LIVE = "https://www.weka.co.nz";
	assert.equal(go("https://weka.pascalburri.co.nz/a?b=1", LIVE), `${LIVE}/a?b=1`);
	assert.equal(go("https://weka.co.nz/", LIVE), `${LIVE}/`);
	assert.equal(go("http://www.weka.co.nz/x", LIVE), `${LIVE}/x`);
	assert.equal(go("https://weka.pascalburri.co.nz//evil.example/", LIVE), `${LIVE}//evil.example/`);
	for (const [from, main] of [[`${LIVE}/a`, LIVE], ["http://www.weka.co.nz/.well-known/acme-challenge/1", LIVE], ["https://www.weka.co.nz/", "https://weka.pascalburri.co.nz"], ["https://weka.me.workers.dev/", "https://weka.me.workers.dev"], ["http://localhost:3000/", "http://localhost:3000"], ["https://x.nz/", undefined], ["https://x.nz/", "__SERVER_URL__"]]) assert.equal(go(from, main), null, from);
});
