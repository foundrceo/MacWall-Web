import "server-only"

import { after } from "next/server"
import type Stripe from "stripe"

import { pricingRegionForCountry } from "@/lib/pricing/ppp-regions"
import {
  catalogOfferForMacSeats,
  parseMacSeatOffer,
  quoteMacSeats,
} from "@/lib/pricing/mac-seats"
import { generateMacWallLicenseKey } from "@/lib/license/generate-license-key"
import {
  isIndiaDiscountEligible,
  licenseOfferFromSlug,
  licenseOfferPriceCents,
} from "@/lib/license/offers.shared"
import { checkoutPricesForOffer } from "@/lib/license/stripe-price-map"
import {
  normalizeCheckoutVisitorId,
  resolveCheckoutCustomerEmail,
} from "@/lib/stripe/checkout-email"
import {
  CHECKOUT_INTEGRATION_ID,
  checkoutErrorMessage,
  resolvePromotionCode,
  type CreateCheckoutResult,
  type ResolvedPromotionCode,
} from "@/lib/stripe/checkout-shared"
import {
  normalizeConversionPromo,
  parseOfferUntil,
} from "@/lib/stripe/conversion-promos"
import {
  activeSiteSale,
  checkoutSaleTimeZone,
  isSiteSaleCode,
} from "@/lib/sale.shared"
import { macwall, macwallFavicons } from "@/lib/macwall-site"
import { getStripe } from "@/lib/stripe/server"
import { checkoutTaxParams, inlineProductTaxCode } from "@/lib/stripe/tax"
import { getSupabaseAdmin } from "@/lib/supabase/admin"

export type CreateMacWallCheckoutInput = {
  country: string | null
  offerSlug?: string | null
  /** Legacy query parameter retained for old links. */
  planSlug?: string | null
  /** Affonso referral cookie propagated to Stripe metadata for attribution. */
  affonsoReferral?: string
  /** Host that initiated checkout: used for Stripe success/cancel redirects. */
  siteOrigin: string
  /** Optional Stripe Promotion Code (e.g. MAC10): allowlisted only. */
  promoCode?: string | null
  /**
   * IANA timezone from the buyer's browser. A sitewide sale ends at
   * midnight on that clock (`saleEndMs`). Missing it, India still ends at
   * Asia/Kolkata midnight.
   */
  timeZone?: string | null
  /** Unix seconds / ms / ISO. Timed 20/30 codes fall back to MAC10 after this. */
  offerUntil?: string | null
  /**
   * Known lead email (trial, recovery CTA, app). Prefills Stripe and enables
   * abandoned-checkout recovery even if they never type on the form.
   */
  customerEmail?: string | null
  /** Mac app / trial visitor id: used to look up macwall_trial_leads.email. */
  visitorId?: string | null
  /**
   * "click" when the buyer asked for Checkout (link, button, email, app).
   * "prefetch" when the session was warmed on hover; the page reports the
   * real click later via /api/checkout/opened. Only opened sessions can
   * trigger recovery email.
   */
  intent?: "click" | "prefetch"
  /**
   * TikTok match signals from the buyer's browser (ad consent only). The
   * Stripe webhook adds them to its Events API Purchase so TikTok can tie
   * the sale to the ad click.
   */
  tiktok?: {
    ttclid: string
    ttp: string
    ip: string
    userAgent: string
  } | null
  /**
   * Meta match signals from the buyer's browser (ad consent only). The
   * Stripe webhook adds them to its Conversions API Purchase.
   */
  meta?: {
    fbc: string
    fbp: string
    ip: string
    userAgent: string
  } | null
  /**
   * ChatGPT Ads match signals (ad consent only): the `__oppref` click id and
   * `__obref` browser id cookies. The Stripe webhook adds them to its
   * Conversions API `order_created`.
   */
  openai?: {
    oppref: string
    obref: string
    ip: string
    userAgent: string
  } | null
  /**
   * UTM values from the link that opened checkout (email buttons carry
   * them). Saved in Stripe metadata so each sale records which email or
   * campaign it came from.
   */
  utm?: CheckoutUtm | null
  /**
   * Hash of the browser's checkout cookie (lib/checkout/checkout-binding.ts).
   * verify-session returns the license key only to that browser.
   */
  browserBindingHash?: string | null
  /**
   * CrispStats anonymous visitor id (32 hex chars) from the buyer's browser.
   * CrispStats' Stripe webhook reads `crispstats_visitor_id` from the
   * Checkout Session metadata to attribute the sale to the visit.
   */
  crispstatsVisitorId?: string | null
}

