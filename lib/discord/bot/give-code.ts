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
 * The Stripe promotion code for this member's current window. The code is
 * fixed per member and window, so a racing request (double click, button +
 * cron) gets Stripe's "already exists" and picks up the same code.
 */
async function issueStripeCode(
  discordUserId: string,
  now: number
): Promise<MemberCodeRecord> {
  const stripe = getStripe()
  await ensureCoupon(stripe)
  const code = await memberCodeFor(discordUserId, now, codeSecret())
  const expiresAt = now + MEMBER_CODE_VALID_MS
  try {
    const promo = await stripe.promotionCodes.create({
      promotion: { type: "coupon", coupon: MEMBER_CODE_COUPON_ID },
      code,
      max_redemptions: 1,
      expires_at: Math.floor(expiresAt / 1000),
      metadata: { source: "discord_bot", discord_user_id: discordUserId },
    })
    return { code, promotionCodeId: promo.id, issuedAt: now, expiresAt }
  } catch (error) {
    const existing = await stripe.promotionCodes.list({
      code,
      active: true,
      limit: 1,
    })
    const promo = existing.data[0]
    if (!promo || promo.metadata?.discord_user_id !== discordUserId) throw error
    return {
      code,
      promotionCodeId: promo.id,
      issuedAt: promo.created * 1000,
      expiresAt: (promo.expires_at ?? Math.floor(expiresAt / 1000)) * 1000,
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
 *   private reply; the DM is re-sent at most every 10 minutes.
 */
export async function giveMemberCode(
  kv: KvNamespaceLike,
  discordUserId: string,
  via: "welcome" | "request"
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
    if (via === "request") {
      // Shown in the private reply whatever happens to the DM.
      await saveRecord(kv, discordUserId, record)
    }
  }

  const delivered = await sendDm(discordUserId, record, via === "welcome")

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
  if (delivered || via === "welcome") {
    try {
      await saveRecord(kv, discordUserId, record)
    } catch (error) {
      // The member already has the code; a missed write must not turn that
      // into an error.
      console.error(
        "[discord/member-code] save:",
        error instanceof Error ? error.message : error
      )
    }
  }
  return {
    status: delivered ? "sent" : "dm_closed",
    code: record.code,
    expiresAt: record.expiresAt,
  }
}
