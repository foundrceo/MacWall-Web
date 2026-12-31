import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import Stripe from "npm:stripe@14.25.0"
import { createClient } from "npm:@supabase/supabase-js@2.105.4"

import { renderEmailHtml, renderEmailText } from "../_shared/email-layout.ts"
import {
  buildLicenseEmail,
} from "../_shared/license-email-template.ts"
import { buildLifecycleEmail } from "../_shared/lifecycle-emails.ts"
import {
  lifecycleCheckoutHref,
  marketingFrom,
  postalAddress,
  sendMarketingEmail,
  unsubscribeUrlsFor,
} from "../_shared/lifecycle-send.ts"
import { sendPostHogPurchase } from "../_shared/posthog.ts"

function resendErrorMessage(resBody: unknown, fallback: string): string {
  if (typeof resBody !== "object" || resBody === null) return fallback
  const o = resBody as Record<string, unknown>
  if (typeof o.message === "string") return o.message
  if (Array.isArray(o.errors) && o.errors.length > 0) {
    const first = o.errors[0]
    if (typeof first === "string") return first
    if (typeof first === "object" && first !== null && "message" in first) {
      return String((first as { message: unknown }).message)
    }
  }
  return fallback
}

const TIKTOK_PIXEL_ID_FALLBACK = "D8LBEKRC77UAI2I7M6N0"
const TIKTOK_EVENTS_API_URL =
  "https://business-api.tiktok.com/open_api/v1.3/event/track/"
const X_PIXEL_ID_FALLBACK = "qwcc0"
const META_PIXEL_ID_FALLBACK = "1688865359614608"
/** Same as lib/analytics/meta-server.ts. Meta removes v21.0 on 2027-01-21. */
const META_GRAPH_VERSION = "v27.0"
/** The Conversions API rejects events older than 7 days. */
const META_MAX_EVENT_AGE_MS = 7 * 24 * 60 * 60 * 1000
const X_CONVERSIONS_API_BASE_URL =
  "https://ads-api.x.com/12/measurement/conversions/"

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value)
  const buf = await crypto.subtle.digest("SHA-256", data)
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

/**
 * One Events API `Purchase` per paid checkout. `event_id` is
 * `<checkout session id>_Purchase`, the same id the browser pixel uses on
 * /activate (lib/analytics/tiktok-shared.ts), so TikTok keeps one copy.
 * The `tt_*` metadata (click id, `_ttp` cookie, IP, user agent) is what lets
 * TikTok tie the sale to the ad click; email alone rarely matches.
 * CompletePayment is TikTok's legacy name for Purchase; sending it (or
 * PlaceAnOrder) as well counts the same sale again.
 */
async function sendTikTokPurchase(args: {
  email: string
  checkoutSessionId: string
  /** Major units in `currency` (e.g. 441.5 for ₹441.50, 12.99 for $12.99). */
  amount?: number | null
  currency?: string | null
  metadata?: Record<string, string> | null
}): Promise<void> {
  const accessToken = Deno.env.get("TIKTOK_EVENTS_API_ACCESS_TOKEN")?.trim()
  const pixelCode =
    Deno.env.get("TIKTOK_PIXEL_ID")?.trim() || TIKTOK_PIXEL_ID_FALLBACK
  if (!accessToken || !pixelCode) {
    console.warn(
      "[stripe-license-email] tiktok skipped: TIKTOK_EVENTS_API_ACCESS_TOKEN not set"
    )
    return
  }

  const parsedValue = Number.parseFloat(
    Deno.env.get("TIKTOK_PURCHASE_VALUE")?.trim() || "12.99"
  )
  const envFallback = Number.isFinite(parsedValue) ? parsedValue : 12.99
  const hasAmount =
    typeof args.amount === "number" && Number.isFinite(args.amount)
  const value = hasAmount ? (args.amount as number) : envFallback
  // Report what the buyer paid, in the currency they paid (Adaptive Pricing).
  const currency =
    (hasAmount && args.currency?.trim().toUpperCase()) ||
    Deno.env.get("TIKTOK_PURCHASE_CURRENCY")?.trim() ||
    "USD"
  const testCode = Deno.env.get("TIKTOK_EVENTS_API_TEST_EVENT_CODE")?.trim()
  const siteUrl = (
    Deno.env.get("LICENSE_EMAIL_SITE_URL")?.trim() || "https://macwall.app"
  ).replace(/\/+$/, "")

  const meta = args.metadata ?? {}
  const ttclid = meta.tt_ttclid?.trim()
  const user: Record<string, string> = {
    email: await sha256Hex(args.email.trim().toLowerCase()),
  }
  if (ttclid) user.ttclid = ttclid
  if (meta.tt_ttp?.trim()) user.ttp = meta.tt_ttp.trim()
  if (meta.tt_ip?.trim()) user.ip = meta.tt_ip.trim()
  if (meta.tt_ua?.trim()) user.user_agent = meta.tt_ua.trim()

  const pageUrl = new URL(`${siteUrl}/activate`)
  if (ttclid) pageUrl.searchParams.set("ttclid", ttclid)

  const body: Record<string, unknown> = {
    event_source: "web",
    event_source_id: pixelCode,
    data: [
      {
        event: "Purchase",
        event_time: Math.floor(Date.now() / 1000),
        event_id: `${args.checkoutSessionId}_Purchase`,
        user,
        properties: {
          contents: [
            {
              content_id: "macwall-pro",
              content_type: "product",
              content_name: "MacWall Pro",
              price: value,
              quantity: 1,
            },
          ],
          content_type: "product",
          currency,
          value,
        },
        page: { url: pageUrl.toString() },
      },
    ],
  }
  if (testCode) body.test_event_code = testCode

  try {
    const res = await fetch(TIKTOK_EVENTS_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Access-Token": accessToken,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    })
    const payload = (await res.json().catch(() => ({}))) as {
      code?: number
      message?: string
    }
    if (!res.ok || (payload.code != null && payload.code !== 0)) {
      console.error(
        "[stripe-license-email] tiktok purchase failed",
        res.status,
        payload.code,
        payload.message
      )
    } else {
      console.log(
        "[stripe-license-email] tiktok purchase sent",
        `${args.checkoutSessionId}_Purchase`,
        value,
        currency
      )
    }
  } catch (e) {
    console.error(
      "[stripe-license-email] tiktok exception",
      e instanceof Error ? e.message : "error"
    )
  }
}

async function sendXPurchase(args: {
  email: string
  eventIdSeed: string
}): Promise<void> {
  const pixelToken = Deno.env.get("X_PIXEL_TOKEN")?.trim()
  const pixelId = Deno.env.get("X_PIXEL_ID")?.trim() || X_PIXEL_ID_FALLBACK
  if (!pixelToken || !pixelId) return

  const siteUrl = (
    Deno.env.get("LICENSE_EMAIL_SITE_URL")?.trim() || "https://macwall.app"
  ).replace(/\/+$/, "")

  const hashedEmail = await sha256Hex(args.email.trim().toLowerCase())
  const body = {
    conversions: [
      {
        conversion_time: new Date().toISOString(),
        event_id: `tw-${pixelId}-${args.eventIdSeed}`,
        event_source_url: `${siteUrl}/thank-you`,
        conversion_id: args.eventIdSeed,
        identifiers: [{ hashed_email: hashedEmail }],
      },
    ],
  }

  try {
    await fetch(`${X_CONVERSIONS_API_BASE_URL}${pixelId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Pixel-Token": pixelToken,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    })
  } catch {
    /* non-fatal */
  }
}

/**
 * One Conversions API Purchase per paid checkout. `event_id` is
 * `<checkout session id>_Purchase`, the same id the browser pixel uses on
 * /activate (lib/analytics/meta-shared.ts), so Meta keeps one copy.
 */
async function sendMetaPurchase(args: {
  email: string
  checkoutSessionId: string
  amount?: number | null
  currency?: string | null
  /** When Stripe says the sale happened; a retried webhook arrives later. */
  occurredAtMs: number
  metadata?: Record<string, string> | null
}): Promise<void> {
  const accessToken = Deno.env.get("META_CAPI_ACCESS_TOKEN")?.trim()
  const pixelId =
    Deno.env.get("META_PIXEL_ID")?.trim() ||
    Deno.env.get("NEXT_PUBLIC_META_PIXEL_ID")?.trim() ||
    META_PIXEL_ID_FALLBACK
  if (!accessToken || !pixelId) {
    console.warn(
      "[stripe-license-email] meta skipped: META_CAPI_ACCESS_TOKEN not set"
    )
    return
  }
  if (Date.now() - args.occurredAtMs > META_MAX_EVENT_AGE_MS) {
    console.warn("[stripe-license-email] meta skipped: sale older than 7 days")
    return
  }

  const hasAmount =
    typeof args.amount === "number" && Number.isFinite(args.amount)
  const value = hasAmount ? (args.amount as number) : 12.99
  const currency =
    (hasAmount && args.currency?.trim().toUpperCase()) || "USD"
  const testCode = Deno.env.get("META_CAPI_TEST_EVENT_CODE")?.trim()
  const siteUrl = (
    Deno.env.get("LICENSE_EMAIL_SITE_URL")?.trim() || "https://macwall.app"
  ).replace(/\/+$/, "")
  const meta = args.metadata ?? {}
  const userData: Record<string, unknown> = {
    em: [await sha256Hex(args.email.trim().toLowerCase())],
  }
  const fbc = meta.meta_fbc?.trim()
  const fbp = meta.meta_fbp?.trim()
  const ip = meta.meta_ip?.trim()
  const ua = meta.meta_ua?.trim()
  if (fbc) userData.fbc = fbc
  if (fbp) userData.fbp = fbp
  if (ip) userData.client_ip_address = ip
  if (ua) userData.client_user_agent = ua

  const body: Record<string, unknown> = {
    data: [
      {
        event_name: "Purchase",
        event_time: Math.floor(args.occurredAtMs / 1000),
        event_id: `${args.checkoutSessionId}_Purchase`,
        action_source: "website",
        event_source_url: `${siteUrl}/activate`,
        user_data: userData,
        custom_data: {
          currency,
          value,
          content_ids: ["macwall-pro"],
          content_type: "product",
          content_name: "MacWall Pro",
          contents: [
            { id: "macwall-pro", quantity: 1, item_price: value },
          ],
        },
      },
    ],
  }
  if (testCode) body.test_event_code = testCode

  try {
    const res = await fetch(
      `https://graph.facebook.com/${META_GRAPH_VERSION}/${pixelId}/events?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(8000),
      }
    )
    if (!res.ok) {
      const payload = await res.text().catch(() => "")
      console.error(
        "[stripe-license-email] meta purchase failed",
        res.status,
        payload.slice(0, 300)
      )
    }
  } catch (e) {
    console.error(
      "[stripe-license-email] meta exception",
      e instanceof Error ? e.message : "error"
    )
  }
}

