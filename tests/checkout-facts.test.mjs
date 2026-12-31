import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import test from "node:test"

import { loadFunctions } from "./source-harness.mjs"

const facts = await import("../lib/pricing/checkout-facts.ts")
const { convertUsdCentsWithRate } = await import("../lib/pricing/money.ts")
const { buildMarketingPricingFromLocalized } = await import(
  "../lib/pricing/marketing-pricing.ts"
)

const quietConsole = { error() {} }
function fx(quote, extra = {}) {
  return loadFunctions(
    "lib/pricing/stripe-fx.ts",
    ["fetchUsdPerPresentmentUnit", "getStripeUsdPerUnitForCountry"],
    {
      rateCache: new Map(),
      FX_QUOTES_PREVIEW_VERSION: "test",
      ADAPTIVE_PRICING_FEE: facts.ADAPTIVE_PRICING_FEE,
      cacheRate: (_code, rate) => rate,
      currencyForCountry: (country) => (country === "IN" ? "inr" : "usd"),
      localeForCountry: () => "en-IN",
      console: quietConsole,
      fetchUsdPerPresentmentUnitFallback: async () => null,
      getStripe: () => ({ rawRequest: async () => quote }),
      ...extra,
    }
  )
}

test("the site's estimate is the price Checkout opened with", async () => {
  // Stripe's INR quote of 2026-12-31. Checkout showed ₹340.23 for $3.49.
  const { getStripeUsdPerUnitForCountry } = fx({
    rates: {
      inr: {
        exchange_rate: 0.0105615,
        rate_details: { base_rate: 0.0106682, fx_fee_rate: 0.01 },
      },
    },
  })
  const { usdPerUnit } = await getStripeUsdPerUnitForCountry("IN")
  const shown = convertUsdCentsWithRate(349, "inr", usdPerUnit)
  assert.ok(Math.abs(shown - 340.23) < 0.5, String(shown))
})

test("the public fallback rate carries the same fee, US dollars none", async () => {
  const { getStripeUsdPerUnitForCountry } = fx(
    { rates: {} },
    { fetchUsdPerPresentmentUnitFallback: async () => 0.01 }
  )
  assert.equal(
    (await getStripeUsdPerUnitForCountry("IN")).usdPerUnit,
    0.01 / (1 + facts.ADAPTIVE_PRICING_FEE)
  )
  assert.equal((await getStripeUsdPerUnitForCountry("US")).usdPerUnit, 1)
})

test("a better estimate never changes the US dollar price", () => {
  const priced = (usdPerUnit) =>
    buildMarketingPricingFromLocalized(
      {
        country: "IN",
        permanentLocal: null,
        proPlusLocal: null,
        fx: { currency: "inr", locale: "en-IN", usdPerUnit },
      },
      Date.parse("2027-02-01T00:00:00Z")
    )
  const hint = "Estimate of $4.99 USD"
  assert.equal(priced(0.0107).permanentLocalHint, hint)
  assert.equal(priced(0.0103).permanentLocalHint, hint)
})

test("no page says tax isn't added, or that Stripe isn't the seller", () => {
  const files = execFileSync("git", [
    "ls-files",
    "--cached",
    "--others",
    "--exclude-standard",
    "app",
    "components",
    "lib",
  ])
    .toString()
    .split("\n")
    .filter((file) => /\.tsx?$/.test(file))
  const wrong =
    /(?:don(?:'|’|&apos;)t|do not) currently add sales tax|no (?:sales )?tax(?:es)? (?:is |are )?added|is\s+not\s+the seller|Set in USD:/i
  for (const file of files) {
    let source
    try {
      source = readFileSync(file, "utf8")
    } catch {
      continue
    }
    assert.doesNotMatch(source, wrong, file)
  }
})