export type CheckoutUtm = {
  source?: string
  medium?: string
  campaign?: string
  content?: string
}

/** Reads `utm_*` from a checkout link; null when it carries none. */
export function checkoutUtmFromParams(
  params: URLSearchParams
): CheckoutUtm | null {
  const clean = (key: string) =>
    (params.get(key) ?? "")
      .trim()
      .replace(/[^A-Za-z0-9_.-]/g, "_")
      .slice(0, 100)
  const utm = {
    source: clean("utm_source"),
    medium: clean("utm_medium"),
    campaign: clean("utm_campaign"),
    content: clean("utm_content"),
  }
  return utm.source || utm.medium || utm.campaign || utm.content ? utm : null
}

/** Stripe metadata values cap at 500 characters. */
function metadataValue(value: string | undefined): string {
  return (value ?? "").trim().slice(0, 500)
}

export type CreateMacWallCheckoutResult = CreateCheckoutResult

const CHECKOUT_SESSION_TTL_SECONDS = 60 * 60

/** Cents this code takes off `unitAmount`. Amount-off wins over percent-off. */
function discountCents(
  promo: ResolvedPromotionCode | null,
  unitAmount: number
): number {
  if (!promo || unitAmount <= 0) return 0
  if (promo.amountOff > 0) return Math.min(promo.amountOff, unitAmount)
  if (promo.percentOff > 0) {
    return Math.round((unitAmount * promo.percentOff) / 100)
  }
  return 0
}

/** The app icon on the live site: Stripe has to fetch it. Under its 512 KB cap. */
function checkoutIconUrl(): string {
  return `${macwall.website.replace(/\/+$/, "")}${macwallFavicons.android512}`
}

/**
 * The top of the Checkout page: the app icon with "MacWall" beside it. Given an
 * icon and no logo, Checkout shows the icon in place of the logo set for the
 * whole Stripe account, on our sessions only. Colours stay the account's.
 * @see https://docs.stripe.com/payments/checkout/customization/appearance
 */
function checkoutBranding() {
  return {
    display_name: macwall.name,
    icon: { type: "url" as const, url: checkoutIconUrl() },
  }
}

/** Stripe turned down the branding, not the order. */
function isBrandingRejection(error: unknown): boolean {
  const { type, param, message } = (error ?? {}) as {
    type?: string
    param?: string
    message?: string
  }
  return (
    type === "StripeInvalidRequestError" &&
    `${param ?? ""} ${message ?? ""}`.includes("branding_settings")
  )
}

/** Opens Checkout with our branding, or without it rather than lose the sale. */
async function createBrandedSession(
  stripe: Stripe,
  params: Stripe.Checkout.SessionCreateParams,
  idempotencyKey: string
): Promise<Stripe.Checkout.Session> {
  try {
    return await stripe.checkout.sessions.create(
      { ...params, branding_settings: checkoutBranding() },
      { idempotencyKey }
    )
  } catch (error) {
    if (!isBrandingRejection(error)) throw error
    console.error("[checkout] branding rejected, opening without it")
    // Another key: Stripe refuses one key with two sets of parameters.
    return stripe.checkout.sessions.create(params, {
      idempotencyKey: `${idempotencyKey}_plain`,
    })
  }
}

/**
 * What Checkout shows for a product made on the spot (every country outside
 * the US and India price steps, and custom Mac counts). The same icon and words
 * as the `macwall_pro` and `macwall_pro_plus` products in Stripe: change them
 * together.
 */
function inlineProductDisplay(macs: number) {
  return {
    description: `One license for ${macs} Macs. Every live wallpaper, most labeled 4K, and every future update. Live Lock Screen needs macOS 26 or later. Pay once, no subscription.`,
    images: [checkoutIconUrl()],
  }
}