const OPENAI_CONVERSIONS_API_URL = "https://bzr.openai.com/v1/events"
/** The Conversions API rejects events older than 7 days. */
const OPENAI_MAX_EVENT_AGE_MS = 7 * 24 * 60 * 60 * 1000

/**
 * The ChatGPT Ads Conversions API `order_created` for a paid checkout, as
 * sent to OpenAI. The `id` is `<checkout session id>_order_created`, the
 * same `event_id` the browser pixel sends on /activate
 * (lib/analytics/openai-client.ts), so OpenAI keeps one copy. `oai_*`
 * metadata (the `__oppref` click id and `__obref` browser id cookies, IP,
 * user agent) is what ties the sale to the ad click. `amountMinor` is
 * Stripe's `amount_total`, already in the currency's minor unit.
 */
async function openAiPurchaseEvent(args: {
  email: string
  checkoutSessionId: string
  amountMinor: number
  currency: string
  occurredAtMs: number
  country?: string | null
  metadata?: Record<string, string> | null
  siteUrl: string
}): Promise<Record<string, unknown>> {
  const meta = args.metadata ?? {}
  const user: Record<string, unknown> = {
    emails_sha256: [await sha256Hex(args.email.trim().toLowerCase())],
  }
  const obref = meta.oai_obref?.trim()
  const ip = meta.oai_ip?.trim()
  const ua = meta.oai_ua?.trim()
  const country = args.country?.trim().toUpperCase()
  if (obref) user.obref = obref
  if (ip) user.ip_address = ip
  if (ua) user.user_agent = ua
  if (country && /^[A-Z]{2}$/.test(country)) user.countries = [country]

  const currency = args.currency.trim().toUpperCase()
  const event: Record<string, unknown> = {
    id: `${args.checkoutSessionId}_order_created`,
    type: "order_created",
    timestamp_ms: args.occurredAtMs,
    action_source: "web",
    source_url: `${args.siteUrl}/activate`,
    user,
    data: {
      type: "contents",
      amount: args.amountMinor,
      currency,
      contents: [
        {
          id: "macwall-pro",
          name: "MacWall Pro",
          content_type: "product",
          quantity: 1,
          amount: args.amountMinor,
          currency,
        },
      ],
    },
  }
  const oppref = meta.oai_oppref?.trim()
  if (oppref) event.oppref = oppref
  return event
}

async function sendOpenAiPurchase(args: {
  email: string
  checkoutSessionId: string
  amountMinor: number | null
  currency?: string | null
  occurredAtMs: number
  country?: string | null
  metadata?: Record<string, string> | null
}): Promise<void> {
  const apiKey = Deno.env.get("OPENAI_CONVERSIONS_API_KEY")?.trim()
  const pixelId =
    Deno.env.get("OPENAI_PIXEL_ID")?.trim() ||
    Deno.env.get("NEXT_PUBLIC_OPENAI_PIXEL_ID")?.trim()
  if (!apiKey || !pixelId) {
    console.warn(
      "[stripe-license-email] openai skipped: OPENAI_CONVERSIONS_API_KEY or OPENAI_PIXEL_ID not set"
    )
    return
  }
  const amountMinor = args.amountMinor
  const currency = args.currency?.trim()
  if (
    typeof amountMinor !== "number" ||
    !Number.isInteger(amountMinor) ||
    amountMinor <= 0 ||
    !currency
  ) {
    return
  }
  if (Date.now() - args.occurredAtMs > OPENAI_MAX_EVENT_AGE_MS) return

  const event = await openAiPurchaseEvent({
    email: args.email,
    checkoutSessionId: args.checkoutSessionId,
    amountMinor,
    currency,
    occurredAtMs: args.occurredAtMs,
    country: args.country,
    metadata: args.metadata,
    siteUrl: siteBaseUrl(),
  })

  try {
    const res = await fetch(
      `${OPENAI_CONVERSIONS_API_URL}?pid=${encodeURIComponent(pixelId)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ events: [event] }),
        signal: AbortSignal.timeout(8000),
      }
    )
    if (!res.ok) {
      const payload = await res.text().catch(() => "")
      console.error(
        "[stripe-license-email] openai purchase failed",
        res.status,
        payload.slice(0, 300)
      )
    }
  } catch (e) {
    console.error(
      "[stripe-license-email] openai exception",
      e instanceof Error ? e.message : "error"
    )
  }
}

function siteBaseUrl(): string {
  const raw =
    Deno.env.get("LICENSE_EMAIL_SITE_URL")?.trim() || "https://macwall.app"
  return raw.replace(/\/+$/, "")
}

function supportEmail(): string {
  return Deno.env.get("LICENSE_EMAIL_SUPPORT")?.trim() || "support@macwall.app"
}

function logoUrl(): string {
  const fromEnv = Deno.env.get("LICENSE_EMAIL_LOGO_URL")?.trim()
  if (fromEnv) return fromEnv
  return `${siteBaseUrl()}/email/macwall-icon.png`
}

function sessionCustomerEmail(session: Stripe.Checkout.Session): string | null {
  const email =
    session.customer_details?.email?.trim() ||
    session.customer_email?.trim() ||
    null
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null
  return email
}

/**
 * The address itself as an ilike pattern: only capitals may differ. PostgREST
 * reads `*` as `%` even when escaped, so it becomes `_` (any one character).
 */
function emailPattern(email: string): string {
  return email.replace(/[\\%_]/g, (c) => `\\${c}`).replace(/\*/g, "_")
}

function licenseKeyFromSession(session: Stripe.Checkout.Session): string {
  return (
    session.metadata?.license_key?.trim() ||
    (typeof session.client_reference_id === "string"
      ? session.client_reference_id.trim()
      : "") ||
    ""
  )
}

/** One recovery sequence per email address in this window. */
const RECOVERY_PER_EMAIL_WINDOW_MS = 14 * 24 * 60 * 60 * 1000

async function markCheckoutOpened(
  supabase: ReturnType<typeof createClient>,
  checkoutSessionId: string
): Promise<void> {
  await supabase
    .from("macwall_checkout_opens")
    .upsert(
      { checkout_session_id: checkoutSessionId },
      { onConflict: "checkout_session_id", ignoreDuplicates: true }
    )
}

/**
 * Queue the first recovery email for an expired, unpaid Checkout Session,
 * but only when the buyer really opened it (clicked Buy, not a hover
 * prefetch) and has not had a recovery sequence in the last 14 days.
 */
async function enqueueRecoveryForExpiredSession(args: {
  supabase: ReturnType<typeof createClient>
  session: Stripe.Checkout.Session
}): Promise<{ queued: boolean; skipped?: string }> {
  const { supabase, session } = args

  const email = (
    sessionCustomerEmail(session) ||
    session.metadata?.customer_email?.trim() ||
    ""
  ).toLowerCase()
  if (!email) return { queued: false, skipped: "no_email" }

  if (session.metadata?.checkout_intent !== "click") {
    const { data: opened } = await supabase
      .from("macwall_checkout_opens")
      .select("checkout_session_id")
      .eq("checkout_session_id", session.id)
      .maybeSingle()
    if (!opened) return { queued: false, skipped: "never_opened" }
  }

  const since = new Date(
    Date.now() - RECOVERY_PER_EMAIL_WINDOW_MS
  ).toISOString()
  const { data: recent } = await supabase
    .from("macwall_checkout_recovery_queue")
    .select("id")
    .ilike("customer_email", emailPattern(email))
    .like("reason", "recovery:%")
    .gte("created_at", since)
    .limit(1)
  if (recent && recent.length > 0) {
    return { queued: false, skipped: "recent_sequence" }
  }

  // Checkout intent beats the trial sequence: stop its pending emails.
  await supabase
    .from("macwall_trial_ended_queue")
    .update({
      status: "cancelled",
      skip_reason: "checkout_recovery",
      updated_at: new Date().toISOString(),
    })
    .eq("email", email)
    .eq("status", "pending")

  const { error } = await supabase
    .from("macwall_checkout_recovery_queue")
    .upsert(
      {
        checkout_session_id: session.id,
        license_key: licenseKeyFromSession(session) || null,
        customer_email: email,
        payment_intent_id:
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : (session.payment_intent?.id ?? null),
        reason: "recovery:r1",
        scheduled_send_at: new Date().toISOString(),
        status: "pending",
        updated_at: new Date().toISOString(),
      },
      { onConflict: "checkout_session_id", ignoreDuplicates: true }
    )
  if (error) {
    console.error("[stripe-license-email] recovery_queue_insert", error.message)
    return { queued: false, skipped: "insert_failed" }
  }
  return { queued: true }
}

async function cancelCheckoutRecovery(
  supabase: ReturnType<typeof createClient>,
  checkoutSessionId: string,
  customerEmail?: string | null
): Promise<void> {
  const patch = {
    status: "cancelled",
    skip_reason: "payment_completed",
    updated_at: new Date().toISOString(),
  }
  await supabase
    .from("macwall_checkout_recovery_queue")
    .update(patch)
    .eq("checkout_session_id", checkoutSessionId)
    .eq("status", "pending")
  await supabase
    .from("macwall_checkout_recovery_queue")
    .update(patch)
    .like("checkout_session_id", `${checkoutSessionId}::%`)
    .eq("status", "pending")
  const email = customerEmail?.trim().toLowerCase()
  if (email) {
    await supabase
      .from("macwall_checkout_recovery_queue")
      .update(patch)
      .ilike("customer_email", emailPattern(email))
      .eq("status", "pending")
  }
}

async function cancelTrialEndedEmails(
  supabase: ReturnType<typeof createClient>,
  email: string
): Promise<void> {
  const normalized = email.trim().toLowerCase()
  if (!normalized) return
  const { error } = await supabase.rpc("cancel_macwall_trial_ended_emails", {
    p_email: normalized,
  })
  if (error) {
    console.error("[stripe-license-email] trial_ended_cancel", error.message)
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function adminAuthorized(req: Request): boolean {
  const cronSecret = Deno.env.get("CRON_SECRET")?.trim()
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim()
  const cronHeader = req.headers.get("x-cron-secret")?.trim()
  const authHeader = req.headers.get("authorization")?.trim()
  if (cronSecret && cronHeader && cronHeader === cronSecret) return true
  if (
    serviceKey &&
    authHeader?.startsWith("Bearer ") &&
    authHeader.slice(7) === serviceKey
  ) {
    return true
  }
  return false
}

type ResendSendResult =
  | { ok: true; id: string | null }
  | { ok: false; error: string; status: number; retryable: boolean }

async function sendResendEmail(args: {
  resendKey: string
  from: string
  to: string
  subject: string
  html: string
  text: string
  idempotencyKey: string
  maxAttempts?: number
}): Promise<ResendSendResult> {
  const maxAttempts = args.maxAttempts ?? 5
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${args.resendKey}`,
          "Content-Type": "application/json",
          "Idempotency-Key": args.idempotencyKey,
          "User-Agent": "MacWall/1.0",
        },
        body: JSON.stringify({
          from: args.from,
          to: [args.to],
          // "Didn't get my key" replies land in support, not a dead inbox.
          reply_to: supportEmail(),
          subject: args.subject,
          html: args.html,
          text: args.text,
        }),
        signal: AbortSignal.timeout(10_000),
      })
      const resBody: unknown = await res.json().catch(() => ({}))
      if (res.ok) {
        const id =
          typeof resBody === "object" &&
          resBody !== null &&
          "id" in resBody &&
          typeof (resBody as { id: unknown }).id === "string"
            ? (resBody as { id: string }).id
            : null
        return { ok: true, id }
      }
      // After a timeout our first request may still be running at Resend: ask
      // again with the same key until it answers.
      const errorName = (resBody as { name?: unknown } | null)?.name
      const retryable =
        res.status === 429 ||
        res.status >= 500 ||
        (res.status === 409 && errorName === "concurrent_idempotent_requests")
      if (retryable && attempt < maxAttempts) {
        const retryAfterRaw = Number(res.headers.get("retry-after"))
        const waitMs =
          Number.isFinite(retryAfterRaw) && retryAfterRaw > 0
            ? Math.min(retryAfterRaw * 1000, 15_000)
            : Math.min(8_000, 700 * 2 ** (attempt - 1))
        console.error(
          "[stripe-license-email] resend_retry",
          res.status,
          `attempt ${attempt}/${maxAttempts}`
        )
        await sleep(waitMs)
        continue
      }
      return {
        ok: false,
        error: resendErrorMessage(resBody, `resend_${res.status}`),
        status: res.status,
        retryable,
      }
    } catch (e) {
      if (attempt < maxAttempts) {
        await sleep(Math.min(8_000, 700 * 2 ** (attempt - 1)))
        continue
      }
      return {
        ok: false,
        error: e instanceof Error ? e.message : "resend_error",
        status: 0,
        retryable: true,
      }
    }
  }
  return { ok: false, error: "resend_exhausted", status: 429, retryable: true }
}

