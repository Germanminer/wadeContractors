import { APIError, type CollectionBeforeOperationHook, type CollectionConfig } from "payload";
import { adminOnly, editors, hiddenFromReaders } from "@/access";
import { revalidateCollection } from "@/hooks/revalidate";
import { cacheTags } from "@/lib/cms/tags";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

/**
 * Clear messages before Payload's own file checks run. Payload's messages do not say how to fix the
 * problem. The file picker already offers only JPEG, PNG and WebP; this also covers drag and drop.
 */
const checkFile: CollectionBeforeOperationHook = ({ args, operation, req }) => {
	if (operation !== "create" && operation !== "update") return args;
	const file = req.file;
	if (!file) return args;
	const type = (file.mimetype || "").toLowerCase();
	const name = (file.name || "").toLowerCase();
	if (type.includes("heic") || type.includes("heif") || /\.(heic|heif)$/.test(name)) {
		throw new APIError("This is a HEIC photo from a phone. Save the photo as a JPEG first, then upload it again.", 400, null, true);
	}
	if (!ALLOWED.includes(type)) {
		throw new APIError("Choose a JPEG, PNG or WebP photo. Other file types (for example SVG or PDF) are not allowed.", 400, null, true);
	}
	if (file.size > MAX_BYTES) {
		throw new APIError("Choose a file smaller than 10 MB.", 400, null, true);
	}
	return args;
};

/** Photos. Files are stored in the private R2 bucket and served through the Worker at /api/media/file/... */
export const Media: CollectionConfig = {
	slug: "media",
	labels: { singular: "Photo", plural: "Photos" },
	admin: {
		group: "Media",
		hidden: hiddenFromReaders,
		useAsTitle: "alt",
		description: "Photos for the pages. JPEG, PNG or WebP, smaller than 10 MB.",
		defaultColumns: ["filename", "alt", "updatedAt"],
	},
	access: {
		// Photos are public: published pages show them.
		read: () => true,
		create: editors,
		update: editors,
		// Deleting a photo can break pages that use it, so only an admin may.
		delete: adminOnly,
	},
	hooks: {
		...revalidateCollection(cacheTags.media),
		beforeOperation: [checkFile],
	},
	fields: [
		{
			name: "alt",
			type: "text",
			label: "Describe this photo",
			required: true,
			admin: {
				description: "One short sentence for people who cannot see the photo, for example: Our team outside the shop.",
			},
		},
	],
	upload: {
		mimeTypes: ALLOWED,
		// sharp does not run on Workers, so no cropping, focal point or image sizes.
		crop: false,
		focalPoint: false,
	},
};
