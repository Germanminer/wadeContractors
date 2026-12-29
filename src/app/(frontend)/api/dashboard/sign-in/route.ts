import config from "@payload-config";
import { createLocalReq, getFieldsToSign, getPayload, jwtSign, type TypedUser } from "payload";
import { addSessionToUser, generatePayloadCookie } from "payload/shared";
import { formEnv } from "@/lib/forms/env";
import { spendSignInCode } from "@/lib/forms/sign-in";

const HEADERS = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex" };
const page = (text: string, head = "") => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Sign in</title>${head}</head><body><p>${text}</p></body></html>`;

/**
 * GET /api/dashboard/sign-in?code=...: opens /admin for the developer. The code comes from POST /api/dashboard and works
 * once (src/lib/forms/sign-in.ts). The session is the same as after a login with a password.
 */
export async function GET(request: Request): Promise<Response> {
	const { deps, publicKey } = await formEnv();
	const code = new URL(request.url).searchParams.get("code");
	const id = publicKey && code ? await spendSignInCode(deps.db, code) : null;
	if (id === null) return new Response(page("This link does not work now. Go back to the dashboard and select Sign in to CMS again."), { status: 403, headers: HEADERS });

	const payload = await getPayload({ config });
	const collectionConfig = payload.collections.users.config;
	const req = await createLocalReq({}, payload);
	const user = (await payload.db.findOne({ collection: "users", where: { id: { equals: id } }, req })) as (TypedUser & { email: string }) | null;
	if (!user) return new Response(page("This user does not exist now."), { status: 403, headers: HEADERS });
	// The same steps as the login of Payload (payload/dist/auth/operations/login.js), without the password.
	const { sid } = await addSessionToUser({ collectionConfig, payload, req, user });
	const { token } = await jwtSign({
		fieldsToSign: getFieldsToSign({ collectionConfig, email: user.email, sid, user }),
		secret: payload.secret,
		tokenExpiration: collectionConfig.auth.tokenExpiration,
	});
	const cookie = generatePayloadCookie({ collectionAuthConfig: collectionConfig.auth, cookiePrefix: payload.config.cookiePrefix, token }) as string;
	// A page and not a redirect: the browser then opens /admin as a request from this website.
	return new Response(page('Opening the website editor. <a href="/admin">Open it now</a>', '<meta http-equiv="refresh" content="0;url=/admin">'), {
		headers: { ...HEADERS, "Set-Cookie": request.url.startsWith("https:") && !/;\s*Secure/i.test(cookie) ? `${cookie}; Secure` : cookie },
	});
}
