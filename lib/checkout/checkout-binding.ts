import { createHash, randomBytes, timingSafeEqual } from "node:crypto"

/**
 * Ties a Checkout Session to the browser that started it. create-session
 * keeps a random value in an httpOnly cookie and writes its hash into the
 * session metadata; verify-session hands out the license key only when the
 * cookie matches. Anyone else holding the /activate?session_id= URL (history,
 * analytics, a screenshot) learns only that it was paid; the buyer still gets
 * the key by email.
 */
export const CHECKOUT_BINDING_COOKIE = "mw_checkout_binding"
/** Long enough for a delayed payment to settle and the buyer to come back. */
export const CHECKOUT_BINDING_MAX_AGE_SEC = 60 * 60 * 24 * 7

export function normalizeCheckoutBinding(
  value: string | null | undefined
): string | null {
  const trimmed = value?.trim() ?? ""
  return /^[A-Za-z0-9_-]{32,64}$/.test(trimmed) ? trimmed : null
}

export function newCheckoutBinding(): string {
  return randomBytes(24).toString("base64url")
}

/** What goes in Stripe metadata: never the cookie value itself. */
export function checkoutBindingHash(binding: string): string {
  return createHash("sha256")
    .update(`macwall-checkout:${binding}`)
    .digest("hex")
    .slice(0, 40)
}

export function checkoutBindingMatches(
  metadataHash: string | null | undefined,
  cookieValue: string | null | undefined
): boolean {
  const binding = normalizeCheckoutBinding(cookieValue)
  const expected = metadataHash?.trim() ?? ""
  if (!binding || !/^[0-9a-f]{40}$/.test(expected)) return false
  return timingSafeEqual(
    Buffer.from(checkoutBindingHash(binding)),
    Buffer.from(expected)
  )
}
