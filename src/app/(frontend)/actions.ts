"use server";

import { headers } from "next/headers";
import { readContact } from "@/lib/contact";
import { formEnv } from "@/lib/forms/env";
import { receiveMessage } from "@/lib/forms/messages";

// Do not import Payload, the Payload config or @/lib/cms/data here. See src/lib/forms/messages.ts.

const LIMITS = { name: 100, contact: 200, message: 5000 } as const;
type FieldName = keyof typeof LIMITS;

export type ContactState = {
	status: "idle" | "error" | "sent";
	/** A problem with the whole form. */
	message?: string;
	errors?: Partial<Record<FieldName, string>>;
	/** What the visitor typed, so an error never empties the form. */
	values?: Record<FieldName, string>;
};

/** Checks the form, saves the message and emails it to the address in Site settings. */
export async function sendMessage(_previous: ContactState, form: FormData): Promise<ContactState> {
	// A hidden field that people do not see. Only spam bots fill it in.
	if (form.get("website")) return { status: "sent" };
	const read = (field: FieldName) => String(form.get(field) ?? "").trim();
	const values = { name: read("name"), contact: read("contact"), message: read("message") };

	const errors: NonNullable<ContactState["errors"]> = {};
	const contact = readContact(values.contact);
	if (!contact) errors.contact = "Enter a phone number or an email address, so that we can reply.";
	for (const field of Object.keys(LIMITS) as FieldName[]) {
		if (values[field].length > LIMITS[field]) errors[field] = `Use ${LIMITS[field]} characters or fewer.`;
	}
	if (!contact || Object.keys(errors).length > 0) return { status: "error", errors, values };

	const failed: ContactState = { status: "error", message: "We could not send your message. Please call us.", values };
	try {
		const { deps, env } = await formEnv();
		// At most 3 messages a minute from each IP address. `next dev` has no rate limit binding.
		const ip = (await headers()).get("cf-connecting-ip") ?? "unknown";
		if (env.AUTH_EMAIL_LIMIT && !(await env.AUTH_EMAIL_LIMIT.limit({ key: `contact:${ip}` })).success) {
			return { status: "error", message: "Too many messages. Wait 1 minute, then try again.", values };
		}
		const ok = await receiveMessage(deps, {
			name: values.name || "No name given",
			...contact,
			subject: `Website message from ${values.name || values.contact}`,
			text: [`Name: ${values.name || "not given"}`, `Phone / Email: ${values.contact}`, "", values.message || "No message."].join("\n"),
		});
		return ok ? { status: "sent" } : failed;
	} catch (error) {
		console.error("Contact form failed.", String(error));
		return failed;
	}
}
