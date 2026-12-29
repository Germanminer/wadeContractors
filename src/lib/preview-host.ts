/**
 * True for an address that only you and the client use before the launch. Search engines must not show it.
 * The address of the client, for example www.example.co.nz, gives false, so the launch needs no other change.
 */
export const isPreviewHost = (host: string): boolean => /(^|\.)(workers\.dev|pascalburri\.co\.nz)$/i.test(host.replace(/\.$/, ""));

/**
 * After the launch, PAYLOAD_SERVER_URL is the address of the client. Each other address then leads to it, for example the
 * preview address, and http leads to https. Gives null before the launch and on your computer. The status is 307, so that
 * a browser does not keep it when you undo a launch.
 */
export function liveRedirect(url: URL, serverURL: string | undefined): string | null {
	if (!serverURL || !URL.canParse(serverURL)) return null;
	const main = new URL(serverURL);
	if (main.protocol !== "https:" || isPreviewHost(main.hostname)) return null;
	// The certificate of the address needs these files on http.
	if (url.origin === main.origin || url.pathname.startsWith("/.well-known/")) return null;
	return `${main.origin}${url.pathname}${url.search}`;
}
