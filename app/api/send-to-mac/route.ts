import { cookies } from "next/headers"
import { after, NextResponse } from "next/server"

import { publicAdEventUrl } from "@/lib/analytics/ad-pixel-privacy"
import { sendMetaServerEvent } from "@/lib/analytics/meta-server"
import { META_CLICK_ID_COOKIE } from "@/lib/analytics/meta-shared"
import { sendTikTokServerEvent } from "@/lib/analytics/tiktok-server"
import { TIKTOK_CLICK_ID_COOKIE } from "@/lib/analytics/tiktok-shared"
import { trackSiteEvent } from "@/lib/analytics/track-server"
import { getCatalogSupabaseOrigin } from "@/lib/env/catalog-supabase"
import { readBoundedJson, RequestBodyError } from "@/lib/http/bounded-json"
import { consumePublicQuota, consumePublicSubjectQuota } from "@/lib/http/public-quota"
import {
  clientIpFromRequest,
  createInMemoryRateLimiter,
} from "@/lib/http/rate-limit"
import { getPublicWallpaperByDetailSlug } from "@/lib/public-catalog/fetch"
import { wallpaperDetailPath } from "@/lib/public-catalog/urls"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// Each request sends real email: keep it tight per IP and per address.
const checkIpLimit = createInMemoryRateLimiter({ max: 5, windowMs: 60 * 60_000 })

const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,24}$/i

/** The form makes this id so the browser Lead and this server Lead dedupe. */
const META_LEAD_EVENT_ID = /^send_to_mac_[0-9a-f-]{36}$/

const WALLPAPER_PATH = /^\/wallpaper\/[a-z0-9-]+\/([a-z0-9-]+)$/i

/** Ad campaign tags from the landing URL, for the site's own funnel numbers. */
function campaignTags(body: Record<string, unknown>): Record<string, string> {
  const tags: Record<string, string> = {}
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content"]) {
    const value = body[key]
    if (typeof value === "string" && value.trim()) {
      tags[key] = value.trim().slice(0, 128)
    }
  }
  return tags
}

/**
 * "Email me the link" for phones and Windows, which can't open the DMG. The
 * Supabase `send-to-mac` function sends it (it holds the Resend key and the
 * suppression checks) plus one reminder a day later.
 */
export async function POST(request: Request) {
  if (checkIpLimit(clientIpFromRequest(request)).limited) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 })
  }

  let body: {
    email?: unknown
    wallpaperPath?: unknown
    sessionId?: unknown
    metaEventId?: unknown
    [key: string]: unknown
  }
  try {
    body = await readBoundedJson(request, 4096)
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof RequestBodyError ? error.message : "invalid_json" },
      { status: error instanceof RequestBodyError ? error.status : 400 }
    )
  }
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
  if (!EMAIL.test(email) || email.length > 254) {
    return NextResponse.json({ ok: false, error: "invalid_email" }, { status: 400 })
  }

  const origin = getCatalogSupabaseOrigin()
  const secret = process.env.CRON_SECRET?.trim()
  if (!origin || !secret) {
    return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 })
  }

  // Shared counters survive cold starts and concurrent instances.
  try {
    if (!(await consumePublicQuota(request, "send_to_mac_ip", 5, 3600))) {
      return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 })
    }
    if (!(await consumePublicSubjectQuota(`email:${email}`, "send_to_mac_email", 3, 86400))) {
      return NextResponse.json({ ok: false, error: "too_many" }, { status: 429 })
    }
  } catch {
    return NextResponse.json({ ok: false, error: "temporarily_unavailable" }, { status: 503 })
  }

  // The email names the wallpaper, so its name and link come from the catalog,
  // not the caller. Unknown or unreadable: the email goes without that link.
  const slug =
    typeof body.wallpaperPath === "string"
      ? WALLPAPER_PATH.exec(body.wallpaperPath)?.[1]
      : undefined
  const wallpaper = slug
    ? await getPublicWallpaperByDetailSlug(slug).catch(() => null)
    : null

  const res = await fetch(`${origin}/functions/v1/send-to-mac`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-cron-secret": secret },
    signal: AbortSignal.timeout(15_000),
    body: JSON.stringify({
      email,
      wallpaperName: wallpaper?.name,
      wallpaperPath: wallpaper ? wallpaperDetailPath(wallpaper) : undefined,
    }),
  }).catch(() => null)

  if (!res?.ok) {
    return NextResponse.json({ ok: false, error: "send_failed" }, { status: 502 })
  }
  // The function answers 200 with `sent: false` when the address can't get mail.
  const result = (await res.json().catch(() => null)) as { sent?: boolean; reason?: string } | null
  if (result?.sent !== true) {
    return NextResponse.json(
      { ok: false, error: result?.reason === "undeliverable" ? "undeliverable" : "send_failed" },
      { status: 422 }
    )
  }

  const sessionId =
    typeof body.sessionId === "string" && body.sessionId.length <= 64 ? body.sessionId : null
  // Ad cookies exist only when ad consent allowed the pixels, same as checkout.
  const cookieStore = await cookies()
  const ttclid = cookieStore.get(TIKTOK_CLICK_ID_COOKIE)?.value?.trim() || ""
  const ttp = cookieStore.get("_ttp")?.value?.trim() || ""
  const fbc =
    cookieStore.get("_fbc")?.value?.trim() ||
    cookieStore.get(META_CLICK_ID_COOKIE)?.value?.trim() ||
    ""
  const fbp = cookieStore.get("_fbp")?.value?.trim() || ""
  const metaEventId =
    typeof body.metaEventId === "string" && META_LEAD_EVENT_ID.test(body.metaEventId)
      ? body.metaEventId
      : `send_to_mac_${crypto.randomUUID()}`
  // The form is also on /activate and /thank-you, whose address can hold the
  // buyer's license key.
  const pageUrl = publicAdEventUrl(request.headers.get("referer"))
  after(async () => {
    await trackSiteEvent({
      eventName: "send_to_mac_email",
      path: "/api/send-to-mac",
      userAgent: request.headers.get("user-agent"),
      sessionId,
      metadata: {
        has_wallpaper: typeof body.wallpaperPath === "string",
        ...campaignTags(body),
      },
    })
    // Meta ads run on phones, where nobody can install a Mac app: the sale
    // comes days later on the Mac, often inside the app. This Lead carries the
    // hashed email next to the ad click, so Meta can tie that later Purchase
    // (sent with the same hashed email) back to the ad, and has a phone-side
    // conversion to learn from.
    if (fbc || fbp) {
      const result = await sendMetaServerEvent({
        event: "Lead",
        eventId: metaEventId,
        eventSourceUrl: pageUrl,
        email,
        fbc: fbc || null,
        fbp: fbp || null,
        ip: clientIpFromRequest(request),
        userAgent: request.headers.get("user-agent")?.slice(0, 512) ?? null,
      })
      if (!result.ok) console.error("[send-to-mac] meta lead failed", result.error)
    }
    // The phone-side conversion TikTok ads optimise for: the buyer can't pay
    // until they're on their Mac, often days later on another device.
    if (ttclid || ttp) {
      await sendTikTokServerEvent({
        event: "CompleteRegistration",
        eventId: `send_to_mac_${crypto.randomUUID()}`,
        url: pageUrl,
        ip: clientIpFromRequest(request),
        userAgent: request.headers.get("user-agent")?.slice(0, 512) ?? null,
        email,
        sessionId,
        ttclid: ttclid || null,
        ttp: ttp || null,
      })
    }
  })

  return NextResponse.json({ ok: true })
}
