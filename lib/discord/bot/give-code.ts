import "server-only"

import type Stripe from "stripe"

import {
  MEMBER_CODE_COUPON_ID,
  MEMBER_CODE_DM_COOLDOWN_MS,
  MEMBER_CODE_PERCENT_OFF,
  MEMBER_CODE_RECORD_TTL_SECONDS,
  MEMBER_CODE_VALID_MS,
  decideMemberCode,
  memberCodeFor,
  memberCodeKey,
  parseMemberCodeRecord,
  type MemberCodeRecord,
} from "@/lib/discord/bot/member-code"
import {
  memberCodeDm,
  type MemberCodeOutcome,
} from "@/lib/discord/bot/messages"
import { DiscordApiError, discordApi } from "@/lib/discord/bot/rest"
import type { KvNamespaceLike } from "@/lib/env/worker-bindings"
import { getStripe } from "@/lib/stripe/server"

/** Discord: "Cannot send messages to this user" (DMs closed or no shared server). */
const DMS_CLOSED = 50007

let couponReady = false

/** The 10% coupon every member code points at; created on first use. */
async function ensureCoupon(stripe: Stripe): Promise<void> {
  if (couponReady) return
  try {
    await stripe.coupons.retrieve(MEMBER_CODE_COUPON_ID)
  } catch (error) {
    if ((error as { code?: string }).code !== "resource_missing") throw error
    try {
      await stripe.coupons.create({
        id: MEMBER_CODE_COUPON_ID,
        name: `Discord member ${MEMBER_CODE_PERCENT_OFF}% off`,
        percent_off: MEMBER_CODE_PERCENT_OFF,
        duration: "once",
        metadata: { source: "discord_bot" },
      })
    } catch (createError) {
      // Another request created it first.
      if ((createError as { code?: string }).code !== "resource_already_exists")
        throw createError
    }
  }
  couponReady = true
}

/** Server-only key for the per-member codes. */
function codeSecret(): string {
  const secret =
    process.env.DISCORD_MEMBER_CODE_SECRET?.trim() ||
    process.env.CRON_SECRET?.trim()
  if (!secret) throw new Error("no member code secret (CRON_SECRET)")
  return secret
}

/**
 * A keyed hash of the Discord user id, stored in Stripe instead of the raw
 * id: enough to tell a member's own code apart, useless outside MacWall.
 */
async function discordUserHash(discordUserId: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  )
  const digest = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`discord-user:${discordUserId}`))
  )
  return Array.from(digest.subarray(0, 16), (b) => b.toString(16).padStart(2, "0")).join("")
}

/**
 * The Stripe promotion code for this member's current window. The code is
 * fixed per member and window, so a racing request (double click, button +
 * cron) gets Stripe's "already exists" and picks up the same code, with its
 * real dates: an expired or used one comes back expired, and the caller
 * treats it like any spent code (wait for the next window).
 */
async function issueStripeCode(
  discordUserId: string,
  now: number
): Promise<MemberCodeRecord> {
  const stripe = getStripe()
  await ensureCoupon(stripe)
  const secret = codeSecret()
  const code = await memberCodeFor(discordUserId, now, secret)
  const userHash = await discordUserHash(discordUserId, secret)
  const expiresAt = now + MEMBER_CODE_VALID_MS
  try {
    const promo = await stripe.promotionCodes.create({
      promotion: { type: "coupon", coupon: MEMBER_CODE_COUPON_ID },
      code,
      max_redemptions: 1,
      expires_at: Math.floor(expiresAt / 1000),
      metadata: { source: "discord_bot", discord_user_hash: userHash },
    })
    return { code, promotionCodeId: promo.id, issuedAt: now, expiresAt }
  } catch (error) {
    const existing = await stripe.promotionCodes.list({
      code,
      active: true,
      limit: 1,
    })
    const promo = existing.data[0]
    const mine =
      promo &&
      (promo.metadata?.discord_user_hash === userHash ||
        // Codes issued before ids were hashed.
        promo.metadata?.discord_user_id === discordUserId)
    if (!promo || !mine) throw error
    const usedUp =
      promo.max_redemptions != null && promo.times_redeemed >= promo.max_redemptions
    const promoExpiresAt = (promo.expires_at ?? Math.floor(expiresAt / 1000)) * 1000
    return {
      code,
      promotionCodeId: promo.id,
      issuedAt: promo.created * 1000,
      expiresAt: usedUp ? Math.min(promoExpiresAt, now) : promoExpiresAt,
    }
  }
}

