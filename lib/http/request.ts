export class HttpRequestError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message)
    this.name = "HttpRequestError"
  }
}

export async function readJsonRequestBody<T>(
  request: Request,
  options: { maxBytes: number }
): Promise<T> {
  const contentLength = request.headers.get("content-length")
  if (contentLength) {
    const bytes = Number(contentLength)
    if (Number.isFinite(bytes) && bytes > options.maxBytes) {
      throw new HttpRequestError("Request body too large.", 413)
    }
  }

  let raw = ""
  if (request.body) {
    // Counts bytes as they arrive: a chunked body has no Content-Length.
    const reader = request.body.getReader()
    const decoder = new TextDecoder()
    let bytes = 0
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > options.maxBytes) {
        await reader.cancel()
        throw new HttpRequestError("Request body too large.", 413)
      }
      raw += decoder.decode(value, { stream: true })
    }
    raw += decoder.decode()
  }
  if (!raw.trim()) return {} as T

  try {
    return JSON.parse(raw) as T
  } catch {
    throw new HttpRequestError("Invalid JSON.", 400)
  }
}
