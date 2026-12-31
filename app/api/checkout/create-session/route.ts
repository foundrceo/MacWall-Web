import { cookies } from "next/headers"
import { NextResponse } from "next/server"

import {
  COUNTRY_COOKIE,
  resolveVisitorCountry,
} from "@/lib/geo/resolve-visitor-country"
import { readBoundedJson } from "@/lib/http/bounded-json"
import {
  clientIpFromRequest,
  createInMemoryRateLimiter,
} from "@/lib/http/rate-limit"
import {
  isAutomationUserAgent,
  isLikelyBotUserAgent,
} from "@/lib/http/bot-user-agent"
import { META_CLICK_ID_COOKIE } from "@/lib/analytics/meta-shared"
import {
  OPENAI_BROWSER_ID_COOKIE,
  OPENAI_CLICK_ID_COOKIE,
} from "@/lib/analytics/openai-config"
import { TIKTOK_CLICK_ID_COOKIE } from "@/lib/analytics/tiktok-shared"
import { guardCheckoutRequest } from "@/lib/checkout/abuse-guard"
import {
  CHECKOUT_BINDING_COOKIE,
  CHECKOUT_BINDING_MAX_AGE_SEC,
  checkoutBindingHash,
  newCheckoutBinding,
  normalizeCheckoutBinding,
} from "@/lib/checkout/checkout-binding"
import { AFFONSO_REFERRAL_COOKIE } from "@/lib/macwall-affiliate"
import {
  CHECKOUT_LEAD_EMAIL_COOKIE,
  CHECKOUT_VISITOR_ID_COOKIE,
  normalizeCheckoutEmail,
  normalizeCheckoutVisitorId,
} from "@/lib/stripe/checkout-email"
import { resolveCheckoutSiteOrigin } from "@/lib/stripe/checkout-origin"
import {
  checkoutUtmFromParams,
  createMacWallCheckoutSession,
} from "@/lib/stripe/create-macwall-checkout-session"
import {
  CRISPSTATS_VISIT_COOKIE,
  normalizeCrispstatsVid,
  normalizeCrispstatsVisitorId,
} from "@/lib/analytics/crispstats"
import { lookUpCrispstatsVisitorId } from "@/lib/analytics/crispstats-server"
import { SALE_TIME_ZONE_COOKIE } from "@/lib/sale.shared"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/** Cheap per-instance brake against Stripe session / pending-license spam. */
const checkCheckoutRateLimit = createInMemoryRateLimiter({
  max: 30,
  windowMs: 60_000,
})

/** Several times what the page sends, Turnstile token included. */
const MAX_BODY_BYTES = 8192

const LEAD_COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 30

/** Runs the Turnstile check for a GET checkout link, then opens Checkout. */
const CHECKOUT_CONTINUE_PATH = "/checkout/continue"

type CheckoutLeadInput = {
  email: string | null
  visitorId: string | null
  /** CrispStats anonymous visitor id from the page itself, when it had one. */
  crispstatsVisitorId?: string | null
  /** The browser's persistent CrispStats id (consent only), for the lookup. */
  crispstatsVid?: string | null
}

function readLeadFromSearchParams(url: URL): CheckoutLeadInput {
  return {
    email: url.searchParams.get("email"),
    visitorId:
      url.searchParams.get("visitor_id") || url.searchParams.get("visitorId"),
  }
}

/**
 * Only an email this request brought: one the server looked up by visitor_id
 * must not reach the browser.
 */