async function sendDm(
  discordUserId: string,
  record: MemberCodeRecord,
  welcome: boolean
): Promise<boolean> {
  try {
    const channel = await discordApi<{ id: string }>("/users/@me/channels", {
      method: "POST",
      body: { recipient_id: discordUserId },
    })
    await discordApi(`/channels/${channel.id}/messages`, {
      method: "POST",
      body: memberCodeDm({
        code: record.code,
        expiresAt: record.expiresAt,
        welcome,
      }),
    })
    return true
  } catch (error) {
    if (error instanceof DiscordApiError && error.code === DMS_CLOSED) {
      return false
    }
    throw error
  }
}

async function saveRecord(
  kv: KvNamespaceLike,
  discordUserId: string,
  record: MemberCodeRecord
): Promise<void> {
  await kv.put(memberCodeKey(discordUserId), JSON.stringify(record), {
    expirationTtl: MEMBER_CODE_RECORD_TTL_SECONDS,
  })
}

/**
 * Give a Discord member their personal code: reuse a live one, issue a new
 * one when allowed, or say when the next unlocks.
 * - `via: "welcome"` (the join DM): never repeats a DM already sent, stays
 *   quiet on "wait", and when DMs are closed switches the unseen code off
 *   and forgets it, so their first button press gets one they can see.
 * - `via: "request"` (button, /discount): the code is always shown in the
 *   private reply, whatever happens to the DM; the DM is re-sent at most
 *   every 10 minutes.
 * - `via: "app"` (the Mac app's "I've joined"): no DM, the app shows the
 *   code. The welcome DM still goes out, with the same code.
 */
export async function giveMemberCode(
  kv: KvNamespaceLike,
  discordUserId: string,
  via: "welcome" | "request" | "app"
): Promise<MemberCodeOutcome> {
  const now = Date.now()
  const existing = parseMemberCodeRecord(await kv.get(memberCodeKey(discordUserId)))
  const decision = decideMemberCode(existing, now)

  if (decision.action === "wait") {
    return { status: "wait", retryAt: decision.retryAt }
  }

  let record: MemberCodeRecord
  if (decision.action === "reuse") {
    record = decision.record
    const recentlySent =
      record.dmAt !== undefined &&
      (via === "welcome" || now - record.dmAt < MEMBER_CODE_DM_COOLDOWN_MS)
    if (recentlySent) {
      return { status: "sent", code: record.code, expiresAt: record.expiresAt }
    }
  } else {
    record = await issueStripeCode(discordUserId, now)
    // Stripe already had this window's code, and it is spent or expired.
    const again = decideMemberCode(record, now)
    if (again.action === "wait") {
      await saveRecord(kv, discordUserId, record).catch(() => undefined)
      return { status: "wait", retryAt: again.retryAt }
    }
  }

  if (via === "app") {
    await saveRecord(kv, discordUserId, record).catch((error: unknown) =>
      console.error(
        "[discord/member-code] save:",
        error instanceof Error ? error.message : error
      )
    )
    return { status: "sent", code: record.code, expiresAt: record.expiresAt }
  }

  let delivered: boolean
  try {
    delivered = await sendDm(discordUserId, record, via === "welcome")
  } catch (error) {
    // The welcome cron decides what to retry; a member who asked must still
    // get their code in the private reply.
    if (via === "welcome") throw error
    console.error(
      "[discord/member-code] DM failed:",
      error instanceof Error ? error.message : error
    )
    delivered = false
  }

  if (!delivered && via === "welcome" && decision.action === "issue") {
    // Nobody saw this code: switch it off rather than spend their one code.
    await getStripe()
      .promotionCodes.update(record.promotionCodeId, { active: false })
      .catch((error: unknown) =>
        console.error(
          "[discord/member-code] deactivate unseen code:",
          error instanceof Error ? error.message : error
        )
      )
    return { status: "dm_closed", code: record.code, expiresAt: record.expiresAt }
  }

  if (delivered) record = { ...record, dmAt: Date.now() }
  // One write per request (KV allows one write a second per key). If it is
  // lost, the next request still finds the same code in Stripe.
  try {
    await saveRecord(kv, discordUserId, record)
  } catch (error) {
    console.error(
      "[discord/member-code] save:",
      error instanceof Error ? error.message : error
    )
  }
  return {
    status: delivered ? "sent" : "dm_closed",
    code: record.code,
    expiresAt: record.expiresAt,
  }
}