async function deliverLicenseEmail(args: {
  resendKey: string
  from: string
  appName: string
  to: string
  licenseKey: string
  maxDevices: number
  maxAttempts?: number
  /** Resends need their own key: Resend drops a repeat of `license/<key>` for 24 h. */
  idempotencyKey?: string
  friendCode?: {
    code: string
    expiresLabel: string
    checkoutHref: string
  } | null
  friendLicense?: boolean
}): Promise<ResendSendResult> {
  const mail = buildLicenseEmail({
    appName: args.appName,
    licenseKey: args.licenseKey,
    maxDevices: args.maxDevices,
    friendLicense: args.friendLicense,
    siteUrl: siteBaseUrl(),
    logoUrl: logoUrl(),
    supportEmail: supportEmail(),
    friendCode: args.friendCode,
  })
  return sendResendEmail({
    resendKey: args.resendKey,
    from: args.from,
    to: args.to,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    idempotencyKey: args.idempotencyKey ?? `license/${args.licenseKey}`,
    maxAttempts: args.maxAttempts,
  })
}

/**
 * "Send my key" (macwall-license-verify `send_key`, server to server): the
 * purchase email again, to the address on the license and nowhere else. One
 * resend per license per day; the answer never carries the key or the address.
 */
async function handleResendLicenseKey(args: {
  supabase: ReturnType<typeof createClient>
  resendKey: string
  from: string
  licenseId: unknown
}): Promise<Response> {
  if (typeof args.licenseId !== "string" || !/^[0-9a-f-]{36}$/i.test(args.licenseId)) {
    return Response.json({ ok: false, error: "invalid_license_id" }, { status: 400 })
  }
  const { data: license, error } = await args.supabase
    .from("macwall_licenses")
    .select("id, license_key, status, customer_email, max_devices")
    .eq("id", args.licenseId)
    .maybeSingle()
  if (error) {
    return Response.json({ ok: false, error: "license_lookup_failed" }, { status: 503 })
  }
  const row = license as {
    id: string
    license_key: string
    status: string
    customer_email: string | null
    max_devices: number | null
  } | null
  const to = row?.customer_email?.trim() ?? ""
  if (!row || !["active", "trial"].includes(row.status) || !to || !/^[\x20-\x7E]+$/.test(to)) {
    return Response.json({ ok: true, sent: false })
  }
  const day = new Date().toISOString().slice(0, 10)
  const sent = await deliverLicenseEmail({
    resendKey: args.resendKey,
    from: args.from,
    appName: Deno.env.get("APP_NAME")?.trim() || "MacWall",
    to,
    licenseKey: row.license_key,
    maxDevices: parseDeviceCount(String(row.max_devices ?? "")) ?? 3,
    maxAttempts: 2,
    idempotencyKey: `license-resend/${row.id}/${day}`,
  })
  if (!sent.ok) {
    console.error("[stripe-license-email] key_resend_failed", row.id, sent.error)
    return Response.json({ ok: false, error: "send_failed" }, { status: 502 })
  }
  console.log("[stripe-license-email] key_resent", row.id)
  return Response.json({ ok: true, sent: true })
}

const MAX_LICENSE_DEVICES = 100

function parseDeviceCount(value: string | null | undefined): number | null {
  const n = Number.parseInt(value?.trim() ?? "", 10)
  return Number.isInteger(n) && n >= 1 && n <= MAX_LICENSE_DEVICES ? n : null
}

/**
 * Macs purchased in this Checkout, from the paid line items' Price metadata
 * (falling back to Product metadata): `max_devices` on licenses,
 * `adds_devices` on cross-sell add-ons (e.g. Pro 3 + “Upgrade to Pro+
 * (+2 Macs)” = 5). Older catalog items carry neither, so the license base
 * falls back to the session metadata.
 */
async function purchasedDeviceCount(
  stripe: Stripe,
  session: Stripe.Checkout.Session,
  fallbackBase: number
): Promise<number> {
  const lineItems = await stripe.checkout.sessions.listLineItems(session.id, {
    limit: 20,
    expand: ["data.price.product"],
  })

  let base: number | null = null
  let added = 0
  for (const item of lineItems.data) {
    const product = item.price?.product
    const productMetadata =
      product && typeof product === "object" && !product.deleted
        ? product.metadata
        : {}
    const metadata = { ...productMetadata, ...(item.price?.metadata ?? {}) }
    const licenseDevices = parseDeviceCount(metadata.max_devices)
    if (licenseDevices) base = Math.max(base ?? 0, licenseDevices)
    const addonDevices = parseDeviceCount(metadata.adds_devices)
    if (addonDevices) added += addonDevices * (item.quantity ?? 1)
  }

  return Math.min((base ?? fallbackBase) + added, MAX_LICENSE_DEVICES)
}

/**
 * Cross-sell add-on prices (minor units) → Macs added. Keep in sync with
 * CHECKOUT_ADDONS in lib/license/offers.shared.ts.
 */
const ADDON_DEVICES_BY_AMOUNT: Record<string, Record<number, number>> = {
  // Global $7 / $15, India $3 / $5.
  usd: { 700: 2, 1500: 5, 300: 2, 500: 5 },
  // Archived INR India prices, still on older sessions.
  inr: { 29900: 2, 49900: 5 },
}

/**
 * Offline fallback when Stripe's API is unreachable: the session subtotal
 * minus the base license price (checkout metadata) is exactly the add-on
 * that was bought, if any. Never blocks activation.
 */
function inferDeviceCountFromAmounts(
  session: Stripe.Checkout.Session,
  base: number
): number {
  // Adaptive Pricing: compare in the USD Price currency, not the local one.
  const conversion = session.currency_conversion
  const converted =
    conversion?.source_currency === "usd" &&
    typeof conversion.amount_subtotal === "number"
  const currency = converted ? "usd" : (session.currency ?? "").toLowerCase()
  const unit = Number(
    session.metadata?.unit_amount ??
      (currency === "usd" ? session.metadata?.unit_amount_usd : undefined)
  )
  const subtotal = converted
    ? conversion.amount_subtotal
    : session.amount_subtotal
  if (!Number.isFinite(unit) || unit <= 0 || typeof subtotal !== "number") {
    return base
  }
  const added = ADDON_DEVICES_BY_AMOUNT[currency]?.[subtotal - unit] ?? 0
  return Math.min(base + added, MAX_LICENSE_DEVICES)
}