function attachLeadCookies(
  response: NextResponse,
  email: string | null | undefined,
  visitorId: string | null | undefined
) {
  const secure = process.env.NODE_ENV === "production"
  const normalizedEmail = normalizeCheckoutEmail(email)
  if (normalizedEmail) {
    response.cookies.set(CHECKOUT_LEAD_EMAIL_COOKIE, normalizedEmail, {
      path: "/",
      maxAge: LEAD_COOKIE_MAX_AGE_SEC,
      sameSite: "lax",
      secure,
      httpOnly: false,
    })
  }
  const normalizedVisitor = normalizeCheckoutVisitorId(visitorId)
  if (normalizedVisitor) {
    response.cookies.set(CHECKOUT_VISITOR_ID_COOKIE, normalizedVisitor, {
      path: "/",
      maxAge: LEAD_COOKIE_MAX_AGE_SEC,
      sameSite: "lax",
      secure,
      httpOnly: false,
    })
  }
}

/** This browser's checkout cookie, or a new one to set on the response. */
async function browserBinding(): Promise<{ value: string; isNew: boolean }> {
  const cookieStore = await cookies()
  const existing = normalizeCheckoutBinding(
    cookieStore.get(CHECKOUT_BINDING_COOKIE)?.value
  )
  return existing
    ? { value: existing, isNew: false }
    : { value: newCheckoutBinding(), isNew: true }
}

function attachBindingCookie(
  response: NextResponse,
  binding: { value: string; isNew: boolean }
) {
  if (!binding.isNew) return
  response.cookies.set(CHECKOUT_BINDING_COOKIE, binding.value, {
    path: "/",
    maxAge: CHECKOUT_BINDING_MAX_AGE_SEC,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
  })
}

async function startCheckout(
  request: Request,
  offerSlug: string | null,
  planSlug: string | null,
  promoCode: string | null,
  offerUntil: string | null,
  lead: CheckoutLeadInput,
  intent: "click" | "prefetch" = "click",
  turnstileToken: string | null = null,
  binding: string | null = null,
  timeZone: string | null = null
) {
  const rate = checkCheckoutRateLimit(clientIpFromRequest(request))
  if (rate.limited) {
    return {
      ok: false as const,
      error: "Too many checkout attempts. Please wait a moment.",
      status: 429,
    }
  }

  const cookieStore = await cookies()
  // Who CrispStats credits the sale to: the visitor the page named, else the
  // visit this browser downloaded the App in, else whoever was on the site
  // from this address today. Started here, so it runs beside the checks below.
  const crispstatsVisitor = Promise.resolve(
    normalizeCrispstatsVisitorId(lead.crispstatsVisitorId) ||
      normalizeCrispstatsVisitorId(
        cookieStore.get(CRISPSTATS_VISIT_COOKIE)?.value
      ) ||
      lookUpCrispstatsVisitorId(
        request,
        normalizeCrispstatsVid(lead.crispstatsVid)
      )
  )
  const visitorId =
    lead.visitorId || cookieStore.get(CHECKOUT_VISITOR_ID_COOKIE)?.value || null

  // Card-testing brakes (shared quotas, Turnstile); off unless configured.
  const guard = await guardCheckoutRequest({
    request,
    visitorId,
    turnstileToken,
  })
  if (!guard.ok) {
    return {
      ok: false as const,
      error: guard.error,
      status: guard.status,
      siteKey: guard.status === 428 ? guard.siteKey : null,
    }
  }

  const affonsoReferral =
    cookieStore.get(AFFONSO_REFERRAL_COOKIE)?.value?.trim().slice(0, 255) || ""
  // Geo headers, cookie, then language first; the IP lookup only
  // runs when all of those are missing, so an unknown country never falls
  // back to the global price for an India visitor.
  const country = await resolveVisitorCountry({
    headers: request.headers,
    cookieCountry: cookieStore.get(COUNTRY_COOKIE)?.value,
  })

  const email =
    lead.email || cookieStore.get(CHECKOUT_LEAD_EMAIL_COOKIE)?.value || null

  // Both cookies exist only when ad consent allowed the pixel, so a
  // non-consenting visitor sends no TikTok match data.
  const ttclid = cookieStore.get(TIKTOK_CLICK_ID_COOKIE)?.value?.trim() || ""
  const ttp = cookieStore.get("_ttp")?.value?.trim() || ""
  const tiktok =
    ttclid || ttp
      ? {
          ttclid,
          ttp,
          ip: clientIpFromRequest(request),
          userAgent: request.headers.get("user-agent") || "",
        }
      : null

  // Present only when the pixel or the ad click wrote them, so a
  // non-consenting visitor sends no Meta match data.
  const fbc =
    cookieStore.get("_fbc")?.value?.trim() ||
    cookieStore.get(META_CLICK_ID_COOKIE)?.value?.trim() ||
    ""
  const fbp = cookieStore.get("_fbp")?.value?.trim() || ""
  const meta =
    fbc || fbp
      ? {
          fbc,
          fbp,
          ip: clientIpFromRequest(request),
          userAgent: request.headers.get("user-agent") || "",
        }
      : null

  // Written by the ChatGPT Ads pixel, which only loads with ad consent.
  const oppref = cookieStore.get(OPENAI_CLICK_ID_COOKIE)?.value?.trim() || ""
  const obref = cookieStore.get(OPENAI_BROWSER_ID_COOKIE)?.value?.trim() || ""
  const openai =
    oppref || obref
      ? {
          oppref,
          obref,
          ip: clientIpFromRequest(request),
          userAgent: request.headers.get("user-agent") || "",
        }
      : null

  return createMacWallCheckoutSession({
    country,
    offerSlug,
    planSlug,
    promoCode,
    offerUntil,
    timeZone:
      timeZone || cookieStore.get(SALE_TIME_ZONE_COOKIE)?.value || null,
    affonsoReferral,
    siteOrigin: resolveCheckoutSiteOrigin(request.url),
    customerEmail: email,
    visitorId,
    intent,
    tiktok,
    meta,
    openai,
    // Email buttons carry utm_*; keep them on the sale.
    utm: checkoutUtmFromParams(new URL(request.url).searchParams),
    browserBindingHash: binding ? checkoutBindingHash(binding) : null,
    crispstatsVisitorId: await crispstatsVisitor,
  })
}

