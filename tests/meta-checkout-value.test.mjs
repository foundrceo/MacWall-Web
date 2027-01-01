import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"
import { inert, loadClientModule, mount } from "./client-harness.mjs"

const { checkoutValueUsd } = await import("../lib/analytics/checkout-value.ts")
const { buildMarketingPricingFromLocalized } =
  await import("../lib/pricing/marketing-pricing.ts")
const { quoteMacSeats } = await import("../lib/pricing/mac-seats.ts")

// Nothing here may reach an ad network.
globalThis.fetch = async (url) => {
  throw new Error(`a test tried to reach ${url}`)
}

const DURING_SALE = Date.parse("2026-12-28T12:00:00Z")
const NO_SALE = Date.parse("2027-02-01T12:00:00Z")
const pricingIn = (country, now) =>
  buildMarketingPricingFromLocalized(
    { country, permanentLocal: null, proPlusLocal: null },
    now
  )
const offer = (slug, promo = null) => ({ offer: slug, promo })

test("the value is the price the visitor sees, in and out of a sale", () => {
  for (const [country, now, expected] of [
    ["US", NO_SALE, 12.99],
    ["US", DURING_SALE, 9.09],
    ["IN", NO_SALE, 4.99],
    ["IN", DURING_SALE, 3.49],
  ]) {
    const pricing = pricingIn(country, now)
    const value = checkoutValueUsd(offer("permanent"), pricing)
    assert.equal(value, expected, `${country} ${now}`)
    assert.equal(`$${value.toFixed(2)}`, pricing.permanentPrice)
  }
})

test("bigger licenses send their own price", () => {
  const us = pricingIn("US", NO_SALE)
  assert.equal(checkoutValueUsd(offer("permanent_5"), us), 19.99)
  assert.equal(checkoutValueUsd(offer("mac_seats_1_2"), us), 19.99)
  assert.equal(checkoutValueUsd(offer("mac_seats_1_7"), us), 34.99)
  assert.equal(
    checkoutValueUsd(offer("mac_seats_1_96"), us),
    quoteMacSeats(1, 96, "default").chargeCents / 100
  )
})

test("no value when the page can't know the price", () => {
  const us = pricingIn("US", NO_SALE)
  assert.equal(checkoutValueUsd(null, us), null)
  assert.equal(checkoutValueUsd(offer("permanent", "SYNTHETIC"), us), null)
  assert.equal(checkoutValueUsd(offer("mac_seats_9_9"), us), null)
  assert.equal(
    checkoutValueUsd(offer("permanent"), pricingIn(null, NO_SALE)),
    null
  )
})

/** The real buy button and Meta client; `fbq` only records. */
function press({ href, pricing, state = "allowed" }) {
  const sent = []
  const window = {
    fbq: (...args) => sent.push(args),
    location: {
      href: "https://macwall.app/pricing",
      pathname: "/pricing",
      search: "",
      assign() {},
    },
    setTimeout,
    addEventListener() {},
    removeEventListener() {},
  }
  const meta = loadClientModule("lib/analytics/meta-client.ts", {
    modules: {
      "@/lib/analytics/ad-pixel-privacy": loadClientModule(
        "lib/analytics/ad-pixel-privacy.ts"
      ),
      "@/lib/consent/consent-client": { adPixelState: () => state },
      "@/lib/analytics/meta-shared": loadClientModule(
        "lib/analytics/meta-shared.ts",
        {
          modules: {
            "@/lib/license/offers.shared": {
              LICENSE_OFFERS: { permanent: { usdCents: 1299 } },
            },
            "@/lib/macwall-site": { macwall: { name: "MacWall" } },
          },
        }
      ),
    },
    globals: { window },
  })
  const { TrackedLink } = loadClientModule(
    "components/analytics/tracked-link.tsx",
    {
      modules: {
        "next/link": { __esModule: true, default: "next-link" },
        "@/components/pricing/pricing-context.client": {
          useMarketingPricing: () => pricing,
        },
        "@/lib/analytics/checkout-value": { checkoutValueUsd },
        "@/lib/analytics/client": inert,
        "@/lib/analytics/marketing-attribution": {
          withMarketingAttribution: (value) => value,
        },
        "@/lib/install-guide-event": inert,
        "@/lib/analytics/meta-client": meta,
        "@/lib/analytics/retargeting": inert,
        "@/lib/analytics/openai-client": inert,
        "@/lib/analytics/tiktok-client": inert,
        "@/lib/checkout/prefetch-checkout": {
          parseCheckoutHrefParams: (value) => {
            const query = new URL(value, "https://macwall.app").searchParams
            return { offer: query.get("offer"), promo: query.get("promo") }
          },
          waitForPrefetchedCheckoutUrl: () => new Promise(() => {}),
        },
        "@/lib/checkout/checkout-session-client": inert,
      },
      globals: { window },
    }
  )
  const { props } = mount(TrackedLink, {
    href,
    eventName: "pricing_click",
    children: "Buy",
  }).tree
  props.onClick({
    button: 0,
    detail: 1,
    preventDefault() {},
    currentTarget: { getAttribute: () => null, setAttribute() {} },
  })
  return sent
}

const CHECKOUT = "/api/checkout/create-session?offer="

test("the buy button tells Meta the visitor's own price, once", () => {
  const sent = press({
    href: `${CHECKOUT}mac_seats_1_2`,
    pricing: pricingIn("IN", NO_SALE),
  })
  assert.equal(sent.length, 1)
  const [kind, event, params, options] = sent[0]
  assert.deepEqual([kind, event], ["track", "InitiateCheckout"])
  assert.equal(params.value, 7.99)
  assert.equal(params.currency, "USD")
  assert.equal(params.contents[0].item_price, 7.99)
  assert.ok(options.eventID)
})

test("an unknown price sends the event without one", () => {
  const [[, event, params]] = press({
    href: `${CHECKOUT}permanent&promo=SYNTHETIC`,
    pricing: pricingIn("US", NO_SALE),
  })
  assert.equal(event, "InitiateCheckout")
  assert.deepEqual(params, {
    content_ids: ["macwall-pro"],
    content_type: "product",
    content_name: "MacWall Pro",
  })
})

test("nothing is sent without ad consent", () => {
  const pricing = pricingIn("US", NO_SALE)
  for (const state of ["ask", "blocked"])
    assert.deepEqual(
      press({ href: `${CHECKOUT}permanent`, pricing, state }),
      []
    )
})
