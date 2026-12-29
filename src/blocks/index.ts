import type { Block } from "payload";
import { linkFields } from "@/fields/link";

/**
 * The content blocks that every page can use. src/components/blocks/RenderBlocks.tsx shows them.
 * To add a block: add its config here, add a component, add it to RenderBlocks, then run
 * `pnpm generate:types` and `pnpm payload migrate:create <name>`.
 */

export const HeroBlock: Block = {
	slug: "hero",
	labels: { singular: "Hero", plural: "Heroes" },
	interfaceName: "HeroBlock",
	fields: [
		{ name: "heading", type: "text", label: "Heading", required: true },
		{ name: "text", type: "textarea", label: "Text", admin: { description: "One or two short sentences under the heading." } },
		{ name: "image", type: "upload", relationTo: "media", label: "Background photo" },
		{
			name: "button",
			type: "group",
			label: "Button (optional)",
			fields: linkFields({ required: false }),
		},
	],
};

export const RichTextBlock: Block = {
	slug: "richText",
	labels: { singular: "Text", plural: "Text" },
	interfaceName: "RichTextBlock",
	fields: [{ name: "content", type: "richText", label: "Text", required: true }],
};

export const ImageTextBlock: Block = {
	slug: "imageText",
	labels: { singular: "Photo and text", plural: "Photo and text" },
	interfaceName: "ImageTextBlock",
	fields: [
		{ name: "image", type: "upload", relationTo: "media", label: "Photo", required: true },
		{ name: "content", type: "richText", label: "Text", required: true },
		{
			name: "imageSide",
			type: "radio",
			label: "Photo side on a computer",
			defaultValue: "left",
			options: [
				{ label: "Left", value: "left" },
				{ label: "Right", value: "right" },
			],
			admin: { layout: "horizontal", description: "On a phone the photo is always above the text." },
		},
	],
};

export const CallToActionBlock: Block = {
	slug: "callToAction",
	labels: { singular: "Call to action", plural: "Calls to action" },
	interfaceName: "CallToActionBlock",
	fields: [
		{ name: "heading", type: "text", label: "Heading", required: true },
		{ name: "text", type: "textarea", label: "Text" },
		{ name: "button", type: "group", label: "Button", fields: linkFields({ required: true }) },
	],
};

export const contentBlocks: Block[] = [HeroBlock, RichTextBlock, ImageTextBlock, CallToActionBlock];