async function handleCheckoutCompleted(args: {
  event: Stripe.Event
  stripe: Stripe
  session: Stripe.Checkout.Session
  supabase: ReturnType<typeof createClient>
  resendKey: string
  from: string
}): Promise<Response> {
  const { stripe, session, supabase, resendKey, from } = args

  // Paid one-time Checkout only (mode payment / legacy subscription).
  if (session.mode !== "payment" && session.mode !== "subscription") {
    return Response.json({ ok: true, skipped: "not_payment_checkout" })
  }

  if (session.payment_status !== "paid") {
    return Response.json({ ok: true, skipped: "not_paid" })
  }

  await cancelCheckoutRecovery(
    supabase,
    session.id,
    session.customer_details?.email || session.customer_email
  )

  const licenseKey =
    session.metadata?.license_key?.trim() ||
    (typeof session.client_reference_id === "string"
      ? session.client_reference_id.trim()
      : "")

  const customerEmail =
    session.customer_details?.email?.trim() ||
    session.customer_email?.trim() ||
    null

  if (customerEmail) {
    await cancelTrialEndedEmails(supabase, customerEmail)
  }

  if (!licenseKey) {
    return Response.json(
      { ok: false, error: "no_license_key" },
      { status: 422 }
    )
  }

  if (!customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    return Response.json(
      { ok: false, error: "no_customer_email" },
      { status: 422 }
    )
  }

  const paymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : (session.payment_intent?.id ?? null)

  // Prefer the real offer metadata set at checkout time (offer_slug,
  // max_devices, billing_model, pricing_region — see
  // create-macwall-checkout-session.ts). Fall back to the legacy
  // plan_slug-derived guess only for old sessions created before those keys
  // existed.
  const rawPlanSlug = session.metadata?.plan_slug?.trim() || "pro"
  const metadataPlanSlug =
    rawPlanSlug === "pro_plus" || rawPlanSlug === "pro_max" ? "pro_plus" : "pro"
  const metadataMaxDevices =
    parseDeviceCount(session.metadata?.max_devices) ??
    (metadataPlanSlug === "pro_plus" ? 5 : 3)

  let maxDevices: number
  try {
    maxDevices = await purchasedDeviceCount(stripe, session, metadataMaxDevices)
  } catch (e) {
    // Stripe API unreachable (outage, rotated key): a paying customer must
    // still get their license, so count Macs from the paid amounts instead.
    maxDevices = inferDeviceCountFromAmounts(session, metadataMaxDevices)
    console.error(
      "[stripe-license-email] line_items_failed_using_amounts",
      maxDevices,
      e instanceof Error ? e.message : "error"
    )
  }
  // One Mac a friend can use, on a 10-Mac or larger license. The paid
  // count stays on the Price; this is only the extra we promised.
  // Absent metadata means no bonus, including sessions from before this.
  const rawBonus = session.metadata?.bonus_devices?.trim() ?? ""
  const bonusDevices = rawBonus
    ? Math.min(parseDeviceCount(rawBonus) ?? 0, 3)
    : 0
  if (bonusDevices > 0) {
    maxDevices = Math.min(maxDevices + bonusDevices, MAX_LICENSE_DEVICES)
  }
  const planSlug = maxDevices >= 5 ? "pro_plus" : metadataPlanSlug
  const rawBillingModel = session.metadata?.billing_model?.trim()
  const billingModel =
    rawBillingModel === "annual" || rawBillingModel === "permanent"
      ? rawBillingModel
      : "permanent"

  const subscriptionId =
    billingModel === "annual" && typeof session.subscription === "string"
      ? session.subscription
      : null

  // Prefer checkout geo metadata; fall back to Stripe billing address country.
  const rawVisitorCountry =
    session.metadata?.visitor_country?.trim().toUpperCase() ||
    session.customer_details?.address?.country?.trim().toUpperCase() ||
    ""
  const visitorCountry =
    /^[A-Z]{2}$/.test(rawVisitorCountry) && rawVisitorCountry !== "XX"
      ? rawVisitorCountry
      : null

  const licenseUpdate: Record<string, unknown> = {
    status: "active",
    customer_email: customerEmail,
    stripe_payment_intent_id: paymentIntentId,
    activated_at: new Date().toISOString(),
    plan_slug: planSlug,
    max_devices: maxDevices,
    billing_model: billingModel,
    ...(subscriptionId ? { stripe_subscription_id: subscriptionId } : {}),
    ...(visitorCountry ? { visitor_country: visitorCountry } : {}),
  }

  if (session.mode === "subscription") {
    const id =
      typeof session.subscription === "string"
        ? session.subscription
        : session.subscription?.id
    if (!id)
      return Response.json(
        { ok: false, error: "subscription_missing" },
        { status: 500 }
      )
    const subscription = await stripe.subscriptions.retrieve(id)
    if (
      subscription.status !== "active" &&
      subscription.status !== "trialing"
    ) {
      return Response.json({ ok: true, skipped: "subscription_ineligible" })
    }
    // Reconcile the invoice associated with THIS checkout, not a newer renewal.
    const invoiceId =
      typeof session.invoice === "string"
        ? session.invoice
        : session.invoice?.id
    if (!invoiceId)
      return Response.json(
        { ok: false, error: "checkout_invoice_missing" },
        { status: 500 }
      )
    const invoice = await stripe.invoices.retrieve(invoiceId)
    const invoicePaymentId =
      typeof invoice.payment_intent === "string"
        ? invoice.payment_intent
        : invoice.payment_intent?.id
    if (!invoicePaymentId || invoice.status !== "paid") {
      return Response.json(
        { ok: false, error: "checkout_invoice_unpaid" },
        { status: 503 }
      )
    }
    const payment = await stripe.paymentIntents.retrieve(invoicePaymentId, {
      expand: ["latest_charge"],
    })
    const charge = payment.latest_charge
    if (
      charge &&
      typeof charge !== "string" &&
      (charge.refunded || charge.amount_refunded >= charge.amount)
    ) {
      const { error } = await supabase
        .from("macwall_licenses")
        .update({ status: "revoked" })
        .eq("license_key", licenseKey)
        .eq("stripe_checkout_session_id", session.id)
        .eq("source", "stripe")
      if (error)
        return Response.json(
          { ok: false, error: "refund_reconcile_failed" },
          { status: 500 }
        )
      return Response.json({ ok: true, skipped: "refunded" })
    }
    if (payment.status !== "succeeded")
      return Response.json(
        { ok: false, error: "payment_not_succeeded" },
        { status: 503 }
      )
    licenseUpdate.stripe_payment_intent_id = invoicePaymentId
  }

  // Retrieve current payment state: Stripe delivery order is not guaranteed.
  // A refund delivered before completion must never grant access.
  if (paymentIntentId) {
    const payment = await stripe.paymentIntents.retrieve(paymentIntentId, {
      expand: ["latest_charge"],
    })
    const charge = payment.latest_charge
    if (
      charge &&
      typeof charge !== "string" &&
      (charge.refunded || charge.amount_refunded >= charge.amount)
    ) {
      const { error } = await supabase
        .from("macwall_licenses")
        .update({ status: "revoked" })
        .eq("license_key", licenseKey)
        .eq("stripe_checkout_session_id", session.id)
        .eq("source", "stripe")
      if (error)
        return Response.json(
          { ok: false, error: "refund_reconcile_failed" },
          { status: 500 }
        )
      return Response.json({ ok: true, skipped: "refunded" })
    }
    if (payment.status !== "succeeded") {
      return Response.json(
        { ok: false, error: "payment_not_succeeded" },
        { status: 503 }
      )
    }
  }

  // Checkout writes the pending row after it hands out the Checkout URL. If
  // that write failed, the paid session would never find its license, so
  // write it now from this signed session. An existing row is left as is.
  const { error: pendingRowError } = await supabase
    .from("macwall_licenses")
    .upsert(
      {
        license_key: licenseKey,
        source: "stripe",
        status: "pending",
        stripe_checkout_session_id: session.id,
        plan_slug: planSlug,
        max_devices: maxDevices,
        billing_model: billingModel,
        customer_email: customerEmail,
        // Checkout normalized this; it lets the Mac that opened checkout
        // claim the license if the macwall://activate hand-off misses.
        ...(session.metadata?.visitor_id
          ? { checkout_visitor_id: session.metadata.visitor_id }
          : {}),
      },
      { onConflict: "license_key", ignoreDuplicates: true }
    )
  if (pendingRowError) {
    console.error(
      "[stripe-license-email] pending_license_write_failed",
      pendingRowError.message
    )
    return Response.json(
      { ok: false, error: "license_row_failed" },
      { status: 500 }
    )
  }

  const { data: activation, error: activationError } = await supabase.rpc(
    "activate_macwall_stripe_checkout",
    {
      p_license_key: licenseKey,
      p_checkout_session_id: session.id,
      p_update: licenseUpdate,
    }
  )
  if (activationError || activation !== "active") {
    if (!activationError && activation === "ineligible") {
      return Response.json({ ok: true, skipped: "ineligible_license" })
    }
    console.error(
      "[stripe-license-email] activation_failed",
      activationError?.message
    )
    return Response.json(
      { ok: false, error: "license_activation_failed" },
      { status: 500 }
    )
  }

  const { data: delivered, error: deliveryLookupError } = await supabase
    .from("macwall_stripe_license_emails")
    .select("id,delivery_status")
    .eq("license_key", licenseKey)
    .in("delivery_status", ["sent", "legacy_unknown"])
    .limit(1)
  if (deliveryLookupError)
    return Response.json(
      { ok: false, error: "delivery_lookup_failed" },
      { status: 500 }
    )
  if (delivered?.length)
    return Response.json({
      ok: true,
      skipped:
        delivered[0].delivery_status === "legacy_unknown"
          ? "historical_delivery_requires_reconciliation"
          : "already_emailed",
    })

  const { error: insErr } = await supabase
    .from("macwall_stripe_license_emails")
    .upsert(
      {
        webhook_event_id: args.event.id,
        checkout_session_id: session.id,
        license_key: licenseKey,
        customer_email: customerEmail,
        delivery_status: "pending",
        sent_at: null,
      },
      { onConflict: "webhook_event_id", ignoreDuplicates: true }
    )
  if (insErr)
    return Response.json(
      { ok: false, error: "delivery_ledger_failed" },
      { status: 500 }
    )

  const amount =
    typeof session.amount_total === "number" ? session.amount_total / 100 : null

  // A 100%-off code (creator or test key) still gets its key, but it is not
  // a sale: keep it out of ad-network conversions so it doesn't train the ads.
  const reports: Promise<unknown>[] = []
  if (session.amount_total !== 0) {
    reports.push(
      sendTikTokPurchase({
        email: customerEmail,
        checkoutSessionId: session.id,
        amount,
        currency: session.currency,
        metadata: session.metadata,
      })
    )

    reports.push(
      sendMetaPurchase({
        email: customerEmail,
        checkoutSessionId: session.id,
        amount,
        currency: session.currency,
        occurredAtMs: args.event.created * 1000,
        metadata: session.metadata,
      })
    )

    reports.push(
      sendOpenAiPurchase({
        email: customerEmail,
        checkoutSessionId: session.id,
        amountMinor:
          typeof session.amount_total === "number" ? session.amount_total : null,
        currency: session.currency,
        occurredAtMs: args.event.created * 1000,
        country: visitorCountry,
        metadata: session.metadata,
      })
    )

    reports.push(
      sendXPurchase({
        email: customerEmail,
        eventIdSeed: `stripe_${args.event.id}`,
      })
    )
  }
  // On the app install that opened checkout, so checkout → paid → activated
  // is one PostHog person (falls back to the email for website-only buyers).
  reports.push(
    sendPostHogPurchase({
      email: customerEmail,
      visitorId: session.metadata?.visitor_id || null,
      eventIdSeed: `stripe_checkout_${session.id}`,
      occurredAt: new Date(args.event.created * 1000),
      provider: "stripe",
      amount,
      currency: session.currency,
      promoCode: session.metadata?.promo_code || null,
      plan: session.metadata?.offer_slug || null,
      country: visitorCountry,
    })
  )
  // The buyer waits for the key, not for the ad networks: these run in the
  // background, and one that fails never fails the webhook.
  const reporting = Promise.allSettled(reports)
  const runtime = (globalThis as unknown as {
    EdgeRuntime?: { waitUntil?: (promise: Promise<unknown>) => void }
  }).EdgeRuntime
  if (runtime?.waitUntil) runtime.waitUntil(reporting)
  else await reporting

  const appName = Deno.env.get("APP_NAME")?.trim() || "MacWall"
  // The $5 friend coupon was retired (owner, 2026-12-12): new purchases get
  // none. Codes already sent still work at checkout until they expire.
  const friend = null
  const sent = await deliverLicenseEmail({
    resendKey,
    from,
    appName,
    to: customerEmail,
    licenseKey,
    maxDevices,
    friendLicense: bonusDevices > 0,
    friendCode: friend,
  })

  const { error: deliveryUpdateError } = await supabase
    .from("macwall_stripe_license_emails")
    .update({
      delivery_status: sent.ok ? "sent" : "failed",
      sent_at: sent.ok ? new Date().toISOString() : null,
      last_error: sent.ok ? null : sent.error,
    })
    .eq("webhook_event_id", args.event.id)
  if (deliveryUpdateError)
    return Response.json(
      { ok: false, error: "delivery_ledger_update_failed" },
      { status: 500 }
    )
  if (!sent.ok) {
    console.error(
      "[stripe-license-email] resend_failed",
      sent.status,
      sent.error
    )
    return Response.json(
      { ok: false, error: sent.error },
      { status: sent.retryable ? 503 : 502 }
    )
  }

  // The license is delivered; nothing below may fail the webhook.
  await scheduleAffiliateInviteEmail({
    supabase,
    resendKey,
    from,
    appName,
    to: customerEmail,
    licenseKey,
  })

  return Response.json({ ok: true, emailed_to: customerEmail })
}

