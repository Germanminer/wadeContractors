/**
 * Workers static assets answer a Range request with the full file (status 200). Safari on an iPhone or a Mac plays a
 * video only when the server answers with the part that it asked for (status 206). worker.ts uses this for /videos/.
 */

type Range = { start: number; end: number };

/** One range of a file, `null` when there is no usable range (send the full file), or "outside" the file. */
export function readRange(header: string | null, size: number): Range | null | "outside" {
	const match = header?.trim().match(/^bytes=(\d*)-(\d*)$/);
	if (!match || (!match[1] && !match[2])) return null;
	const [first, last] = [match[1], match[2]];
	if (!first) return Number(last) === 0 || size === 0 ? "outside" : { start: Math.max(size - Number(last), 0), end: size - 1 };
	const start = Number(first);
	if (last && Number(last) < start) return null;
	if (start >= size) return "outside";
	return { start, end: last ? Math.min(Number(last), size - 1) : size - 1 };
}

/** Only the bytes from `start` to `end` of a stream. It stops the read after the last byte. */
function part(body: ReadableStream<Uint8Array>, { start, end }: Range): ReadableStream<Uint8Array> {
	const reader = body.getReader();
	let at = 0;
	return new ReadableStream<Uint8Array>({
		async pull(controller) {
			for (;;) {
				const { done, value } = await reader.read();
				if (done) return controller.close();
				const from = Math.max(start - at, 0);
				const to = Math.min(end + 1 - at, value.length);
				at += value.length;
				if (from < to) controller.enqueue(value.subarray(from, to));
				if (at > end) {
					controller.close();
					await reader.cancel();
					return;
				}
				if (from < to) return;
			}
		},
		cancel: (reason) => reader.cancel(reason),
	});
}

/**
 * Changes the full answer of a static asset into the answer for the Range header of the request. `size` comes from
 * video-sizes.json, because the asset binding gives no Content-Length. Without it, the full file goes out.
 */
export function rangeResponse(request: Request, full: Response, size: number | undefined): Response {
	if (full.status !== 200 || size === undefined) return full;
	const headers = new Headers(full.headers);
	headers.set("Accept-Ranges", "bytes");
	// If-Range: the browser has a part of an older file. Send the full file when the file changed.
	const ifRange = request.headers.get("If-Range");
	const range = request.method === "GET" && full.body && (!ifRange || ifRange === full.headers.get("ETag")) ? readRange(request.headers.get("Range"), size) : null;
	if (!range) return new Response(full.body, { status: 200, headers });
	if (range === "outside") {
		void full.body?.cancel();
		headers.set("Content-Range", `bytes */${size}`);
		headers.delete("Content-Length");
		return new Response(null, { status: 416, headers });
	}
	headers.set("Content-Range", `bytes ${range.start}-${range.end}/${size}`);
	headers.set("Content-Length", String(range.end - range.start + 1));
	return new Response(part(full.body!, range), { status: 206, headers });
}
