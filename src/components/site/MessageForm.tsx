"use client";

import { useActionState } from "react";
import { type ContactState, sendMessage } from "@/app/(frontend)/actions";

const FIELDS = [
	{ name: "name", label: "Name", placeholder: "Your Name", autoComplete: "name", maxLength: 100, required: false },
	{ name: "contact", label: "Phone / Email", placeholder: "Your Contact*", autoComplete: "on", maxLength: 200, required: true },
	{ name: "message", label: "How can we help?", placeholder: "Services, Hires...", autoComplete: "off", maxLength: 5000, required: false },
] as const;

const field = "mt-1 w-full rounded-md border border-gray-300 p-2 focus:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500";
const notice = "my-4 w-full rounded-lg border-2 px-4 py-3 text-center text-lg font-semibold shadow-md";

/** The contact form in the panel. The site saves the message, then emails it: src/app/(frontend)/actions.ts. */
export function MessageForm({ phone }: { phone: string }) {
	const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, { status: "idle" });
	return (
		<>
			{/* The key empties the form after a message goes out. */}
			<form key={state.status === "sent" ? "sent" : "open"} action={action} className="flex-1 space-y-4">
				{FIELDS.map(({ name, label, ...rest }) => {
					const error = state.errors?.[name];
					const props = {
						...rest,
						name,
						id: `contact-form-${name}`,
						defaultValue: state.values?.[name],
						"aria-invalid": error ? true : undefined,
						"aria-describedby": error ? `contact-form-${name}-error` : undefined,
					};
					return (
						<div key={name}>
							<label htmlFor={props.id} className="block text-sm font-medium text-gray-700">
								{label}
							</label>
							{name === "message" ? <textarea {...props} className={`${field} h-32`} /> : <input {...props} type="text" className={field} />}
							{error && (
								<p id={`contact-form-${name}-error`} role="alert" className="mt-1 text-sm font-semibold text-red-700">
									{error}
								</p>
							)}
						</div>
					);
				})}
				{/* For spam bots only: see "website" in actions.ts. */}
				<div hidden>
					<label htmlFor="contact-form-website">Leave this empty</label>
					<input id="contact-form-website" name="website" tabIndex={-1} autoComplete="off" />
				</div>
				<p className="text-xs text-gray-600">We save your message on this website, so that we can reply. A sent message is deleted after 90 days.</p>
				<button
					type="submit"
					disabled={pending}
					className="w-full rounded-md bg-blue-600 py-2 text-white transition hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
				>
					{pending ? "Sending..." : "Submit"}
				</button>
			</form>
			<div role="status" aria-live="polite">
				{!pending && state.status === "sent" && <p className={`${notice} border-green-400 bg-green-200 text-green-700`}>Message sent successfully!</p>}
				{!pending && state.message && (
					<p className={`${notice} border-red-400 bg-red-200 text-red-700`}>
						{state.message} Our number is {phone}.
					</p>
				)}
			</div>
		</>
	);
}