/**
 * A delayed payment (crypto, bank debit) failed after the buyer finished
 * Checkout. The session is complete, so it never expires and recovery never
 * starts: tell the buyer now that nothing was charged and how to try again.
 * The license stays pending, which never verifies.
 */
async function handleAsyncPaymentFailed(args: {
  session: Stripe.Checkout.Session
  supabase: ReturnType<typeof createClient>
  resendKey: string
  from: string
}): Promise<Response> {
  const { session, supabase, resendKey, from } = args
  if (session.mode !== "payment" && session.mode !== "subscription") {
    return Response.json({ ok: true, skipped: "not_payment_checkout" })
  }
  if (session.payment_status === "paid") {
    return Response.json({ ok: true, skipped: "paid" })
  }
  const email = sessionCustomerEmail(session)
  if (!email) return Response.json({ ok: true, skipped: "no_email" })

  const licenseKey = licenseKeyFromSession(session)
  if (licenseKey) {
    const { data: license } = await supabase
      .from("macwall_licenses")
      .select("status")
      .eq("license_key", licenseKey)
      .maybeSingle()
    if (license?.status === "active") {
      return Response.json({ ok: true, skipped: "license_active" })
    }
  }

  const appName = Deno.env.get("APP_NAME")?.trim() || "MacWall"
  const mail = buildPaymentFailedEmail({
    appName,
    tryAgainHref: lifecycleCheckoutHref({
      offerSlug: session.metadata?.offer_slug ?? null,
      email,
      visitorId: session.metadata?.visitor_id ?? null,
      medium: "recovery",
      campaign: "async_payment_failed",
    }),
  })
  const sent = await sendResendEmail({
    resendKey,
    from,
    to: email,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    idempotencyKey: `payment-failed/${session.id}`,
  })
  if (!sent.ok) {
    console.error(
      "[stripe-license-email] payment_failed_email",
      sent.status,
      sent.error
    )
    return Response.json(
      { ok: false, error: sent.error },
      { status: sent.retryable ? 503 : 502 }
    )
  }
  return Response.json({ ok: true, payment_failed_emailed: true })
}

function buildPaymentFailedEmail(args: {
  appName: string
  tryAgainHref: string
}): { subject: string; html: string; text: string } {
  const { appName } = args
  const content = {
    subject: `Your ${appName} payment didn't go through`,
    preheader: "Nothing was charged. You can try again in a minute.",
    headline: "Your payment didn't go through",
    paragraphs: [
      `Your payment for ${appName} Pro failed after checkout, so nothing was charged and no license was issued.`,
      "You can try again with a card or another payment method.",
    ],
    button: { label: "Try again", href: args.tryAgainHref },
    note: "Already paid? Reply to this email and we'll sort it out.",
    reason: `You got this because you started buying ${appName} Pro.`,
  }
  const brand = {
    appName,
    siteUrl: siteBaseUrl(),
    logoUrl: logoUrl(),
    supportEmail: supportEmail(),
  }
  return {
    subject: content.subject,
    html: renderEmailHtml(content, brand),
    text: renderEmailText(content, brand),
  }
}

const LICENSE_KEY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

/** Same format as lib/license/generate-license-key.ts: MW-XXXX-XXXX-XXXX. */
function generateLicenseKey(): string {
  const segment = () => {
    const bytes = new Uint8Array(4)
    crypto.getRandomValues(bytes)
    return Array.from(
      bytes,
      (b) => LICENSE_KEY_ALPHABET[b % LICENSE_KEY_ALPHABET.length]
    ).join("")
  }
  return `MW-${segment()}-${segment()}-${segment()}`
}

/**
 * Above this, a paid manual invoice is not a MacWall license (the most a
 * license costs is $34.99) unless its metadata says how many Macs it covers.
 */
const MAX_LICENSE_INVOICE_CENTS = 5000

type InvoicePaymentRef = string | { id?: string } | null | undefined

/**
 * The PaymentIntent that paid an invoice. Webhook endpoints on API
 * 2025-03-31.basil or later send invoices without `payment_intent` (payments
 * moved to `invoice.payments`), so when the event has neither, the invoice is
 * fetched again: this function's Stripe SDK is pinned to an older API version,
 * which still returns `payment_intent`.
 */
async function invoicePaymentIntentId(
  stripe: Stripe,
  invoice: { id: string }
): Promise<string | null> {
  const fromInvoice = (value: unknown): string | null => {
    const inv = value as {
      payment_intent?: InvoicePaymentRef
      payments?: {
        data?: Array<{
          status?: string
          payment?: { payment_intent?: InvoicePaymentRef }
        }>
      }
    }
    const ref = (r: InvoicePaymentRef) =>
      typeof r === "string" ? r : (r?.id ?? null)
    const direct = ref(inv.payment_intent)
    if (direct) return direct
    for (const payment of inv.payments?.data ?? []) {
      if (payment.status && payment.status !== "paid") continue
      const id = ref(payment.payment?.payment_intent)
      if (id) return id
    }
    return null
  }
  return (
    fromInvoice(invoice) ||
    fromInvoice(await stripe.invoices.retrieve(invoice.id))
  )
}

/**
 * A hand-made invoice (Dashboard, billing_reason "manual") was paid. It has
 * no Checkout session and no license key, so mint a license for the
 * invoice's email and send it. The invoice Checkout makes for its own sale
 * looks the same and is skipped: the session says which is which. Invoice
 * metadata can set `max_devices`, or `macwall_license: "none"` for an invoice
 * that is not a license. Someone
 * who already owns an active license gets no second key; the log says so,
 * for a refund.
 *
 * The license carries the invoice's PaymentIntent, so refunding the invoice
 * revokes it, and goes through activate_macwall_stripe_checkout (keyed by the
 * invoice id) for the same refund check and lock as a Checkout purchase. Two
 * deliveries of the event that overlap end up with one key: the ledger row is
 * written first and both read back whichever one won.
 */
