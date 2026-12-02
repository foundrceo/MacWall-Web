import assert from "node:assert/strict"
import test from "node:test"

const { stripeAutomaticTaxEnabled, checkoutTaxParams } = await import(
  "../lib/stripe/tax.ts"
)

test("Stripe Tax stays off unless STRIPE_AUTOMATIC_TAX is exactly true", () => {
  assert.equal(stripeAutomaticTaxEnabled({}), false)
  assert.equal(stripeAutomaticTaxEnabled({ STRIPE_AUTOMATIC_TAX: "" }), false)
  assert.equal(stripeAutomaticTaxEnabled({ STRIPE_AUTOMATIC_TAX: "1" }), false)
  assert.equal(stripeAutomaticTaxEnabled({ STRIPE_AUTOMATIC_TAX: " TRUE " }), true)
})

test("checkout gets no tax params while off", () => {
  assert.deepEqual(checkoutTaxParams(false), {})
})

test("checkout turns on automatic tax and tax ID collection when on", () => {
  assert.deepEqual(checkoutTaxParams(true), {
    automatic_tax: { enabled: true },
    tax_id_collection: { enabled: true },
  })
})
