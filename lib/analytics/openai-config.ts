/**
 * First-party cookies the ChatGPT Ads pixel writes (only after ad consent):
 * `__oppref` holds the ad click id from the landing URL for 30 days,
 * `__obref` a random browser id. Checkout copies both into Stripe metadata so
 * the webhook's Conversions API purchase can be tied to the ad click.
 */
export const OPENAI_CLICK_ID_COOKIE = "__oppref"
export const OPENAI_BROWSER_ID_COOKIE = "__obref"

/**
 * ChatGPT Ads (ads.openai.com) pixel ids are public, letters and digits
 * (e.g. `Qbo3GbzWtdQEKGYgLcwMuj`). Reject anything else before it goes into
 * an inline script.
 */
function isSafeOpenAiPixelId(value: string): boolean {
  return /^[A-Za-z0-9]{10,40}$/.test(value)
}

/** Resolve from env only, never bake ids into the open-source tree. */
export function resolveOpenAiPixelId(): string | undefined {
  const raw = process.env.NEXT_PUBLIC_OPENAI_PIXEL_ID?.trim()
  if (raw && isSafeOpenAiPixelId(raw)) return raw
  return undefined
}
