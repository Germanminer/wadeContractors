/**
 * Text from the admin panel: a blank line starts a new paragraph, and `[text](/path)` makes a link.
 * Only links to this site, https, phone and email become links. Everything else stays text.
 */
export type TextPart = string | { label: string; href: string };

const LINK = /\[([^\]\n]+)\]\(((?:\/(?!\/)|https:\/\/|tel:|mailto:)[^\s)]*)\)/g;

export function paragraphs(text: string): TextPart[][] {
	return text
		.replace(/\r\n/g, "\n")
		.split(/\n\s*\n/)
		.map((p) => p.trim())
		.filter(Boolean)
		.map((p) => {
			const parts: TextPart[] = [];
			let end = 0;
			for (const match of p.matchAll(LINK)) {
				if (match.index > end) parts.push(p.slice(end, match.index));
				parts.push({ label: match[1], href: match[2] });
				end = match.index + match[0].length;
			}
			if (end < p.length) parts.push(p.slice(end));
			return parts;
		});
}
