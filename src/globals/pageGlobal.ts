import type { Field, GlobalConfig } from "payload";
import { globalAccess, hiddenFromReaders } from "@/access";
import { contentBlocks } from "@/blocks";
import { seoFields } from "@/fields/seo";
import { revalidateGlobal } from "@/hooks/revalidate";
import { previewAutosave } from "@/lib/cms/preview";
import { cacheTags } from "@/lib/cms/tags";
import { pages, type PageSlug } from "@/lib/pages";

const pageSections: Field = {
	name: "layout",
	type: "blocks",
	label: "Page sections",
	blocks: contentBlocks,
	admin: { description: "The sections of the page, from top to bottom. Drag a section to move it." },
};

/**
 * One fixed page of the site, as a Payload global: the page fields on the "Content" tab and the search
 * settings on the "SEO" tab. Drafts save themselves, and Live Preview shows them (src/lib/cms/preview.ts).
 *
 * `fields`: the text and photos that staff can change. The page file designs the sections in code.
 * `blocks`: adds the "Page sections" list (src/blocks). Only when the client asks to add, remove or
 * reorder sections. See README.md, "Page design".
 */
export function pageGlobal(
	slug: PageSlug,
	{ fields = [], blocks = false }: { fields?: Field[]; blocks?: boolean } = {},
): GlobalConfig {
	const page = pages.find((p) => p.slug === slug);
	if (!page) throw new Error(`Add "${slug}" to src/lib/pages.ts first.`);
	return {
		slug,
		label: `${page.label} page`,
		admin: { group: "Pages", hidden: hiddenFromReaders, description: `The page at ${page.path}.` },
		access: globalAccess,
		hooks: revalidateGlobal(cacheTags.page(slug)),
		versions: { drafts: { autosave: previewAutosave }, max: 20 },
		fields: [
			{
				type: "tabs",
				tabs: [
					{
						label: "Content",
						fields: [
							...fields,
							...(blocks ? [pageSections] : []),
						],
					},
					{ label: "SEO", fields: seoFields },
				],
			},
		],
	};
}
