import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"

const {
  catalogOfferForMacSeats,
  maxExtraSeats,
  parseMacSeatOffer,
  quoteMacSeats,
} = await import("../lib/pricing/mac-seats.ts")

test("1 key matches the Pro, Pro+, and 10-Mac catalog prices", () => {
  assert.equal(quoteMacSeats(1, 0, "default").chargeCents, 1299)
  assert.equal(quoteMacSeats(1, 0, "default").macs, 3)
  assert.equal(quoteMacSeats(1, 2, "default").chargeCents, 1999)
  assert.equal(quoteMacSeats(1, 2, "default").macs, 5)
  assert.equal(quoteMacSeats(1, 7, "default").chargeCents, 3499)
  assert.equal(quoteMacSeats(1, 7, "default").macs, 10)

  assert.equal(quoteMacSeats(1, 0, "india").chargeCents, 499)
  assert.equal(quoteMacSeats(1, 2, "india").chargeCents, 799)
  assert.equal(quoteMacSeats(1, 7, "india").chargeCents, 1299)
})

test("key discounts apply to the base license only", () => {
  const two = quoteMacSeats(2, 0, "default")
  assert.equal(two.macs, 6)
  assert.equal(two.keyListCents, 2598)
  assert.equal(two.chargeCents, 2598 - Math.round(2598 * 0.15))

  const five = quoteMacSeats(5, 2, "default")
  assert.equal(five.macs, 25)
  // 5 × Pro+ ($19.99), with 25% off the five Pro bases only.
  assert.equal(five.seatChargeCents, 5 * 700)
  assert.equal(
    five.chargeCents,
    5 * 1299 - Math.round(5 * 1299 * 0.25) + 5 * 700
  )
})

test("extra seats past 10 Macs get cheaper, and 5 keys cannot pass 100 Macs", () => {
  const one = quoteMacSeats(1, 50, "default")
  assert.equal(one.extra, 50)
  assert.equal(one.macs, 53)
  assert.equal(one.seatChargeCents, 12391)
  assert.equal(one.seatPercentOff, 29)

  assert.equal(maxExtraSeats(5), 17)
  assert.equal(quoteMacSeats(5, 50, "default").extra, 17)
  assert.equal(quoteMacSeats(5, 17, "default").macs, 100)

  const top = quoteMacSeats(1, 200, "default")
  assert.equal(maxExtraSeats(1), 96)
  assert.equal(top.extra, 96)
  assert.equal(top.macs, 99)
  assert.equal(top.seatChargeCents, 23293)
})

test("catalog packs stay on their Stripe prices, custom counts do not", () => {
  assert.equal(catalogOfferForMacSeats(quoteMacSeats(1, 0, "default")), "permanent")
  assert.equal(catalogOfferForMacSeats(quoteMacSeats(1, 2, "default")), "permanent_5")
  assert.equal(catalogOfferForMacSeats(quoteMacSeats(1, 7, "default")), "permanent_10")
  assert.equal(catalogOfferForMacSeats(quoteMacSeats(1, 3, "default")), null)
  assert.equal(catalogOfferForMacSeats(quoteMacSeats(2, 0, "default")), null)
})

test("checkout slugs reject a key count the license cannot cover", () => {
  assert.deepEqual(parseMacSeatOffer("mac_seats_1_7"), { keys: 1, extra: 7 })
  assert.deepEqual(parseMacSeatOffer("mac_seats_1_96"), { keys: 1, extra: 96 })
  assert.equal(parseMacSeatOffer("mac_seats_1_97"), null)
  assert.equal(parseMacSeatOffer("mac_seats_5_50"), null)
  assert.equal(parseMacSeatOffer("permanent"), null)
})
