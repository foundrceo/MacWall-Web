type Assets = { fetch(request: Request): Promise<Response> }

/** Size of every video in `public/`, written in by the build (vite.config.ts). */
declare const __VIDEO_SIZES__: Record<string, number> | undefined

function builtSize(pathname: string): number | undefined {
  return typeof __VIDEO_SIZES__ === "undefined"
    ? undefined
    : __VIDEO_SIZES__[pathname]
}

/** Bytes `start` to `end` of a stream, passed on as they arrive. */
function cut(
  body: ReadableStream<Uint8Array>,
  start: number,
  end: number
): ReadableStream<Uint8Array> {
  let at = 0
  const part = body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        const from = Math.max(start - at, 0)
        const to = Math.min(end + 1 - at, chunk.byteLength)
        if (from < to) controller.enqueue(chunk.subarray(from, to))
        at += chunk.byteLength
        if (at > end) controller.terminate()
      },
    })
  )
  // Workers drop a Content-Length header unless the stream itself has a length.
  const Fixed = (
    globalThis as {
      FixedLengthStream?: new (
        length: number
      ) => TransformStream<Uint8Array, Uint8Array>
    }
  ).FixedLengthStream
  return Fixed ? part.pipeThrough(new Fixed(end - start + 1)) : part
}

/** Videos in `public/` (at most 5 MB each; larger ones live on the R2 CDN). */
export function isVideoFile(pathname: string): boolean {
  return /^\/(?:media|previews)\/.+\.mp4$/.test(pathname)
}

/**
 * Static assets ignore `Range`, and Safari plays no video without it, so the
 * Worker cuts the range itself. It streams, so many slow viewers don't fill the
 * Worker's memory; only a video the build didn't measure is read whole. Null
 * when there is no such file: then vinext answers.
 */
export async function videoResponse(
  request: Request,
  assets: Assets,
  knownSize = builtSize(new URL(request.url).pathname)
): Promise<Response | null> {
  const asset = await assets.fetch(new Request(request.url))
  if (asset.status !== 200) {
    await asset.body?.cancel()
    return null
  }
  const headers = new Headers({
    "Content-Type": "video/mp4",
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    "X-Content-Type-Options": "nosniff",
  })
  const etag = asset.headers.get("etag")
  if (etag) headers.set("ETag", etag)
  const bare = (tag: string) => tag.trim().replace(/^W\//, "")
  const known = request.headers.get("if-none-match")?.split(",") ?? []
  if (etag && known.some((tag) => bare(tag) === bare(etag))) {
    await asset.body?.cancel()
    return new Response(null, { status: 304, headers })
  }

  let body = asset.body
  let size = knownSize
  if (!body || size === undefined) {
    const bytes = await asset.arrayBuffer()
    size = bytes.byteLength
    body = new Response(bytes).body!
  }
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "")
  const ifRange = request.headers.get("if-range")
  // No range, one we don't read (several at once), or a copy from an older
  // file: the whole video.
  if (!range || (!range[1] && !range[2]) || (ifRange && ifRange !== etag)) {
    headers.set("Content-Length", String(size))
    return new Response(cut(body, 0, size - 1), { headers })
  }
  // `bytes=-500` is the last 500 bytes.
  const start = range[1]
    ? Number(range[1])
    : Math.max(size - Number(range[2]), 0)
  const end =
    range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1
  if (start >= size || end < start) {
    await body.cancel()
    headers.set("Content-Range", `bytes */${size}`)
    headers.set("Cache-Control", "no-store")
    return new Response(null, { status: 416, headers })
  }
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`)
  headers.set("Content-Length", String(end - start + 1))
  return new Response(cut(body, start, end), { status: 206, headers })
}
