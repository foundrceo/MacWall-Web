/**
 * Ad pixels (Meta, TikTok, X, Google, Affonso) send the full page URL, query
 * string included, to the ad network. These pages and query parameters can
 * carry a license key, a buyer's email, an unsubscribe token or an auth code,
 * so the pixels must not load or fire there.
 *
 * `/activate?session_id=cs_…` (the Stripe success page) stays allowed: it fires
 * the browser Purchase, and the session id is already the Purchase event id.
 */
const PRIVATE_AD_PIXEL_PATHS =
  /^\/(admin|thank-you|unsubscribe|auth|open|support|checkout\/continue)(\/|$)/

const PRIVATE_AD_PIXEL_PARAMS = [
  "key",
  "license",
  "license_key",
  "email",
  "t",
  "token",
  "code",
]

export function isPrivateAdPixelUrl(pathname: string, search: string): boolean {
  if (PRIVATE_AD_PIXEL_PATHS.test(pathname)) return true
  const params = new URLSearchParams(search)
  if (PRIVATE_AD_PIXEL_PARAMS.some((name) => params.has(name))) return true
  if (/^\/activate(\/|$)/.test(pathname)) return !params.has("session_id")
  return false
}

/**
 * The page address for a server-side ad event. The same rule as the pixels:
 * where the address can hold a license key, email or token, everything after
 * the path is dropped before it goes to an ad network.
 */
export function publicAdEventUrl(pageUrl: string | null): string {
  const fallback = "https://macwall.app/"
  if (!pageUrl) return fallback
  try {
    const url = new URL(pageUrl)
    if (!/^https?:$/.test(url.protocol)) return fallback
    if (isPrivateAdPixelUrl(url.pathname, url.search)) url.search = ""
    url.hash = ""
    return url.href.slice(0, 2048)
  } catch {
    return fallback
  }
}
