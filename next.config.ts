import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	experimental: {
		// Two root layouts (site and admin): src/app/global-not-found.tsx renders the 404 for unknown URLs.
		globalNotFound: true,
	},
	images: {
		// next/image may load only these local paths. /images: the site's own photos in public/.
		// /api/media/file: uploads from Payload, served from the private R2 bucket through the Worker.
		localPatterns: [{ pathname: "/images/**" }, { pathname: "/api/media/file/**" }],
	},
	// Packages with Workers-specific code. See https://opennext.js.org/cloudflare/howtos/workerd
	serverExternalPackages: ["jose", "pg-cloudflare"],
	// From the Payload Cloudflare template: lets webpack resolve Payload's ".js" imports of TypeScript files.
	webpack: (webpackConfig) => {
		webpackConfig.resolve.extensionAlias = {
			".cjs": [".cts", ".cjs"],
			".js": [".ts", ".tsx", ".js", ".jsx"],
			".mjs": [".mts", ".mjs"],
		};
		return webpackConfig;
	},
};

export default withPayload(nextConfig, { devBundleServerPackages: false });

// Enable calling `getCloudflareContext()` in `next dev`.
// See https://opennext.js.org/cloudflare/bindings#local-access-to-bindings.
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
