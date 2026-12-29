import { RichText } from "@payloadcms/richtext-lexical/react";
import Image from "next/image";
import { photo } from "@/lib/cms/data";
import type { CallToActionBlock, HeroBlock, ImageTextBlock, RichTextBlock } from "@/payload-types";
import { ButtonLink } from "./ButtonLink";

type Block = HeroBlock | RichTextBlock | ImageTextBlock | CallToActionBlock;

/**
 * Shows the page sections from Payload (src/blocks/index.ts), from top to bottom.
 * The first Hero image loads with priority, because it is usually the largest image on screen.
 */
export function RenderBlocks({ blocks }: { blocks: Block[] | null | undefined }) {
	if (!blocks?.length) return null;
	return (
		<>
			{blocks.map((block, index) => {
				const key = block.id ?? index;
				switch (block.blockType) {
					case "hero":
						return <Hero key={key} block={block} priority={index === 0} />;
					case "richText":
						return (
							<section key={key} className="mx-auto max-w-3xl px-4 py-12">
								<RichText data={block.content} className="prose" />
							</section>
						);
					case "imageText":
						return <ImageText key={key} block={block} />;
					case "callToAction":
						return <CallToAction key={key} block={block} />;
					default:
						return null;
				}
			})}
		</>
	);
}

function Hero({ block, priority }: { block: HeroBlock; priority: boolean }) {
	const image = photo(block.image);
	return (
		<section className="relative isolate overflow-hidden bg-neutral-900 text-white">
			{image && (
				<Image
					src={image.src}
					alt=""
					fill
					priority={priority}
					sizes="100vw"
					className="-z-10 object-cover opacity-50"
				/>
			)}
			<div className="mx-auto max-w-5xl px-4 py-24 sm:py-32">
				<h1 className="max-w-2xl text-4xl font-bold sm:text-5xl">{block.heading}</h1>
				{block.text && <p className="mt-4 max-w-2xl text-lg">{block.text}</p>}
				<div className="mt-8">
					<ButtonLink label={block.button?.label} href={block.button?.href} variant="light" />
				</div>
			</div>
		</section>
	);
}

function ImageText({ block }: { block: ImageTextBlock }) {
	const image = photo(block.image);
	return (
		<section className="mx-auto grid max-w-5xl items-center gap-8 px-4 py-12 md:grid-cols-2">
			{image && (
				<Image
					src={image.src}
					alt={image.alt}
					width={image.width}
					height={image.height}
					sizes="(min-width: 768px) 50vw, 100vw"
					className={`h-auto w-full rounded-lg ${block.imageSide === "right" ? "md:order-2" : ""}`}
				/>
			)}
			<RichText data={block.content} className="prose" />
		</section>
	);
}

function CallToAction({ block }: { block: CallToActionBlock }) {
	return (
		<section className="bg-neutral-100">
			<div className="mx-auto max-w-3xl px-4 py-16 text-center">
				<h2 className="text-3xl font-bold">{block.heading}</h2>
				{block.text && <p className="mt-4 text-lg">{block.text}</p>}
				<div className="mt-8">
					<ButtonLink label={block.button.label} href={block.button.href} />
				</div>
			</div>
		</section>
	);
}