/**
 * Crawlers, link checkers and browser prefetches follow buy links too. Each
 * would mint a Stripe session and a pending license row, so send them to
 * /pricing instead.
 */
function isNonHumanCheckoutRequest(request: Request): boolean {
  const purpose =
    request.headers.get("sec-purpose") || request.headers.get("purpose") || ""
  if (/prefetch|prerender/i.test(purpose)) return true
  return isLikelyBotUserAgent(request.headers.get("user-agent"))
}

function pricingRedirect(request: Request) {
  const origin = resolveCheckoutSiteOrigin(request.url)
  return NextResponse.redirect(new URL("/pricing", origin), 303)
}

/** Link checkers send HEAD; answer without creating a session. */
export function HEAD(request: Request) {
  return pricingRedirect(request)
}

/** Redirects straight to Stripe Checkout. Paid one-time licenses only. */
export async function GET(request: Request) {
  if (isNonHumanCheckoutRequest(request)) return pricingRedirect(request)

  const url = new URL(request.url)
  const offerSlug = url.searchParams.get("offer")
  const planSlug = url.searchParams.get("plan")
  const promoCode = url.searchParams.get("promo")
  const offerUntil = url.searchParams.get("until")
  const timeZone = url.searchParams.get("tz")
  const lead = readLeadFromSearchParams(url)
  const binding = await browserBinding()

  const result = await startCheckout(
    request,
    offerSlug,
    planSlug,
    promoCode,
    offerUntil,
    lead,
    "click",
    null,
    binding.value,
    timeZone
  )

  if (!result.ok) {
    const origin = resolveCheckoutSiteOrigin(request.url)
    if (result.status === 428) {
      // A redirect can't show the Turnstile check. The app's Buy button and
      // every email link land here, so hand the same link (offer, promo,
      // until, email, visitor_id, utm_*) to a page that runs the check and
      // then opens Checkout.
      const resume = new URL(CHECKOUT_CONTINUE_PATH, origin)
      resume.search = url.search
      return NextResponse.redirect(resume, 303)
    }
    const pricing = new URL("/pricing", origin)
    pricing.searchParams.set("checkout_error", result.error.slice(0, 120))
    return NextResponse.redirect(pricing)
  }

  const response = NextResponse.redirect(result.url, 303)
  attachLeadCookies(response, lead.email, lead.visitorId)
  attachBindingCookie(response, binding)
  return response
}

