"use client";

import { RefreshRouteOnSave } from "@payloadcms/live-preview-react";
import { usePathname, useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";

const noSubscribe = () => () => {};

/**
 * Shown only in a preview (draft mode, editors only). It says that the page shows drafts, and reloads
 * the page data each time a draft saves in the admin panel.
 * Inside the admin panel's preview there is no link out: the panel always shows the draft.
 * In a separate tab (the preview's "open in new window" button) an "Exit preview" link shows, because
 * draft mode stays on in that browser until the editor exits it.
 */
export function PreviewBar() {
	const router = useRouter();
	const pathname = usePathname();
	// On the server: true, so the link never flashes inside the admin panel.
	const inAdminPanel = useSyncExternalStore(noSubscribe, () => window.self !== window.top, () => true);
	return (
		<div className="preview-bar" role="status">
			<RefreshRouteOnSave refresh={() => router.refresh()} serverURL={typeof window === "undefined" ? "" : window.location.origin} />
			<span>This is a preview. Changes are not visible on the website until you publish them.</span>
			{!inAdminPanel && <a href={`/preview/exit?path=${encodeURIComponent(pathname)}`}>Exit preview</a>}
		</div>
	);
}
