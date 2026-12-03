import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import type Stripe from "stripe"

import {
  CHECKOUT_BINDING_COOKIE,
  checkoutBindingMatches,
} from "@/lib/checkout/checkout-binding"

import {
  clientIpFromRequest,
  createInMemoryRateLimiter,
} from "@/lib/http/rate-limit"
import { isRecentPurchase } from "@/lib/analytics/purchase-dedupe"
import { isZeroDecimalCurrency } from "@/lib/pricing/money"
import { getStripe } from "@/lib/stripe/server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const checkRateLimit = createInMemoryRateLimiter({ max: 30, windowMs: 60_000 })

/**
 * Unix seconds the money cleared. The balance transaction appears when the
 * charge succeeds, so a bank debit counts from when it settled, days after the
 * session. Falls back to the charge, then the session ($0 orders have no charge).
 */
function paidAtSec(session: Stripe.Checkout.Session): number {
  const intent = session.payment_intent
  const charge =
    intent && typeof intent === "object" ? intent.latest_charge : null
  if (!charge || typeof charge !== "object") return session.created
  const balance = charge.balance_transaction
  return balance && typeof balance === "object" ? balance.created : charge.created
}

/**
 * Verifies a Stripe Checkout Session is paid before the client deep-links
 * a license key or fires purchase conversions.
 *
 * The key comes back only to the browser that started this checkout (its
 * checkout cookie matches the session's `checkout_binding`). Anyone else with
 * the session id learns only that it was paid, and the buyer gets the key by
 * email either way.
 *
 * Crypto and bank debits complete Checkout before the money settles
 * (status "complete", payment_status "unpaid"): that answers
 * `processing: true`, so /activate says the key is on its way instead of
 * "payment not completed".
 *
 * Prefer Adaptive Pricing presentment (what the customer paid) for ads value.
 * Fall back to integration currency (USD) when presentment is absent.
 */
export async function GET(request: Request) {
  const rate = checkRateLimit(clientIpFromRequest(request))
  if (rate.limited) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 })
  }

  const sessionId = new URL(request.url).searchParams.get("session_id")?.trim()
  if (!sessionId || !/^cs_[a-zA-Z0-9_]+$/.test(sessionId)) {
    return NextResponse.json({ error: "invalid_session" }, { status: 400 })
  }

  try {
    // When the money cleared (paidAtSec): a bank debit settles days after
    // the session was created.
    const session = await getStripe().checkout.sessions.retrieve(sessionId, {
      expand: ["payment_intent.latest_charge.balance_transaction"],
    })
    const paid = session.payment_status === "paid"

    if (!paid) {
      if (session.status === "complete" && session.payment_status === "unpaid") {
        return NextResponse.json({
          ok: true,
          paid: false,
          processing: true,
          status: session.status,
          paymentStatus: session.payment_status,
        })
      }
      return NextResponse.json(
        {
          ok: false,
          paid: false,
          error: "not_paid",
          status: session.status,
          paymentStatus: session.payment_status,
        },
        { status: 402 }
      )
    }

    const cookieStore = await cookies()
    const sameBrowser = checkoutBindingMatches(
      session.metadata?.checkout_binding,
      cookieStore.get(CHECKOUT_BINDING_COOKIE)?.value
    )
    const licenseKey = sameBrowser
      ? session.metadata?.license_key?.trim() || null
      : null
    const presentment = session.presentment_details
    const amountMinor =
      typeof presentment?.presentment_amount === "number"
        ? presentment.presentment_amount
        : session.amount_total
    const currency = (
      presentment?.presentment_currency ||
      session.currency ||
      "usd"
    ).toLowerCase()
    const amountMajor =
      typeof amountMinor === "number"
        ? isZeroDecimalCurrency(currency)
          ? amountMinor
          : amountMinor / 100
        : null

    return NextResponse.json({
      ok: true,
      paid: true,
      licenseKey,
      /** Minor units (cents / paise). Prefer presentment when Adaptive Pricing applied. */
      amountTotal: amountMinor,
      /** Major units ready for ads pixels (handles zero-decimal currencies). */
      amountMajor,
      currency: currency.toUpperCase(),
      offerSlug: session.metadata?.offer_slug ?? null,
      /**
       * False when the payment cleared more than 48 hours ago: a reopened
       * /activate is not a new sale, so it sends no purchase events.
       */
      recentPurchase: isRecentPurchase(paidAtSec(session), Date.now()),
    })
  } catch (error) {
    console.error(
      "[checkout/verify]",
      error instanceof Error ? error.message : "verify failed"
    )
    return NextResponse.json({ error: "verify_failed" }, { status: 502 })
  }
}
