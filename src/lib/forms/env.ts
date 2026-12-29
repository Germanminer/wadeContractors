import { getCloudflareContext } from "@opennextjs/cloudflare";
import { siteName } from "@/lib/site";
import type { FormDeps } from "./messages";

type FormEnv = { RESEND_API_KEY?: string; EMAIL_FROM_ADDRESS?: string; DASHBOARD_PUBLIC_KEY?: string; PAYLOAD_SERVER_URL?: string };

/** The database and the settings that the contact form needs. */
export async function formEnv(): Promise<{ deps: FormDeps; publicKey: string | undefined; serverURL: string; env: CloudflareEnv }> {
	const { env } = await getCloudflareContext({ async: true });
	const settings = env as unknown as FormEnv;
	return {
		env,
		serverURL: settings.PAYLOAD_SERVER_URL || "http://localhost:3000",
		publicKey: settings.DASHBOARD_PUBLIC_KEY || undefined,
		deps: { db: env.D1, siteName, resendKey: settings.RESEND_API_KEY || undefined, from: settings.EMAIL_FROM_ADDRESS || undefined },
	};
}
