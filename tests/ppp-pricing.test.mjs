import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"

const { pricingRegionForCountry } = await import("../lib/pricing/ppp-regions.ts")
const {
  LICENSE_OFFERS,
  PRICE_POINTS,
  PRICING_REGIONS,
  checkoutAddonAmount,
  licenseOfferPriceCents,
} = await import("../lib/license/offers.shared.ts")
const { MAX_EXTRA_SEATS, quoteMacSeats } = await import(
  "../lib/pricing/mac-seats.ts"
)
const { buildMarketingPricingFromLocalized } = await import(
  "../lib/pricing/marketing-pricing.ts"
)

const pro = (code) =>
  licenseOfferPriceCents(LICENSE_OFFERS.permanent, pricingRegionForCountry(code))

test("rich, high-price countries and unknown ones pay the US price", () => {
  for (const code of ["US", "GB", "DE", "FR", "CA", "AU", "CH", "SG", "AE", null, "", "XX", "us"]) {
    assert.equal(pricingRegionForCountry(code), "default", String(code))
  }
})

test("every country lands on its step of the ladder", () => {
  const expected = {
    IN: 499, in: 499,
    JP: 1099,
    ES: 999, IT: 999, KR: 999, TW: 999, PT: 999, CZ: 999,
    PL: 899, GR: 899, HU: 899, SA: 899,
    MX: 799, CN: 799, TR: 799, CL: 799, RO: 799, BG: 799,
    BR: 699, CO: 699, MY: 699, br: 699,
    ID: 599, PH: 599, VN: 599, TH: 599, ZA: 599, UA: 599,
    BD: 499, KE: 499, EG: 499,
    PK: 399, NG: 399, NP: 399, ET: 399,
  }
  for (const [code, cents] of Object.entries(expected)) {
    assert.equal(pro(code), cents, code)
  }
  assert.equal(pricingRegionForCountry("IN"), "india")
})

test("the live US and India prices match their Stripe catalog Prices", () => {
  assert.deepEqual(PRICE_POINTS.default, { pro: 1299, proPlus: 1999, tenMacs: 3499, annual: 499 })
  assert.deepEqual(PRICE_POINTS.india, { pro: 499, proPlus: 799, tenMacs: 1299, annual: 199 })
  assert.equal(checkoutAddonAmount("upgradeProPlus", "default"), 700)
  assert.equal(checkoutAddonAmount("addon5Macs", "default"), 1500)
  assert.equal(checkoutAddonAmount("upgradeProPlus", "india"), 300)
  assert.equal(checkoutAddonAmount("addon5Macs", "india"), 500)
})

test("every step: .99 prices, whole-cent seats, cheaper per Mac as you add Macs", () => {
  let previous = Infinity
  for (const region of PRICING_REGIONS) {
    const point = PRICE_POINTS[region]
    for (const cents of [point.pro, point.proPlus, point.tenMacs]) {
      assert.equal(cents % 100, 99, `${region} ${cents}`)
    }
    // Ladder runs from the US price down; india shares $4.99 with usd_499.
    assert.ok(point.pro <= previous, region)
    previous = point.pro

    // The slider's 3, 5 and 10 Macs equal the packs.
    assert.equal(quoteMacSeats(1, 0, region).chargeCents, point.pro, region)
    assert.equal(quoteMacSeats(1, 2, region).chargeCents, point.proPlus, region)
    assert.equal(quoteMacSeats(1, 7, region).chargeCents, point.tenMacs, region)

    let lastPerMac = Infinity
    for (let extra = 0; extra <= MAX_EXTRA_SEATS; extra += 1) {
      const quote = quoteMacSeats(1, extra, region)
      assert.ok(Number.isInteger(quote.chargeCents), `${region} +${extra}`)
      const perMac = quote.chargeCents / quote.macs
      assert.ok(perMac <= lastPerMac + 0.5, `${region} +${extra}`)
      lastPerMac = perMac
    }
  }
})

/** A moment between sales, so these are the full prices. */
const NO_SALE = Date.parse("2026-12-10T12:00:00Z")

test("buildMarketingPricingFromLocalized prices each country on its step", () => {
  const brazil = buildMarketingPricingFromLocalized({
    country: "BR",
    permanentLocal: null,
    proPlusLocal: null,
  }, NO_SALE)
  assert.equal(brazil.region, "usd_699")
  assert.equal(brazil.isIndia, false)
  assert.equal(brazil.permanentPrice, "$6.99")
  assert.equal(brazil.multiMacOffers[0].price, "$10.99")
  assert.equal(brazil.multiMacOffers[1].price, "$18.99")

  const poland = buildMarketingPricingFromLocalized({
    country: "PL",
    permanentLocal: null,
    proPlusLocal: null,
  }, NO_SALE)
  assert.equal(poland.region, "usd_899")
  assert.equal(poland.permanentPrice, "$8.99")

  const india = buildMarketingPricingFromLocalized({
    country: "IN",
    permanentLocal: null,
    proPlusLocal: null,
  }, NO_SALE)
  assert.equal(india.region, "india")
  assert.equal(india.isIndia, true)
  assert.equal(india.permanentPrice, "$4.99")
})