async function handleInvoicePaid(args: {
  event: Stripe.Event
  stripe: Stripe
  supabase: ReturnType<typeof createClient>
  resendKey: string
  from: string
}): Promise<Response> {
  const { event, stripe, supabase, resendKey, from } = args
  const invoice = event.data.object as Stripe.Invoice & {
    parent?: { subscription_details?: unknown } | null
  }

  if (
    invoice.billing_reason !== "manual" ||
    invoice.subscription ||
    invoice.parent?.subscription_details
  ) {
    return Response.json({ ok: true, skipped: "not_manual_invoice" })
  }
  const metadata = invoice.metadata ?? {}
  if (/^(none|no|skip|false)$/i.test(metadata.macwall_license?.trim() ?? "")) {
    return Response.json({ ok: true, skipped: "not_a_license" })
  }
  const amountPaid = invoice.amount_paid ?? 0
  if (invoice.status !== "paid" || amountPaid <= 0) {
    return Response.json({ ok: true, skipped: "not_paid" })
  }
  const metadataDevices = parseDeviceCount(metadata.max_devices)
  // Compare the license price, not VAT/GST on top of it (Stripe Tax).
  const amountBeforeTax = invoice.total_excluding_tax ?? amountPaid
  if (!metadataDevices && amountBeforeTax > MAX_LICENSE_INVOICE_CENTS) {
    console.error("[stripe-license-email] invoice_needs_review", invoice.id)
    return Response.json({ ok: true, skipped: "needs_owner_review" })
  }
  const email = invoice.customer_email?.trim().toLowerCase() || ""
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json(
      { ok: false, error: "no_customer_email" },
      { status: 422 }
    )
  }

  // The ledger row (keyed by invoice id) is written before the license, so
  // a retried event reuses the same key instead of minting another one.
  const { data: ledger, error: ledgerError } = await supabase
    .from("macwall_stripe_license_emails")
    .select("license_key,delivery_status")
    .eq("checkout_session_id", invoice.id)
    .order("webhook_event_id", { ascending: true })
    .limit(1)
  if (ledgerError) {
    return Response.json(
      { ok: false, error: "delivery_lookup_failed" },
      { status: 500 }
    )
  }
  const existing = ledger?.[0] as
    { license_key: string; delivery_status: string } | undefined
  if (
    existing &&
    (existing.delivery_status === "sent" ||
      existing.delivery_status === "legacy_unknown")
  ) {
    return Response.json({ ok: true, skipped: "already_emailed" })
  }

  // Without the PaymentIntent a refund could never revoke this license, so
  // don't mint until it is known; a 500 makes Stripe deliver the event again.
  // An invoice marked paid outside Stripe has no payment to refund.
  let paymentIntentId: string | null
  try {
    paymentIntentId = await invoicePaymentIntentId(stripe, invoice)
  } catch (error) {
    console.error(
      "[stripe-license-email] invoice_payment_lookup_failed",
      invoice.id,
      error instanceof Error ? error.message : "error"
    )
    return Response.json(
      { ok: false, error: "invoice_payment_lookup_failed" },
      { status: 500 }
    )
  }
  if (!paymentIntentId && !invoice.paid_out_of_band) {
    console.error("[stripe-license-email] invoice_payment_missing", invoice.id)
    return Response.json(
      { ok: false, error: "invoice_payment_missing" },
      { status: 500 }
    )
  }
  if (paymentIntentId) {
    // Checkout makes an invoice of its own for each sale, and Stripe calls it
    // "manual" too. Its license is minted and emailed by
    // checkout.session.completed: a second key here would be a duplicate. A
    // Checkout without a license key gets none there, so it goes on below.
    let checkoutLicenseKey: string
    try {
      const sessions = await stripe.checkout.sessions.list({
        payment_intent: paymentIntentId,
        limit: 1,
      })
      const session = sessions.data[0]
      checkoutLicenseKey = session ? licenseKeyFromSession(session) : ""
    } catch (error) {
      console.error(
        "[stripe-license-email] invoice_checkout_lookup_failed",
        invoice.id,
        error instanceof Error ? error.message : "error"
      )
      // Never guess: a 500 makes Stripe deliver the event again.
      return Response.json(
        { ok: false, error: "invoice_checkout_lookup_failed" },
        { status: 500 }
      )
    }
    if (checkoutLicenseKey) {
      return Response.json({ ok: true, skipped: "paid_through_checkout" })
    }

    // Refunded before this event arrived: never grant access.
    const payment = await stripe.paymentIntents.retrieve(paymentIntentId, {
      expand: ["latest_charge"],
    })
    const charge = payment.latest_charge
    if (
      charge &&
      typeof charge !== "string" &&
      (charge.refunded || charge.amount_refunded >= charge.amount)
    ) {
      return Response.json({ ok: true, skipped: "refunded" })
    }
    if (payment.status !== "succeeded") {
      return Response.json(
        { ok: false, error: "payment_not_succeeded" },
        { status: 503 }
      )
    }
  }

  // Asked only now: every Checkout sale has an invoice too, and logging those
  // buyers would hide a licensed buyer who really paid twice.
  if (!existing) {
    const { data: owned, error: ownedError } = await supabase
      .from("macwall_licenses")
      .select("license_key,customer_email")
      .ilike("customer_email", emailPattern(email))
      .eq("status", "active")
      .limit(5)
    if (ownedError) {
      return Response.json(
        { ok: false, error: "license_lookup_failed" },
        { status: 500 }
      )
    }
    const ownsLicense = (
      (owned ?? []) as { customer_email: string | null }[]
    ).some((row) => row.customer_email?.trim().toLowerCase() === email)
    if (ownsLicense) {
      console.error(
        "[stripe-license-email] invoice_paid_by_licensed_buyer",
        invoice.id
      )
      return Response.json({ ok: true, skipped: "already_licensed" })
    }
  }

  const maxDevices = metadataDevices ?? 3
  let licenseKey = existing?.license_key || ""

  if (!existing) {
    const { error } = await supabase
      .from("macwall_stripe_license_emails")
      .upsert(
        {
          webhook_event_id: event.id,
          checkout_session_id: invoice.id,
          license_key: generateLicenseKey(),
          customer_email: email,
          delivery_status: "pending",
          sent_at: null,
        },
        { onConflict: "webhook_event_id", ignoreDuplicates: true }
      )
    if (error) {
      return Response.json(
        { ok: false, error: "delivery_ledger_failed" },
        { status: 500 }
      )
    }
    // An overlapping delivery may have written its row first, and then ours
    // was dropped: read back the key that won, so there is only ever one.
    const { data: won, error: wonError } = await supabase
      .from("macwall_stripe_license_emails")
      .select("license_key,delivery_status")
      .eq("checkout_session_id", invoice.id)
      .order("webhook_event_id", { ascending: true })
      .limit(1)
    const winner = won?.[0] as { license_key?: string } | undefined
    if (wonError || !winner?.license_key) {
      return Response.json(
        { ok: false, error: "delivery_lookup_failed" },
        { status: 500 }
      )
    }
    licenseKey = winner.license_key
  }

  const { error: licenseError } = await supabase
    .from("macwall_licenses")
    .upsert(
      {
        license_key: licenseKey,
        source: "stripe",
        status: "pending",
        customer_email: email,
        stripe_checkout_session_id: invoice.id,
        stripe_payment_intent_id: paymentIntentId,
        plan_slug: maxDevices >= 5 ? "pro_plus" : "pro",
        max_devices: maxDevices,
        billing_model: "permanent",
      },
      { onConflict: "license_key", ignoreDuplicates: true }
    )
  if (licenseError) {
    console.error(
      "[stripe-license-email] invoice_license_insert",
      licenseError.message
    )
    return Response.json(
      { ok: false, error: "license_activation_failed" },
      { status: 500 }
    )
  }
  // Same activation as Checkout: locks on the PaymentIntent and refuses one
  // that was already refunded.
  const { data: activation, error: activationError } = await supabase.rpc(
    "activate_macwall_stripe_checkout",
    {
      p_license_key: licenseKey,
      p_checkout_session_id: invoice.id,
      p_update: {
        customer_email: email,
        stripe_payment_intent_id: paymentIntentId,
        plan_slug: maxDevices >= 5 ? "pro_plus" : "pro",
        max_devices: maxDevices,
        billing_model: "permanent",
      },
    }
  )
  if (!activationError && activation === "ineligible") {
    return Response.json({ ok: true, skipped: "ineligible_license" })
  }
  if (activationError || activation !== "active") {
    console.error(
      "[stripe-license-email] invoice_activation_failed",
      activationError?.message
    )
    return Response.json(
      { ok: false, error: "license_activation_failed" },
      { status: 500 }
    )
  }

  await cancelCheckoutRecovery(supabase, invoice.id, email)
  await cancelTrialEndedEmails(supabase, email)

  const appName = Deno.env.get("APP_NAME")?.trim() || "MacWall"
  const sent = await deliverLicenseEmail({
    resendKey,
    from,
    appName,
    to: email,
    licenseKey,
    maxDevices,
  })
  const { error: deliveryUpdateError } = await supabase
    .from("macwall_stripe_license_emails")
    .update({
      delivery_status: sent.ok ? "sent" : "failed",
      sent_at: sent.ok ? new Date().toISOString() : null,
      last_error: sent.ok ? null : sent.error,
    })
    .eq("checkout_session_id", invoice.id)
  if (deliveryUpdateError) {
    return Response.json(
      { ok: false, error: "delivery_ledger_update_failed" },
      { status: 500 }
    )
  }
  if (!sent.ok) {
    console.error(
      "[stripe-license-email] invoice_license_email",
      sent.status,
      sent.error
    )
    return Response.json(
      { ok: false, error: sent.error },
      { status: sent.retryable ? 503 : 502 }
    )
  }
  return Response.json({ ok: true, emailed_to: email, invoice: invoice.id })
}

/** How long after the license email the affiliate invite goes out. */
const AFFILIATE_INVITE_DELAY_MS = 90 * 60 * 1000

/**
 * Invites a new buyer to the affiliate program: share a link, earn a
 * commission on every sale it brings. Resend holds it for 90 minutes, so it
 * lands once they have set the app up. One per license (idempotency key), skipped for suppressed
 * addresses, and never fatal: a failure here only gets logged.
 */
async function scheduleAffiliateInviteEmail(args: {
  supabase: ReturnType<typeof createClient>
  resendKey: string
  from: string
  appName: string
  to: string
  licenseKey: string
}): Promise<void> {
  try {
    const email = args.to.trim().toLowerCase()
    const { data: suppressed, error } = await args.supabase.rpc(
      "macwall_email_suppressed",
      {
        p_email: email,
      }
    )
    if (error || suppressed === true) return

    const site = siteBaseUrl()
    const unsubscribe = await unsubscribeUrlsFor(email)
    const mail = buildLifecycleEmail("affiliate_invite", {
      appName: args.appName,
      siteUrl: site,
      logoUrl: logoUrl(),
      supportEmail: supportEmail(),
      postalAddress: postalAddress(),
      unsubscribeHref: unsubscribe?.page ?? null,
      checkoutHref: `${site}/affiliate?utm_source=email&utm_medium=customer&utm_campaign=affiliate_invite`,
    })
    const result = await sendMarketingEmail({
      resendKey: args.resendKey,
      // An offer, not a receipt: it goes out from the marketing sender.
      from: marketingFrom(args.from),
      to: email,
      mail,
      unsubscribeOneClick: unsubscribe?.oneClick ?? null,
      idempotencyKey: `affiliate-invite/${args.licenseKey}`,
      tags: [
        { name: "category", value: "customer" },
        { name: "step", value: "affiliate_invite" },
      ],
      scheduledAt: new Date(
        Date.now() + AFFILIATE_INVITE_DELAY_MS
      ).toISOString(),
    })
    if (!result.ok)
      console.error("[stripe-license-email] affiliate_invite_schedule_failed")
  } catch (error) {
    console.error(
      "[stripe-license-email] affiliate_invite_exception",
      error instanceof Error ? error.message : "error"
    )
  }
}

