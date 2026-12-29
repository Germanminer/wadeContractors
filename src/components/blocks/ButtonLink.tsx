import Link from "next/link";

type Props = { label?: string | null; href?: string | null; variant?: "primary" | "light" };

/** A button link. Site paths use next/link. Other addresses (https:, mailto:, tel:) use a plain link. */
export function ButtonLink({ label, href, variant = "primary" }: Props) {
	if (!label || !href) return null;
	const className =
		variant === "primary"
			? "inline-block rounded-md bg-neutral-900 px-5 py-3 font-semibold text-white hover:bg-neutral-700"
			: "inline-block rounded-md bg-white px-5 py-3 font-semibold text-neutral-900 hover:bg-neutral-200";
	if (href.startsWith("/")) {
		return (
			<Link href={href} className={className}>
				{label}
			</Link>
		);
	}
	return (
		<a href={href} className={className} {...(href.startsWith("https://") ? { rel: "noopener" } : {})}>
			{label}
		</a>
	);
}
