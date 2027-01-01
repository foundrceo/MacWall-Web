import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"

const {
  SALE_BOUNDARY_LOOKBACK_MS,
  currentPromotionLine,
  offersFor,
  priceWithSaleText,
  proPriceFor,
  saleBoundariesBetween,
  saleLastDay,
  schemaOfferPricing,
} = await import("../lib/pricing/sale-aware-price.ts")
const { SITE_SALES } = await import("../lib/sale.shared.ts")
const { CRON_ROUTES } = await import("../worker/crons.ts")

const at = (iso) => Date.parse(iso)
const MINUTE = 60 * 1000
/** What a sale-boundary run at `now` acts on. */
const crossedAt = (now) =>
  saleBoundariesBetween(now - SALE_BOUNDARY_LOOKBACK_MS, now).map(
    (boundary) => `${boundary.saleId}:${boundary.kind}`
  )
const cents = (prices) =>
  prices.map((price) => [price.slug, price.regularCents, price.saleCents])

test("Black Friday prices in every region until Dec 1", () => {
  const now = at("2026-11-12T12:00:00Z")
  assert.deepEqual(crossedAt(now), [])

  const india = offersFor("india", now)
  assert.deepEqual(cents(india), [
    ["permanent", 499, 349],
    ["permanent_5", 799, 559],
    ["permanent_10", 1299, 909],
  ])
  assert.equal(india[0].code, "BLACKFRIDAY")
  assert.equal(india[0].endsAt, "2026-12-01T08:00:00Z")

  const global = offersFor("default", now)
  assert.deepEqual(cents(global), [
    ["permanent", 1299, 909],
    ["permanent_5", 1999, 1399],
    ["permanent_10", 3499, 2449],
  ])
  assert.equal(
    priceWithSaleText(global[0]),
    "$9.09 (Black Friday price, 30% off until the end of Nov 30, 2026, your time; regular $12.99)"
  )
  assert.equal(
    currentPromotionLine("default", now),
    "Black Friday: 30% off every Pro license until the end of Nov 30, 2026, your time (code BLACKFRIDAY, applied automatically at checkout). Pro (3 Macs) $9.09 instead of $12.99."
  )
  assert.deepEqual(schemaOfferPricing(global[0]), {
    price: "9.09",
    priceCurrency: "USD",
    priceValidUntil: "2026-11-30",
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      priceType: "https://schema.org/StrikethroughPrice",
      price: "12.99",
      priceCurrency: "USD",
    },
  })
})

test("2026-12-01T08:00Z: Black Friday ends everywhere", () => {
  const boundary = at("2026-12-01T08:00:00Z")
  assert.deepEqual(crossedAt(boundary + MINUTE), ["black-friday-2026:end"])

  assert.equal(proPriceFor("default", boundary - 1).currentCents, 909)
  for (const region of ["default", "india"]) {
    for (const price of offersFor(region, boundary)) {
      assert.equal(price.saleCents, null, `${region} ${price.slug}`)
      assert.equal(price.currentCents, price.regularCents)
    }
    assert.equal(currentPromotionLine(region, boundary), null)
  }
  assert.deepEqual(schemaOfferPricing(proPriceFor("default", boundary)), {
    price: "12.99",
    priceCurrency: "USD",
  })
})

test("a run acts on each boundary once", () => {
  const boundary = at("2026-12-01T08:00:00Z")
  // The run at the boundary instant already sees new prices, so it acts.
  assert.equal(crossedAt(boundary).length, 1)
  assert.equal(crossedAt(boundary - 1).length, 0)
  // The run a full lookback later has already moved past it.
  assert.equal(crossedAt(boundary + SALE_BOUNDARY_LOOKBACK_MS).length, 0)
  assert.deepEqual(crossedAt(at("2026-11-18T12:01:00Z")), [])
})

test("the sale-boundary cron fires inside the lookback after every boundary", () => {
  const [schedule] = Object.entries(CRON_ROUTES).find(
    ([, path]) => path === "/api/cron/sale-boundary"
  ) ?? [null]
  assert.ok(schedule, "worker/crons.ts schedules /api/cron/sale-boundary")
  const [minutes, ...rest] = schedule.split(" ")
  assert.deepEqual(rest, ["*", "*", "*", "*"])
  const ticks = minutes.split(",").map(Number)
  for (const sale of SITE_SALES) {
    for (const iso of [sale.startsAt, sale.endsAt]) {
      const boundary = at(iso)
      // First tick at or after the boundary (ticks run on whole minutes).
      let tick = Math.ceil(boundary / MINUTE) * MINUTE
      while (!ticks.includes(new Date(tick).getUTCMinutes())) tick += MINUTE
      assert.ok(
        tick - boundary < SALE_BOUNDARY_LOOKBACK_MS,
        `${sale.id} ${iso}: first run at ${new Date(tick).toISOString()}`
      )
    }
  }
})

test("priceValidUntil is the last day of the sale", () => {
  const lastDays = {
    // "until Dec 1" meant up to the start of it.
    "black-friday-2026": ["2026-11-30", "Dec 1"],
    "holiday-sale-2026": ["2026-12-31", "Dec 31"],
  }
  for (const sale of SITE_SALES) {
    const [lastDay, label] = lastDays[sale.id]
    assert.equal(saleLastDay(sale.endsAt), lastDay, sale.id)
    assert.equal(sale.endsLabel, label, sale.id)
  }
})

test("holiday sale copy and JSON-LD follow the name of the day", () => {
  const line = (name) =>
    `${name}: 30% off every Pro license until the end of Dec 31, 2026, your time (code HOLIDAY30, applied automatically at checkout). Pro (3 Macs) $9.09 instead of $12.99.`
  const christmas = at("2026-12-24T12:00:00Z")
  assert.equal(currentPromotionLine("default", christmas), line("Christmas Sale"))
  assert.equal(
    currentPromotionLine("default", at("2026-12-28T12:00:00Z")),
    line("New Year Sale")
  )
  assert.equal(
    schemaOfferPricing(proPriceFor("default", christmas)).priceValidUntil,
    "2026-12-31"
  )
})

test("cached pages re-render when the sale changes its name", () => {
  assert.deepEqual(crossedAt(at("2026-12-26T08:01:00Z")), ["holiday-sale-2026:phase"])
  assert.deepEqual(crossedAt(at("2027-01-01T08:01:00Z")), ["holiday-sale-2026:end"])
})

test("wrangler.jsonc schedules exactly the crons worker/crons.ts dispatches", () => {
  const config = fs.readFileSync(
    new URL("../wrangler.jsonc", import.meta.url),
    "utf8"
  )
  const crons = JSON.parse(config.match(/"crons":\s*(\[[^\]]*\])/)[1])
  assert.deepEqual([...crons].sort(), Object.keys(CRON_ROUTES).sort())
})