function buildLineItems(params: {
  quote: ReturnType<typeof quoteMacSeats> | null
  catalog: Awaited<ReturnType<typeof checkoutPricesForOffer>> | null
  unitAmount: number
  maxDevices: number
  productName: string
}): Stripe.Checkout.SessionCreateParams.LineItem[] {
  const { quote, catalog, unitAmount, maxDevices, productName } = params
  if (!quote && catalog) {
    return catalog.lineItems.map((price) => ({ price, quantity: 1 }))
  }
  if (quote && catalogOfferForMacSeats(quote) && catalog) {
    return catalog.lineItems.map((price) => ({ price, quantity: 1 }))
  }
  return [
    {
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: unitAmount,
        product_data: {
          name: productName,
          ...inlineProductDisplay(maxDevices),
          metadata: { max_devices: String(maxDevices) },
          // Needed for Stripe Tax / Managed Payments; omitted while tax is off.
          ...(inlineProductTaxCode()
            ? { tax_code: inlineProductTaxCode() }
            : {}),
        },
      },
    },
  ]
}

/**
 * One-time Stripe Checkout Session for paid MacWall licenses.
 *
 * Omits `payment_method_types` so Dynamic Payment Methods apply.
 * Enables Adaptive Pricing so buyers pay in local currency.
 * Pro $12.99 / Pro+ $19.99 (India $4.99 / $7.99), each with a one-click
 * “more Macs” cross-sell (`optional_items`). The webhook counts Macs from
 * the paid line items, so an added add-on raises the license.
 */
