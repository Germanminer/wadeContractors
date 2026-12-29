/** The address of a phone link. */
export const telHref = (phone: string): string => `tel:${phone.replace(/[^\d+]/g, "")}`;

/**
 * The form has one field for a phone number or an email address. An email address becomes the "Reply" address of the
 * message. Gives null when the text is neither, because then nobody can answer.
 */
export function readContact(text: string): { email: string } | { phone: string } | null {
	const value = text.trim();
	const email = value.match(/[^\s@,;<>"()]+@[^\s@,;<>"()]+\.[^\s@,;<>"().]+/)?.[0];
	if (email) return { email };
	const digits = value.replace(/\D/g, "").length;
	return digits >= 7 && digits <= 15 ? { phone: value } : null;
}
