import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"

const { pricingRegionForCountry } = await import("../lib/pricing/ppp-regions.ts")
const {
  LICENSE_OFFERS,
  checkoutAddonAmount,
  licenseOfferPriceCents,
} = await import("../lib/license/offers.shared.ts")
const { quoteMacSeats } = await import("../lib/pricing/mac-seats.ts")
const { buildMarketingPricingFromLocalized } = await import(
  "../lib/pricing/marketing-pricing.ts"
)

test("pricingRegionForCountry maps countries into the 4 PPP tiers", () => {
  for (const code of ["US", "GB", "DE", "JP", "AU", "CA", "CH", null, "", "XX"]) {
    assert.equal(pricingRegionForCountry(code), "default")
  }
  for (const code of ["ES", "IT", "PL", "KR", "TW", "CL", "es"]) {
    assert.equal(pricingRegionForCountry(code), "tier_2")
  }
  for (const code of ["BR", "MX", "TH", "TR", "ZA", "CO", "br"]) {
    assert.equal(pricingRegionForCountry(code), "tier_3")
  }
  for (const code of ["ID", "PH", "VN", "PK", "NG", "EG", "UA"]) {
    assert.equal(pricingRegionForCountry(code), "tier_4")
  }
  assert.equal(pricingRegionForCountry("IN"), "india")
  assert.equal(pricingRegionForCountry("in"), "india")
})

test("offer and addon prices match the 4 PPP tiers", () => {
  assert.equal(licenseOfferPriceCents(LICENSE_OFFERS.permanent, "default"), 1299)
  assert.equal(licenseOfferPriceCents(LICENSE_OFFERS.permanent_5, "default"), 1999)
  assert.equal(licenseOfferPriceCents(LICENSE_OFFERS.permanent_10, "default"), 3499)

  assert.equal(licenseOfferPriceCents(LICENSE_OFFERS.permanent, "tier_2"), 899)
  assert.equal(licenseOfferPriceCents(LICENSE_OFFERS.permanent_5, "tier_2"), 1399)
  assert.equal(licenseOfferPriceCents(LICENSE_OFFERS.permanent_10, "tier_2"), 2399)
  assert.equal(checkoutAddonAmount("upgradeProPlus", "tier_2"), 500)
  assert.equal(checkoutAddonAmount("addon5Macs", "tier_2"), 1000)

  assert.equal(licenseOfferPriceCents(LICENSE_OFFERS.permanent, "tier_3"), 699)
  assert.equal(licenseOfferPriceCents(LICENSE_OFFERS.permanent_5, "tier_3"), 1099)
  assert.equal(licenseOfferPriceCents(LICENSE_OFFERS.permanent_10, "tier_3"), 1899)
  assert.equal(checkoutAddonAmount("upgradeProPlus", "tier_3"), 400)
  assert.equal(checkoutAddonAmount("addon5Macs", "tier_3"), 800)

  assert.equal(licenseOfferPriceCents(LICENSE_OFFERS.permanent, "tier_4"), 499)
  assert.equal(licenseOfferPriceCents(LICENSE_OFFERS.permanent_5, "tier_4"), 799)
  assert.equal(licenseOfferPriceCents(LICENSE_OFFERS.permanent_10, "tier_4"), 1299)
  assert.equal(checkoutAddonAmount("upgradeProPlus", "tier_4"), 300)
  assert.equal(checkoutAddonAmount("addon5Macs", "tier_4"), 500)
})

test("quoteMacSeats 1-key quotes match PPP catalog prices", () => {
  assert.equal(quoteMacSeats(1, 0, "tier_2").chargeCents, 899)
  assert.equal(quoteMacSeats(1, 2, "tier_2").chargeCents, 1399)
  assert.equal(quoteMacSeats(1, 7, "tier_2").chargeCents, 2399)

  assert.equal(quoteMacSeats(1, 0, "tier_3").chargeCents, 699)
  assert.equal(quoteMacSeats(1, 2, "tier_3").chargeCents, 1099)
  assert.equal(quoteMacSeats(1, 7, "tier_3").chargeCents, 1899)

  assert.equal(quoteMacSeats(1, 0, "tier_4").chargeCents, 499)
  assert.equal(quoteMacSeats(1, 2, "tier_4").chargeCents, 799)
  assert.equal(quoteMacSeats(1, 7, "tier_4").chargeCents, 1299)
})

test("buildMarketingPricingFromLocalized applies PPP tier for non-US countries", () => {
  const brazil = buildMarketingPricingFromLocalized({
    country: "BR",
    permanentLocal: null,
    proPlusLocal: null,
  })
  assert.equal(brazil.region, "tier_3")
  assert.equal(brazil.isIndia, false)
  assert.equal(brazil.permanentPrice, "$6.99")
  assert.equal(brazil.multiMacOffers[0].price, "$10.99")
  assert.equal(brazil.multiMacOffers[1].price, "$18.99")

  const poland = buildMarketingPricingFromLocalized({
    country: "PL",
    permanentLocal: null,
    proPlusLocal: null,
  })
  assert.equal(poland.region, "tier_2")
  assert.equal(poland.permanentPrice, "$8.99")

  const indonesia = buildMarketingPricingFromLocalized({
    country: "ID",
    permanentLocal: null,
    proPlusLocal: null,
  })
  assert.equal(indonesia.region, "tier_4")
  assert.equal(indonesia.permanentPrice, "$4.99")
})
