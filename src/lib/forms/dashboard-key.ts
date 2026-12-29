/**
 * Checks a request from the developer's dashboard. The dashboard signs a short text (a JWT with Ed25519) for this one
 * website. The website holds only the public key, so nobody can use a stolen copy to make a request.
 */
export type DashboardRequest = { act: "status" } | { act: "list"; count: number } | { act: "send"; id: string; sends: number } | { act: "test" } | { act: "sign-in" } | { act: "editing"; on: boolean };

const MAX_SECONDS = 120;

const fromBase64Url = (text: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const readJson = (part: string): Record<string, unknown> => JSON.parse(new TextDecoder().decode(fromBase64Url(part)));

/** The signed request, or null when it is not for this website, too old or not signed by the dashboard. */
export async function readDashboardRequest(authorization: string | null, host: string, publicKey: string, now = Date.now() / 1000): Promise<DashboardRequest | null> {
	try {
		const [header, payload, signature, extra] = (authorization ?? "").replace(/^Bearer /, "").split(".");
		if (!signature || extra !== undefined || readJson(header).alg !== "EdDSA") return null;
		const key = await crypto.subtle.importKey("raw", fromBase64Url(publicKey), "Ed25519", false, ["verify"]);
		if (!(await crypto.subtle.verify("Ed25519", key, fromBase64Url(signature), new TextEncoder().encode(`${header}.${payload}`)))) return null;
		const claims = readJson(payload);
		if (claims.aud !== host || typeof claims.exp !== "number" || claims.exp <= now || claims.exp > now + MAX_SECONDS) return null;
		if (claims.act === "status" || claims.act === "test" || claims.act === "sign-in") return { act: claims.act };
		if (claims.act === "editing" && typeof claims.on === "boolean") return { act: "editing", on: claims.on };
		if (claims.act === "list" && typeof claims.count === "number") return { act: "list", count: claims.count };
		if (claims.act === "send" && typeof claims.id === "string" && typeof claims.sends === "number") return { act: "send", id: claims.id, sends: claims.sends };
		return null;
	} catch {
		return null;
	}
}
