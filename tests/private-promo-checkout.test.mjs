import assert from "node:assert/strict"
import test from "node:test"
import "./alias-hooks.mjs"
import { inert, loadClientModule } from "./client-harness.mjs"

const promos = await import("../lib/stripe/conversion-promos.ts")
const sale = await import("../lib/sale.shared.ts")
const offers = await import("../lib/license/offers.shared.ts")

const DURING_SALE = Date.parse("2026-12-29T12:00:00Z")

/** The session builder with Stripe replaced: `live` maps code -> percent off. */
async function checkout(promoCode, live) {
  const created = []
  const stripe = {
    promotionCodes: {
      list: async ({ code }) => ({
        data:
          code in live
            ? [
                {
                  id: `promo_${code}`,
                  promotion: { coupon: { percent_off: live[code] } },
                },
              ]
            : [],
      }),
    },
    checkout: {
      sessions: {
        create: async (params) => {
          created.push(params)
          return { id: "cs_1", url: "https://checkout.stripe.com/c/pay/cs_1" }
        },
      },
    },
  }
  const shared = loadClientModule("lib/stripe/checkout-shared.ts", {
    modules: { "server-only": {}, "@/lib/stripe/server": {} },
  })
  const { createMacWallCheckoutSession } = loadClientModule(
    "lib/stripe/create-macwall-checkout-session.ts",
    {
      modules: {
        "server-only": {},
        "next/server": { after: () => {} },
        "@/lib/pricing/ppp-regions": {
          pricingRegionForCountry: () => "default",
        },
        "@/lib/pricing/mac-seats": inert,
        "@/lib/license/generate-license-key": {
          generateMacWallLicenseKey: () => "KEY",
        },
        "@/lib/license/offers.shared": offers,
        "@/lib/license/stripe-price-map": {
          checkoutPricesForOffer: async () => ({
            lineItems: ["price_1"],
            optionalItems: [],
          }),
        },
        "@/lib/stripe/checkout-email": {
          normalizeCheckoutVisitorId: () => null,
          resolveCheckoutCustomerEmail: async () => null,
        },
        "@/lib/stripe/checkout-shared": shared,
        "@/lib/stripe/conversion-promos": promos,
        "@/lib/sale.shared": sale,
        "@/lib/stripe/server": { getStripe: () => stripe },
        "@/lib/stripe/tax": {
          checkoutTaxParams: () => ({}),
          inlineProductTaxCode: () => null,
        },
        "@/lib/supabase/admin": inert,
      },
    }
  )
  const result = await createMacWallCheckoutSession({
    country: "US",
    offerSlug: "permanent",
    siteOrigin: "https://macwall.app",
    promoCode,
  })
  assert.equal(result.ok, true)
  return created[0].discounts?.[0].promotion_code
}

test("a private 100%-off code beats the running sale", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: DURING_SALE })
  const before = process.env.PRIVATE_PROMO_CODES
  t.after(() => {
    if (before === undefined) delete process.env.PRIVATE_PROMO_CODES
    else process.env.PRIVATE_PROMO_CODES = before
  })
  const live = { HOLIDAY30: 30, EXAMPLEFREE: 100 }

  delete process.env.PRIVATE_PROMO_CODES
  assert.equal(await checkout("EXAMPLEFREE", live), "promo_HOLIDAY30")

  process.env.PRIVATE_PROMO_CODES = "EXAMPLEFREE"
  assert.equal(await checkout("EXAMPLEFREE", live), "promo_EXAMPLEFREE")
  // Allowed here but not a live promotion code in Stripe: the sale applies.
  assert.equal(
    await checkout("EXAMPLEFREE", { HOLIDAY30: 30 }),
    "promo_HOLIDAY30"
  )
})
