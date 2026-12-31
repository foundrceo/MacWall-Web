import assert from "node:assert/strict"
import test from "node:test"
import "./alias-hooks.mjs"
import { inert, loadClientModule } from "./client-harness.mjs"

const promos = await import("../lib/stripe/conversion-promos.ts")
const sale = await import("../lib/sale.shared.ts")
const offers = await import("../lib/license/offers.shared.ts")

const DURING_SALE = Date.parse("2026-12-29T12:00:00Z")

/** The session builder with Stripe replaced: `live` maps code -> percent off. */
async function openCheckout({
  promoCode,
  live = {},
  optionalItems = [],
  reject = () => null,
}) {
  const created = []
  const keys = []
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
        create: async (params, options) => {
          created.push(params)
          keys.push(options.idempotencyKey)
          const error = reject(params)
          if (error) throw error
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
            optionalItems,
          }),
        },
        "@/lib/stripe/checkout-email": {
          normalizeCheckoutVisitorId: () => null,
          resolveCheckoutCustomerEmail: async () => null,
        },
        "@/lib/stripe/checkout-shared": shared,
        "@/lib/stripe/conversion-promos": promos,
        "@/lib/sale.shared": sale,
        "@/lib/macwall-site": {
          macwall: { name: "MacWall", website: "https://macwall.app" },
          macwallFavicons: { android512: "/icon-512.png" },
        },
        "@/lib/stripe/server": { getStripe: () => stripe },
        "@/lib/stripe/tax": {
          checkoutTaxParams: () => ({ managed_payments: { enabled: true } }),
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
  return { result, created, keys }
}

async function checkout(promoCode, live) {
  const { result, created } = await openCheckout({ promoCode, live })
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

const BRANDING = {
  display_name: "MacWall",
  icon: { type: "url", url: "https://macwall.app/icon-512.png" },
}

test("Checkout opens with our icon and name, and the order is untouched", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: DURING_SALE })
  const { result, created } = await openCheckout({
    live: { HOLIDAY30: 30 },
    optionalItems: ["price_upgrade"],
  })
  assert.equal(result.ok, true)
  assert.equal(created.length, 1)
  const [session] = created
  // An icon alone: with a logo as well, Stripe would show the logo.
  assert.deepEqual(session.branding_settings, BRANDING)
  assert.deepEqual(session.line_items, [{ price: "price_1", quantity: 1 }])
  assert.deepEqual(session.optional_items, [
    { price: "price_upgrade", quantity: 1 },
  ])
  assert.deepEqual(session.discounts, [{ promotion_code: "promo_HOLIDAY30" }])
  assert.deepEqual(session.managed_payments, { enabled: true })
  assert.equal("adaptive_pricing" in session, false)
})

test("a branding refusal costs the icon, never the sale", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: DURING_SALE })
  t.mock.method(console, "error", () => {})
  const refused = Object.assign(new Error("Invalid URL"), {
    type: "StripeInvalidRequestError",
    param: "branding_settings[icon][url]",
  })
  const { result, created, keys } = await openCheckout({
    live: { HOLIDAY30: 30 },
    reject: (params) => (params.branding_settings ? refused : null),
  })
  assert.equal(result.ok, true)
  assert.equal(created.length, 2)
  const { branding_settings, ...order } = created[0]
  assert.deepEqual(branding_settings, BRANDING)
  assert.deepEqual(created[1], order)
  assert.notEqual(keys[0], keys[1])
})

test("any other Stripe error is reported once, not tried again", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: DURING_SALE })
  t.mock.method(console, "error", () => {})
  const { result, created } = await openCheckout({
    reject: () =>
      Object.assign(new Error("No such price"), {
        type: "StripeInvalidRequestError",
        param: "line_items[0][price]",
      }),
  })
  assert.equal(result.ok, false)
  assert.equal(created.length, 1)
})
