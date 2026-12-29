/** The form takes a phone number or an email address in one field. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { readContact, telHref } from "../src/lib/contact.ts";

test("finds the email address or the phone number", () => {
	assert.deepEqual(readContact(" sam@example.co.nz "), { email: "sam@example.co.nz" });
	assert.deepEqual(readContact("027 123 4567 / sam@example.co.nz"), { email: "sam@example.co.nz" });
	assert.deepEqual(readContact("027 123 4567"), { phone: "027 123 4567" });
	assert.deepEqual(readContact("+64 (0)27-123-4567 Sam"), { phone: "+64 (0)27-123-4567 Sam" });
	for (const text of ["", "Sam", "12345", "sam@example", "1234567890123456"]) assert.equal(readContact(text), null, text);
});

test("makes a phone link", () => assert.equal(telHref("0277 250 250"), "tel:0277250250"));
