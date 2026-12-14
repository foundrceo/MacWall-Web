/**
 * Personal Discord member codes: 10% off, one use, valid 24 hours, one per
 * Discord account (a new one only 30 days after the last). Each is a Stripe
 * promotion code on the `DISCORD10` coupon, so Stripe enforces the
 * expiry and the single use; checkout accepts them like any promotion code
 * and auto-applies them from a `?promo=` link (conversion-promos.ts).
 */

/** Codes are this prefix plus 8 unambiguous letters/digits, e.g. MWD7KQ2NP4X. */
export const MEMBER_CODE_PREFIX = "MWD"
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
const CODE_LENGTH = 8

export const MEMBER_CODE_PERCENT_OFF = 10
/**
 * The Stripe coupon "Discord member 10% off" (id DISCORD10), the same one the
 * old shared DISCORD10 promotion code used, so every Discord sale is counted
 * on one coupon. Retiring the shared code means turning off that promotion
 * code, never deleting this coupon.
 */
export const MEMBER_CODE_COUPON_ID = "DISCORD10"
export const MEMBER_CODE_VALID_MS = 24 * 60 * 60 * 1000
/** After a code, the next one for the same account comes this much later. */
export const MEMBER_CODE_REISSUE_MS = 30 * 24 * 60 * 60 * 1000

/** True for a personal Discord code, e.g. MWD7KQ2NP4X. */
export function isDiscordMemberCode(raw: string | null | undefined): boolean {
  const code = (raw ?? "").trim().toUpperCase()
  return new RegExp(
    `^${MEMBER_CODE_PREFIX}[${CODE_ALPHABET}]{${CODE_LENGTH}}$`
  ).test(code)
}

/**
 * A member's code for one 30-day window: the same for every request in that
 * window (an HMAC of their Discord id and the window), so two requests that
 * race still name the same code and Stripe refuses to create it twice.
 */
export async function memberCodeFor(
  discordUserId: string,
  now: number,
  secret: string
): Promise<string> {
  const window = Math.floor(now / MEMBER_CODE_REISSUE_MS)
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  )
  const digest = new Uint8Array(
    await crypto.subtle.sign(
      "HMAC",
      key,
      new TextEncoder().encode(`macwall-discord-member:${discordUserId}:${window}`)
    )
  )
  // 256 is a multiple of the 32-letter alphabet, so `% 32` is unbiased.
  let code = MEMBER_CODE_PREFIX
  for (const byte of digest.subarray(0, CODE_LENGTH)) {
    code += CODE_ALPHABET[byte % CODE_ALPHABET.length]
  }
  return code
}

/** Re-sending the same DM sooner than this just answers privately. */
export const MEMBER_CODE_DM_COOLDOWN_MS = 10 * 60 * 1000

/** What KV keeps per Discord account. */
export type MemberCodeRecord = {
  code: string
  promotionCodeId: string
  issuedAt: number
  expiresAt: number
  /** When the code was last DMed (unset if the DM never went through). */
  dmAt?: number
}

export function memberCodeKey(discordUserId: string): string {
  return `macwall:discord:member-code:${discordUserId}`
}

/**
 * Kept just past the 30-day wait (the only thing it is needed for), then
 * KV deletes it.
 */
export const MEMBER_CODE_RECORD_TTL_SECONDS = 31 * 24 * 60 * 60

export function parseMemberCodeRecord(
  raw: string | null
): MemberCodeRecord | null {
  if (!raw) return null
  try {
    const value = JSON.parse(raw) as Partial<MemberCodeRecord>
    if (
      typeof value.code !== "string" ||
      typeof value.promotionCodeId !== "string" ||
      typeof value.issuedAt !== "number" ||
      typeof value.expiresAt !== "number"
    ) {
      return null
    }
    return {
      code: value.code,
      promotionCodeId: value.promotionCodeId,
      issuedAt: value.issuedAt,
      expiresAt: value.expiresAt,
      ...(typeof value.dmAt === "number" ? { dmAt: value.dmAt } : {}),
    }
  } catch {
    return null
  }
}

export type MemberCodeDecision =
  | { action: "issue" }
  | { action: "reuse"; record: MemberCodeRecord }
  | { action: "wait"; record: MemberCodeRecord; retryAt: number }

/**
 * A live code is handed out again (same code); an expired one is replaced
 * only 30 days after it was issued.
 */
export function decideMemberCode(
  record: MemberCodeRecord | null,
  now: number
): MemberCodeDecision {
  if (!record) return { action: "issue" }
  if (now < record.expiresAt) return { action: "reuse", record }
  const retryAt = record.issuedAt + MEMBER_CODE_REISSUE_MS
  if (now >= retryAt) return { action: "issue" }
  return { action: "wait", record, retryAt }
}
