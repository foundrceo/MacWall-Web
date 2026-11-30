import assert from "node:assert/strict"
import test from "node:test"

const {
  activeSiteSale,
  applySaleCents,
  checkoutSaleTimeZone,
  formatSaleRemaining,
  isSaleLive,
  localDecemberFirstStartMs,
} = await import("../lib/sale.shared.ts")

test("sale prices match Stripe's percent-off rounding", () => {
  // Stripe rounds the discount to the nearest cent.
  assert.equal(applySaleCents(1299, 30), 909)
  assert.equal(applySaleCents(1999, 30), 1399)
  assert.equal(applySaleCents(3499, 30), 2449)
  assert.equal(applySaleCents(499, 30), 349)
  assert.equal(applySaleCents(799, 30), 559)
  assert.equal(applySaleCents(1299, 0), 1299)
})

test("sale window is start-inclusive, end-exclusive", () => {
  const sale = { startsAt: "2026-11-05T00:00:00Z", endsAt: "2026-12-01T08:00:00Z" }
  assert.equal(isSaleLive(sale, Date.parse("2026-11-04T23:59:59Z")), false)
  assert.equal(isSaleLive(sale, Date.parse("2026-11-05T00:00:00Z")), true)
  assert.equal(isSaleLive(sale, Date.parse("2026-12-01T07:59:59Z")), true)
  assert.equal(isSaleLive(sale, Date.parse("2026-12-01T08:00:00Z")), false)
  assert.equal(isSaleLive(null), false)
})

const at = (iso) => Date.parse(iso)

test("December 1 starts at local midnight for each region", () => {
  assert.equal(
    new Date(localDecemberFirstStartMs("Asia/Kolkata")).toISOString(),
    "2026-11-30T18:30:00.000Z"
  )
  assert.equal(
    new Date(localDecemberFirstStartMs("America/Los_Angeles")).toISOString(),
    "2026-12-01T08:00:00.000Z"
  )
  assert.equal(
    new Date(localDecemberFirstStartMs("America/New_York")).toISOString(),
    "2026-12-01T05:00:00.000Z"
  )
  assert.equal(
    new Date(localDecemberFirstStartMs("Europe/London")).toISOString(),
    "2026-12-01T00:00:00.000Z"
  )
  const indiaNight = Date.parse("2026-11-30T18:30:00Z")
  assert.equal(
    formatSaleRemaining(
      new Date(localDecemberFirstStartMs("Asia/Kolkata")).toISOString(),
      indiaNight
    ),
    null
  )
  assert.equal(
    formatSaleRemaining(
      new Date(localDecemberFirstStartMs("America/Los_Angeles")).toISOString(),
      indiaNight
    ),
    "13h 30m 00s"
  )
})

test("sale countdown is hours until 12:00am US Pacific on Dec 1", () => {
  // 2026-12-01T08:00:00Z is 12:00am PST, the moment Dec 1 starts.
  // 1:30pm IST that same day.
  const endsAt = "2026-12-01T08:00:00Z"
  assert.equal(
    formatSaleRemaining(endsAt, at("2026-11-30T18:30:00Z")),
    "13h 30m 00s"
  )
  assert.equal(
    formatSaleRemaining(endsAt, at("2026-12-01T05:00:00Z")),
    "3h 00m 00s"
  )
  assert.equal(
    formatSaleRemaining(endsAt, at("2026-12-01T07:58:30Z")),
    "01m 30s"
  )
  assert.equal(formatSaleRemaining(endsAt, at("2026-12-01T08:00:00Z")), null)
  assert.equal(formatSaleRemaining("not-a-date", at("2026-11-30T00:00:00Z")), null)
})

test("the sale ends at local midnight, not at the Pacific deadline", () => {
  const indiaMidnight = at("2026-11-30T18:30:00Z")
  const newYorkMidnight = at("2026-12-01T05:00:00Z")
  const pacificMidnight = at("2026-12-01T08:00:00Z")

  assert.equal(activeSiteSale("india", indiaMidnight - 1, "Asia/Kolkata")?.code, "BLACKFRIDAY")
  assert.equal(activeSiteSale("india", indiaMidnight, "Asia/Kolkata"), null)
  assert.equal(activeSiteSale("default", indiaMidnight, "America/Los_Angeles")?.code, "BLACKFRIDAY")

  assert.equal(activeSiteSale("default", newYorkMidnight, "America/New_York"), null)
  assert.equal(activeSiteSale("default", newYorkMidnight, "America/Los_Angeles")?.code, "BLACKFRIDAY")
  assert.equal(activeSiteSale("default", pacificMidnight, "America/Los_Angeles"), null)

  assert.equal(checkoutSaleTimeZone({ country: "IN" }), "Asia/Kolkata")
  assert.equal(checkoutSaleTimeZone({ timeZone: "America/New_York", country: "IN" }), "America/New_York")
  assert.equal(checkoutSaleTimeZone({ timeZone: "Not/AZone", country: "IN" }), "Asia/Kolkata")
  assert.equal(checkoutSaleTimeZone({ timeZone: "Not/AZone", country: "US" }), null)
  assert.equal(activeSiteSale("india", indiaMidnight, "Not/AZone")?.code, "BLACKFRIDAY")
})

test("every region: Black Friday until the BLACKFRIDAY code expires", () => {
  for (const region of ["default", "india"]) {
    assert.equal(activeSiteSale(region, at("2026-11-04T23:59:59Z")), null, region)
    assert.equal(activeSiteSale(region, at("2026-11-06T00:00:00Z"))?.code, "BLACKFRIDAY", region)
    assert.equal(activeSiteSale(region, at("2026-11-12T00:00:00Z"))?.code, "BLACKFRIDAY", region)
    assert.equal(activeSiteSale(region, at("2026-11-20T00:00:00Z"))?.code, "BLACKFRIDAY", region)
    // Ends at 12:00am US Pacific as Dec 1 starts (2026-12-01T08:00:00Z).
    const end = Date.parse("2026-12-01T08:00:00Z")
    assert.equal(activeSiteSale(region, end - 1)?.code, "BLACKFRIDAY", region)
    assert.equal(activeSiteSale(region, end), null, region)
  }
})
