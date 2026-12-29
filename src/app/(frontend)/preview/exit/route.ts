import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { safePath } from "@/lib/cms/preview";

/** GET /preview/exit?path=/about : turns off draft mode and opens the published page. */
export async function GET(request: Request): Promise<Response> {
	(await draftMode()).disable();
	redirect(safePath(new URL(request.url).searchParams.get("path")));
}
