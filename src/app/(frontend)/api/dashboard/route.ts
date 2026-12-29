import { readEditing, setEditing } from "@/lib/forms/cms-access";
import { readDashboardRequest } from "@/lib/forms/dashboard-key";
import { formEnv } from "@/lib/forms/env";
import { makeSignInCode } from "@/lib/forms/sign-in";
import { listMessages, readStates, sendSaved, sendTest } from "@/lib/forms/messages";

/**
 * POST /api/dashboard: the developer's dashboard reads the state of the contact form here, and sends a failed message
 * again. It also asks for a sign-in code for /admin (./sign-in/route.ts), and turns the CMS for the client on or off. Each request is signed (src/lib/forms/dashboard-key.ts). Without DASHBOARD_PUBLIC_KEY this address does not exist.
 */
export async function POST(request: Request): Promise<Response> {
	const answer = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
	const { deps, publicKey, serverURL } = await formEnv();
	if (!publicKey) return answer({ error: "Not found" }, 404);
	const host = request.headers.get("host") ?? new URL(request.url).host;
	const ask = await readDashboardRequest(request.headers.get("authorization"), host, publicKey);
	if (!ask) return answer({ error: "The request is not signed for this website." }, 401);
	try {
		if (ask.act === "status") return answer({ messages: await readStates(deps), cms: true, editing: await readEditing(deps.db) });
		if (ask.act === "editing") {
			await setEditing(deps.db, ask.on);
			return answer({ editing: await readEditing(deps.db) });
		}
		if (ask.act === "list") return answer({ messages: await listMessages(deps, ask.count) });
		if (ask.act === "sign-in") {
			// Payload accepts a login only at this address.
			if (new URL(serverURL).host !== host) return answer({ error: `The CMS of this website works only at ${new URL(serverURL).host}.` }, 409);
			const code = await makeSignInCode(deps.db);
			return code ? answer({ code }) : answer({ error: "This website has no admin user." }, 409);
		}
		const message = ask.act === "test" ? await sendTest(deps) : await sendSaved(deps, ask.id, ask.sends);
		return message ? answer({ message }) : answer({ error: "This message does not exist." }, 410);
	} catch (error) {
		console.error("Dashboard request failed.", String(error));
		return answer({ error: "The website could not read its database." }, 500);
	}
}