async function handleBackfillMissingLicenseEmails(args: {
  supabase: ReturnType<typeof createClient>
  resendKey: string
  from: string
  limit: number
}): Promise<Response> {
  const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
  const { data, error } = await args.supabase
    .from("macwall_licenses")
    .select(
      "license_key, customer_email, max_devices, stripe_checkout_session_id"
    )
    .eq("status", "active")
    .not("customer_email", "is", null)
    .gte("activated_at", since)
    .order("activated_at", { ascending: false })
    .limit(400)

  if (error) {
    return Response.json({ ok: false, error: error.message }, { status: 500 })
  }

  const licenses = (data ?? []) as Array<{
    license_key: string
    customer_email: string | null
    max_devices: number | null
    stripe_checkout_session_id: string | null
  }>
  const keys = licenses.map((row) => row.license_key)
  const { data: emailed, error: emailedError } = keys.length
    ? await args.supabase
        .from("macwall_stripe_license_emails")
        .select("license_key")
        .in("license_key", keys)
        .in("delivery_status", ["sent", "legacy_unknown"])
    : { data: [] as Array<{ license_key: string }>, error: null }
  if (emailedError)
    return Response.json(
      { ok: false, error: "delivery_lookup_failed" },
      { status: 500 }
    )

  const emailedSet = new Set((emailed ?? []).map((row) => row.license_key))
  const missing = licenses
    .flatMap((row) => {
      const customerEmail = row.customer_email?.trim()
      if (!customerEmail || emailedSet.has(row.license_key)) return []
      if (!/^[\x20-\x7E]+$/.test(customerEmail)) return []
      return [{ ...row, customerEmail }]
    })
    .slice(0, args.limit)

  const appName = Deno.env.get("APP_NAME")?.trim() || "MacWall"
  const results: Array<{ license_key: string; ok: boolean; error?: string }> =
    []

  for (let i = 0; i < missing.length; i++) {
    const row = missing[i]
    const licenseKey = row.license_key
    const customerEmail = row.customerEmail
    const maxDevices = parseDeviceCount(String(row.max_devices ?? "")) ?? 3
    const checkoutSessionId =
      row.stripe_checkout_session_id?.trim() || `backfill:${licenseKey}`

    const sent = await deliverLicenseEmail({
      resendKey: args.resendKey,
      from: args.from,
      appName,
      to: customerEmail,
      licenseKey,
      maxDevices,
      maxAttempts: 2,
    })
    if (!sent.ok) {
      results.push({ license_key: licenseKey, ok: false, error: sent.error })
      continue
    }

    const { error: insErr } = await args.supabase
      .from("macwall_stripe_license_emails")
      .insert({
        delivery_status: "sent",
        sent_at: new Date().toISOString(),
        webhook_event_id: `backfill:${licenseKey}`,
        checkout_session_id: checkoutSessionId,
        license_key: licenseKey,
        customer_email: customerEmail,
      })

    if (insErr && (insErr as { code?: string }).code !== "23505") {
      results.push({
        license_key: licenseKey,
        ok: false,
        error: insErr.message,
      })
      continue
    }

    results.push({ license_key: licenseKey, ok: true })
    if (i < missing.length - 1) await sleep(800)
  }

  return Response.json({
    ok: true,
    missing: missing.length,
    sent: results.filter((row) => row.ok).length,
    failed: results.filter((row) => !row.ok).length,
    results,
  })
}

async function handlePaymentFailed(args: {
  event: Stripe.Event
  stripe: Stripe
  supabase: ReturnType<typeof createClient>
}): Promise<Response> {
  const paymentIntent = args.event.data.object as Stripe.PaymentIntent

  // Checkout Sessions usually leave receipt_email null; the email is on the session.
  let email = paymentIntent.receipt_email?.trim() || null
  const reason = paymentIntent.last_payment_error?.message ?? "payment_failed"

  let checkoutSessionId: string | null = null
  let sessionOpen = false
  let licenseKey: string | null =
    paymentIntent.metadata?.license_key?.trim() || null

  try {
    const sessions = await args.stripe.checkout.sessions.list({
      payment_intent: paymentIntent.id,
      limit: 1,
    })
    const session = sessions.data[0]
    if (session) {
      checkoutSessionId = session.id
      sessionOpen = session.status === "open"
      if (!licenseKey) licenseKey = licenseKeyFromSession(session) || null
      if (!email) email = sessionCustomerEmail(session)
    }
  } catch (e) {
    console.error(
      "[stripe-license-email] payment_failed_session_lookup",
      e instanceof Error ? e.message : "error"
    )
  }

  if (!checkoutSessionId) {
    return Response.json({ ok: true, skipped: "no_checkout_session" })
  }

  // The buyer really tried to pay. Record it so that, if the session expires
  // unpaid, recovery treats it as a real attempt. No email now: they may
  // still retry and succeed on the same page.
  await markCheckoutOpened(args.supabase, checkoutSessionId)

  const expired = sessionOpen
    ? await expireAfterTooManyFailures({
        stripe: args.stripe,
        paymentIntentId: paymentIntent.id,
        checkoutSessionId,
      })
    : false

  return Response.json({
    ok: true,
    checkout_session_id: checkoutSessionId,
    marked_opened: true,
    failure: reason.slice(0, 120),
    ...(expired ? { expired_after_failures: true } : {}),
  })
}

/**
 * Card testers run ~10 stolen cards through one Checkout Session. With
 * CHECKOUT_MAX_FAILED_PAYMENTS set (off when unset; 6 leaves room for a real
 * buyer trying a few cards), the session is closed once that many charges
 * on it have failed, so the next card needs a new session, which the
 * create-session brakes can then refuse.
 */
async function expireAfterTooManyFailures(args: {
  stripe: Stripe
  paymentIntentId: string
  checkoutSessionId: string
}): Promise<boolean> {
  const limit = Number.parseInt(
    Deno.env.get("CHECKOUT_MAX_FAILED_PAYMENTS")?.trim() ?? "",
    10
  )
  if (!Number.isInteger(limit) || limit < 1) return false
  try {
    const charges = await args.stripe.charges.list({
      payment_intent: args.paymentIntentId,
      limit: 100,
    })
    const failed = charges.data.filter(
      (charge) => charge.status === "failed"
    ).length
    if (failed < limit) return false
    await args.stripe.checkout.sessions.expire(args.checkoutSessionId)
    console.error(
      "[stripe-license-email] session_expired_after_failures",
      args.checkoutSessionId,
      failed
    )
    return true
  } catch (e) {
    console.error(
      "[stripe-license-email] expire_after_failures",
      e instanceof Error ? e.message : "error"
    )
    return false
  }
}

async function handleCheckoutSessionCreated(args: {
  session: Stripe.Checkout.Session
  supabase: ReturnType<typeof createClient>
}): Promise<Response> {
  // Sessions are also created by hover prefetch, so creation says nothing
  // about intent. Recovery is decided when an opened session expires.
  return Response.json({
    ok: true,
    skipped: "created_not_tracked",
    id: args.session.id,
  })
}

async function handleCheckoutSessionExpired(args: {
  session: Stripe.Checkout.Session
  supabase: ReturnType<typeof createClient>
}): Promise<Response> {
  const { session, supabase } = args
  if (session.mode !== "payment" && session.mode !== "subscription") {
    return Response.json({ ok: true, skipped: "not_payment_checkout" })
  }
  if (session.payment_status === "paid") {
    return Response.json({ ok: true, skipped: "paid" })
  }
  const result = await enqueueRecoveryForExpiredSession({ supabase, session })
  return Response.json({
    ok: true,
    recovery_queued: result.queued,
    ...(result.skipped ? { skipped: result.skipped } : {}),
  })
}

const SUBSCRIPTION_ACTIVE_STATUSES = new Set(["active", "trialing"])

/**
 * Annual plans are only "working" while the Stripe subscription is active or
 * trialing. Any other status (past_due, unpaid, canceled, incomplete_expired,
 * paused) revokes access immediately: the license key stops verifying until
 * the customer renews and Stripe reports the subscription active again.
 */
async function handleSubscriptionStatusChange(args: {
  event: Stripe.Event
  subscription: Stripe.Subscription
  supabase: ReturnType<typeof createClient>
}): Promise<Response> {
  const { subscription, supabase } = args
  const licenseKey = subscription.metadata?.license_key?.trim() || null
  const isActive = SUBSCRIPTION_ACTIVE_STATUSES.has(subscription.status)

  let query = supabase
    .from("macwall_licenses")
    .update({
      status: isActive ? "active" : "expired",
      ...(isActive ? { activated_at: new Date().toISOString() } : {}),
    })
    .eq("billing_model", "annual")
    .in("status", ["active", "expired", "pending"])

  if (licenseKey) {
    query = query.eq("license_key", licenseKey)
  } else {
    query = query.eq("stripe_subscription_id", subscription.id)
  }

  const { data, error } = await query.select("license_key")

  if (error) {
    console.error(
      "[stripe-license-email] subscription_status_update_failed",
      error.message
    )
    return Response.json({ ok: false, error: error.message }, { status: 500 })
  }

  console.info(
    "[stripe-license-email] subscription_status_change",
    subscription.id,
    subscription.status,
    isActive ? "activated" : "expired",
    data?.map((row) => row.license_key).join(", ") || "no_match"
  )

  return Response.json({
    ok: true,
    subscription_status: subscription.status,
    license_status: isActive ? "active" : "expired",
    updated: data?.map((row) => row.license_key) ?? [],
    webhook_event_id: args.event.id,
  })
}

/** Stripe metadata key that marks a refund as a Reel payout. */
const REEL_REFUND_METADATA_KEY = "reel_refund"

function metadataMarksReelRefund(
  metadata: Stripe.Metadata | null | undefined
): boolean {
  const value = metadata?.[REEL_REFUND_METADATA_KEY]?.trim().toLowerCase()
  return Boolean(value) && value !== "false" && value !== "0" && value !== "no"
}

/**
 * The Reel refund program has ended; this stays so claims made before it
 * ended can still be paid without ending the license.
 *
 * A Reel payout gives the money back for a video and the buyer keeps Pro; a
 * real refund ends the license. Stripe can't tell them apart, so the payout is
 * marked by hand: `reel_refund = true` in the metadata of the payment (set in
 * the Dashboard before refunding) or of the refund itself (API refunds).
 *
 * If Stripe can't be read this answers false, so an unmarked or unreadable
 * refund is treated as a real one.
 */
