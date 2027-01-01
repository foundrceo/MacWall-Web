import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"
import { loadClientModule, mount, react } from "./client-harness.mjs"

const sale = await import("../lib/sale.shared.ts")
const offers = await import("../lib/license/offers.shared.ts")
const seats = await import("../lib/pricing/mac-seats.ts")
const regions = await import("../lib/pricing/ppp-regions.ts")
const marketing = await import("../lib/pricing/marketing-pricing.ts")
const cache = await import("../lib/pricing/pricing-cache.ts")

globalThis.fetch = async (url) => {
  throw new Error(`a test tried to reach ${url}`)
}

// The New Year Sale: Dec 31 ends at 18:30Z in India, 08:00Z on US Pacific time
// (also where no zone is known) and 10:00Z in Hawaii.
const at = (iso) => Date.parse(iso)
const fromCountry = (country, now, fx = null) =>
  marketing.buildMarketingPricingFromLocalized(
    { country, permanentLocal: null, proPlusLocal: null, fx },
    now
  )

test("prices from a country alone end the sale when checkout does", () => {
  for (const [country, iso, price] of [
    ["IN", "2026-12-31T18:29:59Z", "$3.49"],
    ["IN", "2026-12-31T18:30:00Z", "$4.99"],
    ["GB", "2026-12-31T18:30:00Z", "$9.09"],
    ["US", "2027-01-01T07:59:59Z", "$9.09"],
    ["US", "2027-01-01T08:00:00Z", "$12.99"],
  ]) {
    const pricing = fromCountry(country, at(iso))
    const charged = sale.activeSiteSale(
      pricing.region,
      at(iso),
      sale.checkoutSaleTimeZone({ country })
    )
    assert.equal(pricing.sale?.id ?? null, charged?.id ?? null)
    assert.equal(pricing.permanentPrice, price, `${country} ${iso}`)
  }
})

test("/api/pricing, which the Mac app reads, does the same for every Mac count", async (t) => {
  t.mock.timers.enable({ apis: ["Date"] })
  const { GET } = loadClientModule("app/api/pricing/route.ts", {
    modules: {
      "next/headers": {},
      "next/cache": { unstable_cache: (load) => load },
      "next/server": { NextResponse: Response },
      "@/lib/geo/country": {},
      "@/lib/geo/resolve-visitor-country": {},
      "@/lib/license/offers.shared": offers,
      "@/lib/pricing/ppp-regions": regions,
      "@/lib/pricing/mac-seats": seats,
      "@/lib/sale.shared": sale,
      "@/lib/pricing/marketing-pricing": marketing,
      "@/lib/pricing/stripe-fx": {
        formatMoney: (major) => `$${major.toFixed(2)}`,
        getStripeUsdPerUnitForCountry: async () => null,
      },
    },
  })
  const ask = async (country, iso) => {
    t.mock.timers.setTime(at(iso))
    const url = `https://macwall.app/api/pricing?c=${country}`
    const body = await (await GET(new Request(url))).json()
    return [body.permanentPrice, body.macPrices[0].price, body.sale?.id ?? null]
  }
  const on = "holiday-sale-2026"
  assert.deepEqual(await ask("IN", "2026-12-31T18:29:59Z"), [
    "$3.49",
    "$3.49",
    on,
  ])
  assert.deepEqual(await ask("IN", "2026-12-31T18:30:00Z"), [
    "$4.99",
    "$4.99",
    null,
  ])
  assert.deepEqual(await ask("US", "2026-12-31T18:30:00Z"), [
    "$9.09",
    "$9.09",
    on,
  ])
})

/** The price the real provider shows in one browser, from a stored answer. */
function shownIn({ t, country, zone, iso, fx }) {
  const now = at(iso)
  t.mock.timers.setTime(now)
  const pricing = fromCountry(country, now, fx)
  const store = new Map([
    [cache.PRICING_CACHE_KEY, JSON.stringify({ at: now, pricing })],
  ])
  const { MarketingPricingProvider } = loadClientModule(
    "components/pricing/pricing-context.client.tsx",
    {
      modules: {
        react: {
          ...react,
          createContext: () => ({ Provider: "provider" }),
          useContext: () => null,
          useLayoutEffect: react.useEffect,
        },
        "@/lib/pricing/pricing-cache": cache,
        "@/lib/geo/country-client": { getVisitorCountry: () => country },
        "@/lib/pricing/ppp-regions": regions,
        "@/lib/sale.shared": sale,
        "@/lib/pricing/marketing-pricing": marketing,
      },
      globals: {
        window: {
          localStorage: {
            getItem: (key) => store.get(key) ?? null,
            setItem() {},
          },
          setTimeout: () => 0,
          clearTimeout() {},
        },
        document: { addEventListener() {}, removeEventListener() {} },
        Intl: {
          DateTimeFormat: () => ({
            resolvedOptions: () => ({ timeZone: zone }),
          }),
        },
      },
    }
  )
  const view = mount(MarketingPricingProvider, { children: null })
  const { value } = view.tree.props
  view.unmount()
  return value
}

test("a browser shows the sale for exactly as long as its own clock has it", (t) => {
  t.mock.timers.enable({ apis: ["Date"] })
  for (const [country, zone, iso, price] of [
    ["US", "Pacific/Honolulu", "2027-01-01T09:59:59Z", "$9.09"],
    ["US", "Pacific/Honolulu", "2027-01-01T10:00:00Z", "$12.99"],
    ["US", "America/New_York", "2027-01-01T05:00:00Z", "$12.99"],
    ["IN", "Asia/Kolkata", "2026-12-31T20:00:00Z", "$4.99"],
    ["IN", "America/Los_Angeles", "2026-12-31T20:00:00Z", "$3.49"],
  ]) {
    const value = shownIn({ t, country, zone, iso })
    assert.equal(value.permanentPrice, price, `${zone} ${iso}`)
    assert.equal(
      value.sale !== null,
      sale.activeSiteSale(value.region, at(iso), zone) !== null
    )
  }
})

test("a kept sale is in the visitor's currency, with the full price beside it", (t) => {
  t.mock.timers.enable({ apis: ["Date"] })
  const value = shownIn({
    t,
    country: "IN",
    zone: "America/Los_Angeles",
    iso: "2026-12-31T20:00:00Z",
    fx: { currency: "inr", locale: "en-IN", usdPerUnit: 0.0118 },
  })
  assert.equal(value.currency, "inr")
  assert.equal(value.permanentLocalHint, "Estimate of $3.49 USD")
  assert.ok(value.permanentPriceMajor < value.sale.regular.permanentPriceMajor)
  assert.equal(value.sale.regular.sale, null)
})
