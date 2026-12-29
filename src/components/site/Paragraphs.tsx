import Link from "next/link";
import { paragraphs } from "@/lib/text";

/** Text from the admin panel as paragraphs with links (src/lib/text.ts). */
export function Paragraphs({ text, className = "" }: { text: string; className?: string }) {
	return paragraphs(text).map((parts, index) => (
		<p key={index} className={`whitespace-pre-line ${className}`}>
			{parts.map((part, i) =>
				typeof part === "string" ? (
					part
				) : (
					<Link key={i} href={part.href} className="underline">
						{part.label}
					</Link>
				),
			)}
		</p>
	));
}