async function isReelRefund(
  stripe: Stripe,
  charge: Stripe.Charge
): Promise<boolean> {
  if (metadataMarksReelRefund(charge.metadata)) return true
  try {
    const paymentIntentId =
      typeof charge.payment_intent === "string"
        ? charge.payment_intent
        : (charge.payment_intent?.id ?? null)
    if (paymentIntentId) {
      // Dashboard edits land on the payment, not on the charge in the event.
      const payment = await stripe.paymentIntents.retrieve(paymentIntentId)
      if (metadataMarksReelRefund(payment.metadata)) return true
    }
    const refunds = await stripe.refunds.list({ charge: charge.id, limit: 20 })
    return refunds.data.some((refund) =>
      metadataMarksReelRefund(refund.metadata)
    )
  } catch (error) {
    console.error(
      "[stripe-license-email] reel_refund_lookup_failed",
      error instanceof Error ? error.message : "error"
    )
    return false
  }
}

async function handleChargeRefunded(args: {
  event: Stripe.Event
  stripe: Stripe
  supabase: ReturnType<typeof createClient>
}): Promise<Response> {
  const charge = args.event.data.object as Stripe.Charge
  const paymentIntentId =
    typeof charge.payment_intent === "string"
      ? charge.payment_intent
      : (charge.payment_intent?.id ?? null)

  const isFullyRefunded =
    charge.refunded === true ||
    (typeof charge.amount === "number" &&
      typeof charge.amount_refunded === "number" &&
      charge.amount_refunded >= charge.amount)

  if (!isFullyRefunded) {
    return Response.json({ ok: true, skipped: "partial_refund" })
  }

  const licenseKeyFromMetadata = charge.metadata?.license_key?.trim() || null

  if (!paymentIntentId && !licenseKeyFromMetadata) {
    return Response.json({ ok: true, skipped: "no_lookup_key" })
  }
  // Money back for a video: the buyer keeps Pro, so nothing is revoked and
  // the payment is not recorded as refunded.
  if (await isReelRefund(args.stripe, charge)) {
    return Response.json({ ok: true, skipped: "reel_refund" })
  }
  const { data: revoked, error } = await args.supabase.rpc(
    "record_macwall_stripe_refund",
    {
      p_payment_intent_id: paymentIntentId,
      p_license_key: licenseKeyFromMetadata,
    }
  )
  if (error) {
    console.error("[stripe-license-email] revoke_failed", error.message)
    return Response.json(
      { ok: false, error: "refund_record_failed" },
      { status: 500 }
    )
  }
  return Response.json({ ok: true, revoked: revoked ?? 0 })
}

/**
 * A chargeback the buyer won. Stripe sends charge.dispute.* for a chargeback,
 * never charge.refunded, so before this a buyer who disputed the charge got
 * the money back from their bank and kept a working key. Only a lost dispute
 * revokes: one that is still open or that MacWall won leaves the key alone.
 * The payment is recorded as refunded, like a real refund, so a later
 * completion event can't activate the key again.
 */
async function handleChargeDisputeClosed(args: {
  event: Stripe.Event
  stripe: Stripe
  supabase: ReturnType<typeof createClient>
}): Promise<Response> {
  const dispute = args.event.data.object as Stripe.Dispute
  if (dispute.status !== "lost") {
    return Response.json({ ok: true, skipped: `dispute_${dispute.status}` })
  }

  let paymentIntentId =
    typeof dispute.payment_intent === "string"
      ? dispute.payment_intent
      : (dispute.payment_intent?.id ?? null)
  let licenseKeyFromMetadata: string | null = null
  const chargeRef = dispute.charge
  try {
    // The key and, for older charges, the payment id live on the charge.
    const charge =
      typeof chargeRef === "string"
        ? await args.stripe.charges.retrieve(chargeRef)
        : chargeRef
    licenseKeyFromMetadata = charge?.metadata?.license_key?.trim() || null
    if (!paymentIntentId && charge) {
      paymentIntentId =
        typeof charge.payment_intent === "string"
          ? charge.payment_intent
          : (charge.payment_intent?.id ?? null)
    }
  } catch (error) {
    console.error(
      "[stripe-license-email] dispute_charge_lookup_failed",
      error instanceof Error ? error.message : "error"
    )
    // Without a payment id there is nothing to match: a 500 makes Stripe retry.
    if (!paymentIntentId) {
      return Response.json(
        { ok: false, error: "dispute_lookup_failed" },
        { status: 500 }
      )
    }
  }

  if (!paymentIntentId && !licenseKeyFromMetadata) {
    return Response.json({ ok: true, skipped: "no_lookup_key" })
  }
  const { data: revoked, error } = await args.supabase.rpc(
    "record_macwall_stripe_refund",
    {
      p_payment_intent_id: paymentIntentId,
      p_license_key: licenseKeyFromMetadata,
    }
  )
  if (error) {
    console.error("[stripe-license-email] dispute_revoke_failed", error.message)
    return Response.json(
      { ok: false, error: "refund_record_failed" },
      { status: 500 }
    )
  }
  return Response.json({ ok: true, revoked: revoked ?? 0 })
}

/**
 * One place that routes each Stripe event. Crypto, bank debits and other
 * delayed methods complete the Checkout first and pay later: the license is
 * minted on checkout.session.async_payment_succeeded, through the same path
 * as an instant payment. Hand-made invoices are paid outside Checkout, so
 * invoice.paid mints their license.
 */
async function handleStripeEvent(args: {
  event: Stripe.Event
  stripe: Stripe
  supabase: ReturnType<typeof createClient>
  resendKey: string
  from: string
}): Promise<Response> {
  const { event, stripe, supabase, resendKey, from } = args

  if (event.type === "checkout.session.created") {
    const session = event.data.object as Stripe.Checkout.Session
    return handleCheckoutSessionCreated({ session, supabase })
  }

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const session = event.data.object as Stripe.Checkout.Session
    return handleCheckoutCompleted({
      event,
      stripe,
      session,
      supabase,
      resendKey,
      from,
    })
  }

  if (event.type === "checkout.session.async_payment_failed") {
    const session = event.data.object as Stripe.Checkout.Session
    return handleAsyncPaymentFailed({ session, supabase, resendKey, from })
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session
    return handleCheckoutSessionExpired({ session, supabase })
  }

  if (event.type === "invoice.paid") {
    return handleInvoicePaid({ event, stripe, supabase, resendKey, from })
  }

  if (event.type === "payment_intent.succeeded") {
    return Response.json({ ok: true, skipped: "payment_intent.succeeded" })
  }

  if (event.type === "payment_intent.payment_failed") {
    return handlePaymentFailed({ event, stripe, supabase })
  }

  if (event.type === "charge.refunded") {
    return handleChargeRefunded({ event, stripe, supabase })
  }

  if (event.type === "charge.dispute.closed") {
    return handleChargeDisputeClosed({ event, stripe, supabase })
  }

  if (
    event.type === "customer.subscription.updated" ||
    event.type === "customer.subscription.deleted"
  ) {
    const subscription = event.data.object as Stripe.Subscription
    return handleSubscriptionStatusChange({ event, subscription, supabase })
  }

  return Response.json({ ok: true, skipped: event.type })
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: { Allow: "POST, OPTIONS" },
    })
  }

  if (req.method !== "POST") {
    return new Response("POST webhooks only", { status: 405 })
  }

  const stripeSecret = Deno.env.get("STRIPE_SECRET_KEY")?.trim()
  const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET")?.trim()
  const supabaseUrl = Deno.env.get("SUPABASE_URL")
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
  const resendKey = Deno.env.get("RESEND_API_KEY")?.trim()
  const from = Deno.env.get("LICENSE_EMAIL_FROM")?.trim()

  if (
    req.headers.get("x-macwall-action")?.trim() === "backfill-license-emails"
  ) {
    if (!adminAuthorized(req)) {
      return Response.json(
        { ok: false, error: "unauthorized" },
        { status: 401 }
      )
    }
    if (!supabaseUrl || !supabaseServiceKey || !resendKey || !from) {
      return Response.json(
        { ok: false, error: "missing_config" },
        { status: 500 }
      )
    }
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    return handleBackfillMissingLicenseEmails({
      supabase,
      resendKey,
      from,
      limit: Math.min(
        5,
        Math.max(
          1,
          Number(new URL(req.url).searchParams.get("limit") || "3") || 3
        )
      ),
    })
  }

  if (req.headers.get("x-macwall-action")?.trim() === "resend-license-key") {
    if (!adminAuthorized(req)) {
      return Response.json({ ok: false, error: "unauthorized" }, { status: 401 })
    }
    if (!supabaseUrl || !supabaseServiceKey || !resendKey || !from) {
      return Response.json({ ok: false, error: "missing_config" }, { status: 500 })
    }
    const payload = (await req.json().catch(() => null)) as { license_id?: unknown } | null
    return handleResendLicenseKey({
      supabase: createClient(supabaseUrl, supabaseServiceKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      }),
      resendKey,
      from,
      licenseId: payload?.license_id,
    })
  }

  if (
    !stripeSecret ||
    !webhookSecret ||
    !supabaseUrl ||
    !supabaseServiceKey ||
    !resendKey ||
    !from
  ) {
    return Response.json(
      { ok: false, error: "missing_config" },
      { status: 500 }
    )
  }

  let stripe: Stripe
  try {
    stripe = new Stripe(stripeSecret)
  } catch (e) {
    const msg = e instanceof Error ? e.message : "stripe_init_failed"
    console.error("[stripe-license-email] stripe_init_failed", msg)
    return Response.json(
      { ok: false, error: "stripe_init_failed" },
      { status: 500 }
    )
  }

  const rawBody = await req.text()
  const signature = req.headers.get("stripe-signature")
  if (!signature) {
    return Response.json({ ok: false, error: "no_signature" }, { status: 401 })
  }

  let event: Stripe.Event
  try {
    event = await stripe.webhooks.constructEventAsync(
      rawBody,
      signature,
      webhookSecret
    )
  } catch {
    return Response.json(
      { ok: false, error: "invalid_signature" },
      { status: 401 }
    )
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  return handleStripeEvent({ event, stripe, supabase, resendKey, from })
})
