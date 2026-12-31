// First-party CrispStats proxy: forwards /ne57in/* to in.crispstats.com/p/*,
// so ad blockers don't hide visitors. The script (d.js), events (e), the
// visitor id (id) and the setup check (check) all go through here.
// Sends only the headers below: never visitors' cookies or authorization.
// @see https://crispstats.com/llms-install.txt (section 3, Next.js on Cloudflare)

export const dynamic = "force-dynamic"

const UPSTREAM = "https://in.crispstats.com/p/"
const FORWARD = ["content-type", "user-agent", "accept-language", "origin", "if-none-match"]
const RETURN = ["content-type", "cache-control", "etag", "access-control-allow-origin"]

async function forward(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  // Plain segments only: nothing that could climb out of the collector's path.
  if (path.some((s) => s === "." || s === ".." || /[/\\]/.test(s))) return new Response(null, { status: 404 })
  const headers = new Headers()
  for (const name of FORWARD) {
    const value = request.headers.get(name)
    if (value) headers.set(name, value)
  }
  // The page, without its query: that can hold an email or an unsubscribe token.
  const referer = request.headers.get("referer")
  if (referer && URL.canParse(referer)) {
    const { origin, pathname } = new URL(referer)
    headers.set("referer", origin + pathname)
  }

  // The visitor's address: Cloudflare, then most hosts, then the first hop.
  const visitor =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
  if (visitor) headers.set("x-forwarded-for", visitor)

  // Where the visitor is, when the host says so (Vercel, Cloudflare).
  const country = request.headers.get("x-vercel-ip-country") ?? request.headers.get("cf-ipcountry")
  const region = request.headers.get("x-vercel-ip-country-region") ?? request.headers.get("cf-region-code")
  const city = request.headers.get("x-vercel-ip-city") ?? request.headers.get("cf-ipcity")
  if (country && /^[A-Z]{2}$/.test(country) && country !== "XX") headers.set("x-crispstats-country", country)
  if (region) headers.set("x-crispstats-region", region)
  // City names travel percent-encoded, as Vercel sends them. A malformed one is left out.
  if (city) {
    try {
      headers.set("x-crispstats-city", encodeURIComponent(decodeURIComponent(city)))
    } catch {
      // Send the hit without a city rather than fail it.
    }
  }

  const secret = process.env.CRISPSTATS_PROXY_SECRET
  if (secret) headers.set("x-crispstats-proxy-secret", secret)

  const upstream = await fetch(UPSTREAM + path.join("/") + new URL(request.url).search, {
    method: request.method,
    headers,
    body: request.method === "POST" ? await request.arrayBuffer() : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null)
  if (!upstream) return new Response(null, { status: 504 })
  const out = new Headers()
  for (const name of RETURN) {
    const value = upstream.headers.get(name)
    if (value) out.set(name, value)
  }
  return new Response(upstream.body, { status: upstream.status, headers: out })
}

export { forward as GET, forward as POST }
