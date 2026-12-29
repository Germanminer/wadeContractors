import { revalidateTag } from "next/cache";
import type {
	CollectionAfterChangeHook,
	CollectionAfterDeleteHook,
	GlobalAfterChangeHook,
	PayloadRequest,
} from "payload";
import type { CacheTag } from "@/lib/cms/tags";

/**
 * Expire the site cache when content changes, so the change is live on the next page visit.
 * `{ expire: 0 }` expires the data at once: the next visitor gets the new content, not the old copy.
 *
 * - Drafts (autosave and "Save draft") change nothing on the site, so they expire nothing.
 * - A publish, an unpublish, a move to the trash, a restore and a delete expire the tags.
 * - scripts (such as scripts/create-admin.ts) set `context.skipRevalidate`: it runs outside Next.js, where there
 *   is no cache to expire.
 */

/** Payload passes this in `context` to skip the cache work (imports and scripts). */
export const SKIP_REVALIDATE = "skipRevalidate";

function expire(tags: readonly CacheTag[], req: PayloadRequest) {
	if (req.context?.[SKIP_REVALIDATE]) return;
	for (const tag of tags) {
		try {
			revalidateTag(tag, { expire: 0 });
		} catch (error) {
			// Outside a Next.js request (for example the `payload` CLI) there is no cache to expire.
			req.payload.logger.warn({ msg: `Could not expire the cache tag "${tag}"`, err: error });
		}
	}
}

type Versioned = { _status?: "draft" | "published" | null; deletedAt?: string | null };

/**
 * True when the change can show on the site: the document is published now, or it was published
 * before (an unpublish). A draft save (`?draft=true`, also autosave) keeps the published version
 * live, so it does not count.
 */
function changesSite(doc: Versioned | undefined, previousDoc: Versioned | undefined, req: PayloadRequest) {
	if (doc?._status === "published") return true;
	const draftSave = String(req.query?.draft) === "true";
	return previousDoc?._status === "published" && !draftSave;
}

export function revalidateCollection(...tags: CacheTag[]) {
	const afterChange: CollectionAfterChangeHook = ({ doc, previousDoc, req }) => {
		// Collections without drafts (Media) always count as published.
		const hasDrafts = doc && "_status" in doc;
		if (!hasDrafts || changesSite(doc, previousDoc, req)) expire(tags, req);
		return doc;
	};
	const afterDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
		expire(tags, req);
		return doc;
	};
	return { afterChange: [afterChange], afterDelete: [afterDelete] };
}

export function revalidateGlobal(...tags: CacheTag[]) {
	const afterChange: GlobalAfterChangeHook = ({ doc, previousDoc, req }) => {
		if (changesSite(doc, previousDoc, req)) expire(tags, req);
		return doc;
	};
	return { afterChange: [afterChange] };
}
