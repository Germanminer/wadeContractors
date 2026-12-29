import { resendAdapter } from "@payloadcms/email-resend";
import type { EmailAdapter } from "payload";

/**
 * Payload email: "reset your password" for the website editor. Sent through Resend (RESEND_API_KEY).
 * Resend's HTTP API works on Workers.
 *
 * Sender: EMAIL_FROM_ADDRESS. It must be on the domain that is verified in Resend.
 *
 * Without an API key or a sender (local development), nothing is sent. Locally the email is written to
 * the dev server log, so a reset link can still be tested. A deployed Worker never logs the content,
 * because it holds a reset link.
 */
export function editorEmailAdapter({
	apiKey,
	fromAddress,
	fromName,
}: {
	apiKey: string;
	fromAddress: string;
	fromName: string;
}): EmailAdapter {
	if (apiKey && fromAddress) return resendAdapter({ apiKey, defaultFromAddress: fromAddress, defaultFromName: fromName });

	return ({ payload }) => ({
		name: "not-sent",
		defaultFromAddress: fromAddress || "editor@localhost",
		defaultFromName: fromName,
		async sendEmail(message) {
			const local = process.env.NODE_ENV !== "production";
			payload.logger.warn({
				msg: local
					? "Email not sent (no RESEND_API_KEY or sender address). Content follows."
					: "Email not sent: set RESEND_API_KEY and EMAIL_FROM_ADDRESS for this environment.",
				subject: message.subject,
				...(local ? { to: message.to, text: message.text ?? undefined, html: message.html ?? undefined } : {}),
			});
			return { id: "not-sent" };
		},
	});
}

