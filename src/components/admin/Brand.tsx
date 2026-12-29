/* eslint-disable @next/next/no-img-element -- the admin panel has no next/image setup; this is a small local file. */
import { editorName } from "@/lib/site";

/** Login page logo: the PB mark and "<site name> website editor". */
export function Logo() {
	return (
		<div className="pb-logo">
			<img src="/cms/pb-mark-192.png" alt="" width={64} height={64} className="pb-logo__mark" />
			<div className="pb-logo__text">
				<span className="pb-logo__title">{editorName}</span>
			</div>
		</div>
	);
}

/** Menu icon: the PB mark. */
export function Icon() {
	return <img src="/cms/pb-mark-192.png" alt={editorName} width={28} height={28} className="pb-icon" />;
}

/** Below the login form: the only mention of Payload. Payload is MIT licensed. */
export function PoweredBy() {
	return (
		<p className="pb-powered-by">
			Powered by{" "}
			<a href="https://payloadcms.com" target="_blank" rel="noopener noreferrer">
				Payload
			</a>
		</p>
	);
}
