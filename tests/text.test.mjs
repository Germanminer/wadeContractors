/** Text from the admin panel can have paragraphs and links, but never a dangerous link. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { paragraphs } from "../src/lib/text.ts";

test("makes paragraphs and links", () => {
	assert.deepEqual(paragraphs("One\r\ntwo\r\n\r\n\r\nSee [hire](/hire) or [us](https://x.nz)."), [["One\ntwo"], ["See ", { label: "hire", href: "/hire" }, " or ", { label: "us", href: "https://x.nz" }, "."]]);
	assert.deepEqual(paragraphs("  "), []);
});

test("other addresses stay text", () => {
	for (const text of ["[a](javascript:alert(1))", "[a](//evil.example)", "[a](http://x.nz)", "[a] (/x)"]) assert.deepEqual(paragraphs(text), [[text]]);
});
