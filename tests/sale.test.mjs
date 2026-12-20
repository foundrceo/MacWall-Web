import assert from "node:assert/strict"
import test from "node:test"

const {
  activeSiteSale,
  applySaleCents,
  checkoutSaleTimeZone,
  formatSaleRemaining,
  isSaleLive,
  isSiteSaleCode,
  localDayStartMs,
  saleEndMs,
  salePhaseEndMs,
  SITE_SALES,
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
    new Date(localDayStartMs("2026-12-01", "Asia/Kolkata")).toISOString(),
    "2026-11-30T18:30:00.000Z"
  )
  assert.equal(
    new Date(localDayStartMs("2026-12-01", "America/Los_Angeles")).toISOString(),
    "2026-12-01T08:00:00.000Z"
  )
  assert.equal(
    new Date(localDayStartMs("2026-12-01", "America/New_York")).toISOString(),
    "2026-12-01T05:00:00.000Z"
  )
  assert.equal(
    new Date(localDayStartMs("2026-12-01", "Europe/London")).toISOString(),
    "2026-12-01T00:00:00.000Z"
  )
  const indiaNight = Date.parse("2026-11-30T18:30:00Z")
  assert.equal(
    formatSaleRemaining(
      new Date(localDayStartMs("2026-12-01", "Asia/Kolkata")).toISOString(),
      indiaNight
    ),
    null
  )
  assert.equal(
    formatSaleRemaining(
      new Date(localDayStartMs("2026-12-01", "America/Los_Angeles")).toISOString(),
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
    "03h 00m 00s"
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

test("holiday sale: Christmas, then New Year from Dec 26, over when Dec 31 ends", () => {
  const holiday = SITE_SALES.find((sale) => sale.id === "holiday-sale-2026")
  for (const region of ["default", "india"]) {
    assert.equal(activeSiteSale(region, at("2026-12-19T23:59:59Z")), null, region)
    assert.equal(activeSiteSale(region, at("2026-12-25T00:00:00Z"))?.name, "Christmas Sale", region)
    assert.equal(activeSiteSale(region, at("2027-01-01T07:59:59Z"))?.name, "New Year Sale", region)
    assert.equal(activeSiteSale(region, at("2027-01-01T08:00:00Z")), null, region)
  }
  // [New Year Sale starts, sale ends] on each clock.
  const clocks = {
    "Asia/Kolkata": ["2026-12-25T18:30:00Z", "2026-12-31T18:30:00Z"],
    "America/New_York": ["2026-12-26T05:00:00Z", "2027-01-01T05:00:00Z"],
    "America/Los_Angeles": ["2026-12-26T08:00:00Z", "2027-01-01T08:00:00Z"],
    "Pacific/Auckland": ["2026-12-25T11:00:00Z", "2026-12-31T11:00:00Z"],
  }
  for (const [zone, [newYear, end]] of Object.entries(clocks)) {
    const before = activeSiteSale("default", at(newYear) - 1, zone)
    assert.deepEqual([before.name, before.theme], ["Christmas Sale", "christmas"], zone)
    const after = activeSiteSale("default", at(newYear), zone)
    assert.deepEqual([after.name, after.theme], ["New Year Sale", "new-year"], zone)
    // One sale all along: the same code, discount and deadline.
    assert.deepEqual(
      [after.id, after.code, after.percentOff, after.endsAt],
      [before.id, "HOLIDAY30", 30, before.endsAt]
    )
    assert.equal(saleEndMs(holiday, zone), at(end), zone)
    assert.equal(activeSiteSale("default", at(end) - 1, zone)?.code, "HOLIDAY30", zone)
    assert.equal(activeSiteSale("default", at(end), zone), null, zone)
  }
  assert.equal(saleEndMs(holiday, null), at(holiday.endsAt))
})

test("the banner's timer counts days, hours, minutes and seconds", () => {
  const end = at("2027-01-01T08:00:00Z")
  assert.equal(formatSaleRemaining(end, at("2026-12-20T05:36:14Z")), "12d 02h 23m 46s")
  assert.equal(formatSaleRemaining(end, at("2026-12-31T08:00:00Z")), "1d 00h 00m 00s")
  assert.equal(formatSaleRemaining(end, at("2026-12-31T08:00:01Z")), "23h 59m 59s")
  assert.equal(formatSaleRemaining(end, end), null)
})

test("the countdown runs to the end of Dec 25, then to the end of Dec 31", () => {
  const holiday = SITE_SALES.find((sale) => sale.id === "holiday-sale-2026")
  const zone = "Asia/Kolkata"
  const newYear = at("2026-12-25T18:30:00Z")
  const end = at("2026-12-31T18:30:00Z")
  assert.equal(salePhaseEndMs(holiday, at("2026-12-20T06:00:00Z"), zone), newYear)
  assert.equal(
    formatSaleRemaining(newYear, at("2026-12-20T06:00:00Z")),
    "5d 12h 30m 00s"
  )
  // At zero the next sale is live and its own countdown starts.
  assert.equal(activeSiteSale("india", newYear, zone).name, "New Year Sale")
  assert.equal(salePhaseEndMs(holiday, newYear, zone), end)
  assert.equal(formatSaleRemaining(end, newYear), "6d 00h 00m 00s")
  assert.equal(activeSiteSale("india", end, zone), null)
})

test("no two sales overlap, and each endsAt is Pacific midnight of endsOn", () => {
  const sorted = [...SITE_SALES].sort((a, b) => at(a.startsAt) - at(b.startsAt))
  sorted.forEach((sale, index) => {
    assert.equal(localDayStartMs(sale.endsOn, "America/Los_Angeles"), at(sale.endsAt), sale.id)
    if (index > 0) assert.ok(at(sale.startsAt) >= at(sorted[index - 1].endsAt), sale.id)
  })
})

test("sale codes are known, so a finished sale's link is dropped", () => {
  assert.equal(isSiteSaleCode("BLACKFRIDAY"), true)
  assert.equal(isSiteSaleCode("HOLIDAY30"), true)
  assert.equal(isSiteSaleCode("MAC10"), false)
  assert.equal(isSiteSaleCode(null), false)
})