export async function POST(request: Request) {
  // Sent by our own page JS, so only refuse unmistakable automation here.
  if (isAutomationUserAgent(request.headers.get("user-agent"))) {
    return NextResponse.json(
      { error: "Checkout unavailable." },
      { status: 403 }
    )
  }

  let offerSlug: string | null = null
  let planSlug: string | null = null
  let promoCode: string | null = null
  let offerUntil: string | null = null
  let timeZone: string | null = null
  let email: string | null = null
  let visitorId: string | null = null
  let crispstatsVisitorId: string | null = null
  let crispstatsVid: string | null = null
  // POST is how the site warms a session on hover; the real click is
  // reported separately, so default to "prefetch".
  let intent: "click" | "prefetch" = "prefetch"
  let turnstileToken: string | null = null
  try {
    const body = await readBoundedJson<{
      offer?: string
      plan?: string
      promo?: string
      until?: string
      tz?: string
      email?: string
      visitor_id?: string
      visitorId?: string
      crispstats_visitor_id?: string
      crispstats_vid?: string
      intent?: string
      turnstile_token?: string
    }>(request, MAX_BODY_BYTES)
    offerSlug = body.offer?.trim() || null
    planSlug = body.plan?.trim() || null
    promoCode = body.promo?.trim() || null
    offerUntil = body.until?.trim() || null
    timeZone = body.tz?.trim() || null
    email = body.email?.trim() || null
    visitorId = body.visitor_id?.trim() || body.visitorId?.trim() || null
    crispstatsVisitorId = body.crispstats_visitor_id?.trim() || null
    crispstatsVid = body.crispstats_vid?.trim() || null
    intent = body.intent === "click" ? "click" : "prefetch"
    turnstileToken =
      typeof body.turnstile_token === "string"
        ? body.turnstile_token.trim().slice(0, 2048) || null
        : null
  } catch {
    offerSlug = null
    planSlug = null
    promoCode = null
    offerUntil = null
    timeZone = null
    email = null
    visitorId = null
  }

  // GET-style query params still work on POST (email CTAs, app deep links).
  const url = new URL(request.url)
  const fromQuery = readLeadFromSearchParams(url)
  if (!email) email = fromQuery.email
  if (!visitorId) visitorId = fromQuery.visitorId
  if (!offerSlug) offerSlug = url.searchParams.get("offer")
  if (!planSlug) planSlug = url.searchParams.get("plan")
  if (!promoCode) promoCode = url.searchParams.get("promo")
  if (!offerUntil) offerUntil = url.searchParams.get("until")
  if (!timeZone) timeZone = url.searchParams.get("tz")

  const binding = await browserBinding()
  const result = await startCheckout(
    request,
    offerSlug,
    planSlug,
    promoCode,
    offerUntil,
    { email, visitorId, crispstatsVisitorId, crispstatsVid },
    intent,
    turnstileToken,
    binding.value,
    timeZone
  )

  if (!result.ok) {
    // 428: the page shows a Turnstile check and sends its token back.
    const siteKey = "siteKey" in result ? result.siteKey : null
    return NextResponse.json(
      {
        error: result.error,
        ...(siteKey ? { challenge: "turnstile", site_key: siteKey } : {}),
      },
      { status: result.status }
    )
  }

  const response = NextResponse.json({ url: result.url })
  attachLeadCookies(response, email, visitorId)
  attachBindingCookie(response, binding)
  return response
}