export async function createMacWallCheckoutSession(
  input: CreateMacWallCheckoutInput
): Promise<CreateMacWallCheckoutResult> {
  try {
    const stripe = getStripe()
    const siteOrigin = input.siteOrigin.replace(/\/+$/, "")
    const rawOffer = input.offerSlug ?? input.planSlug
    const seatSelection = (rawOffer ?? "").startsWith("mac_seats")
      ? parseMacSeatOffer(rawOffer)
      : null
    if ((rawOffer ?? "").startsWith("mac_seats") && !seatSelection) {
      return {
        ok: false,
        error: "This pricing option is unavailable right now.",
        status: 400,
      }
    }
    const offer = seatSelection ? null : licenseOfferFromSlug(rawOffer)
    const detectedRegion = pricingRegionForCountry(input.country)
    const region =
      detectedRegion !== "default" &&
      (seatSelection || (offer && isIndiaDiscountEligible(offer.slug)))
        ? detectedRegion
        : "default"
    const quote = seatSelection
      ? quoteMacSeats(seatSelection.keys, seatSelection.extra, region)
      : null
    const unitAmount = quote
      ? quote.chargeCents
      : licenseOfferPriceCents(offer!, region)
    const maxDevices = quote ? quote.macs : offer!.maxDevices
    const planSlug = maxDevices >= 5 ? "pro_plus" : "pro"
    const billingModel = quote ? "permanent" : offer!.billingModel
    const offerSlug = quote
      ? `mac_seats_${quote.keys}_${quote.extra}`
      : offer!.slug
    const licenseKey = generateMacWallLicenseKey()
    const allowedPromo = normalizeConversionPromo(
      input.promoCode,
      parseOfferUntil(input.offerUntil)
    )
    // Independent lookups (two Stripe, one Supabase): run together so the
    // Function waits on the slowest, not the sum, before creating the session.
    // A running sitewide sale applies its code to every checkout; a code the
    // buyer brought (app / email ladder) wins only when it is bigger.
    // Once the sale has ended on this visitor's clock its code is dropped,
    // including from a sale email's link opened after the end.
    const sale = activeSiteSale(
      region,
      Date.now(),
      checkoutSaleTimeZone({
        timeZone: input.timeZone,
        country: input.country,
      })
    )
    const promoCode =
      isSiteSaleCode(allowedPromo) && allowedPromo !== sale?.code
        ? null
        : allowedPromo
    const catalogOffer = quote ? catalogOfferForMacSeats(quote) : offer!.slug
    const [checkoutPrices, requestedPromo, salePromo, customerEmail] =
      await Promise.all([
        !quote || catalogOffer
          ? checkoutPricesForOffer(stripe, catalogOffer ?? offer!.slug, region)
          : Promise.resolve(null),
        promoCode ? resolvePromotionCode(stripe, promoCode) : null,
        sale && sale.code !== promoCode
          ? resolvePromotionCode(stripe, sale.code)
          : null,
        resolveCheckoutCustomerEmail({
          email: input.customerEmail,
          visitorId: input.visitorId,
        }),
      ])
    const appliedPromo: ResolvedPromotionCode | null =
      salePromo &&
      discountCents(salePromo, unitAmount) >
        discountCents(requestedPromo, unitAmount)
        ? salePromo
        : requestedPromo
    const appliedPromoCode =
      appliedPromo && appliedPromo === salePromo ? sale?.code : promoCode
    const promotionCodeId = appliedPromo?.id ?? null
    const visitorId = normalizeCheckoutVisitorId(input.visitorId)
    const metadata = {
      license_key: licenseKey,
      source: "macwall",
      affonso_referral: input.affonsoReferral?.trim() || "",
      offer_slug: offerSlug,
      billing_model: billingModel,
      plan_slug: planSlug,
      // Base license only: the webhook adds any cross-sell Macs it finds
      // in the paid line items.
      max_devices: String(maxDevices),
      pricing_region: region,
      // Base license price in USD cents (all Prices are USD).
      unit_amount: String(unitAmount),
      currency: "usd",
      unit_amount_usd: String(unitAmount),
      visitor_country: input.country?.trim().toUpperCase() || "",
      ...(appliedPromoCode ? { promo_code: appliedPromoCode } : {}),
      ...(promotionCodeId ? { stripe_promotion_code_id: promotionCodeId } : {}),
      ...(customerEmail ? { customer_email: customerEmail } : {}),
      ...(visitorId ? { visitor_id: visitorId } : {}),
      checkout_intent: input.intent ?? "click",
      ...(input.browserBindingHash
        ? { checkout_binding: input.browserBindingHash }
        : {}),
      ...(input.utm?.source ? { utm_source: input.utm.source } : {}),
      ...(input.utm?.medium ? { utm_medium: input.utm.medium } : {}),
      ...(input.utm?.campaign ? { utm_campaign: input.utm.campaign } : {}),
      ...(input.utm?.content ? { utm_content: input.utm.content } : {}),
      ...(input.tiktok
        ? {
            tt_ttclid: metadataValue(input.tiktok.ttclid),
            tt_ttp: metadataValue(input.tiktok.ttp),
            tt_ip:
              input.tiktok.ip === "unknown"
                ? ""
                : metadataValue(input.tiktok.ip),
            tt_ua: metadataValue(input.tiktok.userAgent),
          }
        : {}),
      ...(input.meta
        ? {
            meta_fbc: metadataValue(input.meta.fbc),
            meta_fbp: metadataValue(input.meta.fbp),
            meta_ip:
              input.meta.ip === "unknown" ? "" : metadataValue(input.meta.ip),
            meta_ua: metadataValue(input.meta.userAgent),
          }
        : {}),
      ...(input.openai
        ? {
            oai_oppref: metadataValue(input.openai.oppref),
            oai_obref: metadataValue(input.openai.obref),
            oai_ip:
              input.openai.ip === "unknown"
                ? ""
                : metadataValue(input.openai.ip),
            oai_ua: metadataValue(input.openai.userAgent),
          }
        : {}),
    }

    // Critical path: Stripe only.
    // Idempotency key is per license key: retries of the same intent reuse the
    // session, a new click mints a new key and a new session.
    // Stripe forbids pairing `discounts` with `allow_promotion_codes`.
    // Annual is retired (normalized to permanent), so always payment mode.
    // The known email is NOT passed as customer_email: Stripe uses it (and a
    // saved Link profile) to guess the buyer's country, which can hide the
    // local-currency option (e.g. an India buyer seeing USD only). It stays in
    // metadata.customer_email, which recovery reads when a session expires.
    const session = await createBrandedSession(
      stripe,
      {
        mode: "payment",
        // Expire after 1 hour so abandonment (and recovery) is known quickly.
        expires_at:
          Math.floor(Date.now() / 1000) + CHECKOUT_SESSION_TTL_SECONDS,
        line_items: buildLineItems({
          quote,
          catalog: checkoutPrices,
          unitAmount,
          maxDevices,
          productName: quote
            ? `MacWall Pro (${quote.macs} Macs)`
            : maxDevices >= 5
              ? `MacWall Pro+ (${maxDevices} Macs)`
              : `MacWall Pro (${maxDevices} Macs)`,
        }),
        ...(!quote && checkoutPrices && checkoutPrices.optionalItems.length > 0
          ? {
              optional_items: checkoutPrices.optionalItems.map((price) => ({
                price,
                quantity: 1,
              })),
            }
          : {}),
        // No key in the URL (browser history, analytics referrers): /activate
        // reads it from the paid session through /api/checkout/verify-session.
        success_url: `${siteOrigin}/activate?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${siteOrigin}/pricing`,
        client_reference_id: licenseKey,
        locale: "auto",
        // Managed Payments rejects custom_text, including when the Stripe
        // account turns it on by default. The pricing page carries this copy.
        billing_address_collection: "auto",
        ...(promotionCodeId
          ? { discounts: [{ promotion_code: promotionCodeId }] }
          : { allow_promotion_codes: true }),
        // Adaptive Pricing plus tax: off, Stripe Tax, or Managed Payments
        // (Stripe as merchant of record). See lib/stripe/tax.ts.
        ...checkoutTaxParams(),
        integration_identifier: CHECKOUT_INTEGRATION_ID,
        // CrispStats fields go on the session only: `payment_intent.succeeded`
        // carrying the id would be a second record of the same charge.
        metadata: {
          ...metadata,
          product_name:
            planSlug === "pro_plus" ? "MacWall Pro+" : "MacWall Pro",
          ...(input.crispstatsVisitorId
            ? { crispstats_visitor_id: input.crispstatsVisitorId }
            : {}),
        },
        customer_creation: "always",
        payment_intent_data: { metadata },
      },
      `mw_checkout_${offerSlug}_${region}_${licenseKey}${
        promotionCodeId ? `_promo_${promotionCodeId}` : ""
      }`
    )

    if (!session.url) {
      return {
        ok: false,
        error: "Stripe did not return a checkout URL.",
        status: 502,
      }
    }

    after(async () => {
      const supabase = getSupabaseAdmin()
      const visitorCountry = input.country?.trim().toUpperCase() || null
      const licenseRow: Record<string, unknown> = {
        license_key: licenseKey,
        source: "stripe",
        status: "pending",
        plan_slug: planSlug,
        max_devices: maxDevices,
        billing_model: billingModel,
        stripe_checkout_session_id: session.id,
        ...(customerEmail ? { customer_email: customerEmail } : {}),
        ...(visitorCountry && /^[A-Z]{2}$/.test(visitorCountry)
          ? { visitor_country: visitorCountry }
          : {}),
        // The Mac that opened checkout: the app claims the paid license with it
        // when the browser's macwall://activate hand-off doesn't reach it.
        ...(visitorId ? { checkout_visitor_id: visitorId } : {}),
      }

      let { error: insertError } = await supabase
        .from("macwall_licenses")
        .insert(licenseRow)

      if (insertError?.message?.includes("checkout_visitor_id")) {
        delete licenseRow.checkout_visitor_id
        ;({ error: insertError } = await supabase
          .from("macwall_licenses")
          .insert(licenseRow))
      }

      if (insertError?.message?.includes("visitor_country")) {
        const withoutCountry = { ...licenseRow }
        delete withoutCountry.visitor_country
        ;({ error: insertError } = await supabase
          .from("macwall_licenses")
          .insert(withoutCountry))
      }

      if (insertError?.message?.includes("plan_slug")) {
        ;({ error: insertError } = await supabase
          .from("macwall_licenses")
          .insert({
            license_key: licenseKey,
            source: "stripe",
            status: "pending",
            stripe_checkout_session_id: session.id,
          }))
      }

      // Recovery is queued by the license webhook when an opened session
      // expires unpaid (checkout.session.expired), not here.
      if (insertError) {
        console.error("[checkout] license insert failed", insertError.message)
      }
    })

    return { ok: true, url: session.url, customerEmail }
  } catch (error) {
    console.error(
      "[checkout]",
      error instanceof Error ? error.message : "Checkout session failed."
    )
    return {
      ok: false,
      error: checkoutErrorMessage(error),
      status: 500,
    }
  }
}
