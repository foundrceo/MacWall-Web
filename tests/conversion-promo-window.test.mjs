import test from "node:test"
import assert from "node:assert/strict"
import "./alias-hooks.mjs"

const { normalizeConversionPromo } = await import("../lib/stripe/conversion-promos.ts")

const HOUR = 60 * 60 * 1000
const inHours = (h) => new Date(Date.now() + h * HOUR)

test("a timed code inside its real window applies", () => {
  assert.equal(normalizeConversionPromo("R7N2WP8J", inHours(23)), "R7N2WP8J")
  assert.equal(normalizeConversionPromo("B3H9KF5Q", inHours(11)), "B3H9KF5Q")
})

test("a link whose deadline is further out than the code ever runs gets the floor code", () => {
  // Before: ?until=9999999999 kept the 30% code alive forever.
  assert.equal(normalizeConversionPromo("B3H9KF5Q", new Date(9999999999 * 1000)), "MAC10")
  assert.equal(normalizeConversionPromo("B3H9KF5Q", inHours(14)), "MAC10")
  assert.equal(normalizeConversionPromo("R7N2WP8J", inHours(26)), "MAC10")
  assert.equal(normalizeConversionPromo("X9K4Q2MH", inHours(24 * 30)), "MAC10")
})

test("past or missing deadlines still fall back as before", () => {
  assert.equal(normalizeConversionPromo("R7N2WP8J", inHours(-1)), "MAC10")
  assert.equal(normalizeConversionPromo("R7N2WP8J", null), "MAC10")
  assert.equal(normalizeConversionPromo("WALL10", null), "WALL10")
  assert.equal(normalizeConversionPromo("WALL10", inHours(-1)), null)
})

test("sale email codes carry through, and checkout decides if the sale still runs", () => {
  assert.equal(normalizeConversionPromo("holiday30", null), "HOLIDAY30")
})

test("a Mac's own single-use offer code reaches checkout", () => {
  assert.equal(normalizeConversionPromo("mwk7q2np4xab", null), "MWK7Q2NP4XAB")
  // Not that shape: wrong symbols or length.
  assert.equal(normalizeConversionPromo("MWDNOTACODE!", null), null)
  assert.equal(normalizeConversionPromo("MWK7Q2NP4X01", null), null)
  assert.equal(normalizeConversionPromo("MWK7Q2NP4XABC", null), null)
})

test("private codes come from the PRIVATE_PROMO_CODES secret only", () => {
  const before = process.env.PRIVATE_PROMO_CODES
  try {
    delete process.env.PRIVATE_PROMO_CODES
    assert.equal(normalizeConversionPromo("EXAMPLEFREE", null), null)
    process.env.PRIVATE_PROMO_CODES = "ExampleFree, OTHERFREE"
    assert.equal(normalizeConversionPromo("examplefree", null), "EXAMPLEFREE")
    assert.equal(normalizeConversionPromo("OTHERFREE", null), "OTHERFREE")
    assert.equal(normalizeConversionPromo("EXAMPLE", null), null)
    assert.equal(normalizeConversionPromo("", null), null)
  } finally {
    if (before === undefined) delete process.env.PRIVATE_PROMO_CODES
    else process.env.PRIVATE_PROMO_CODES = before
  }
})
