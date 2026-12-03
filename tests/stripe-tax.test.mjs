import assert from "node:assert/strict"
import test from "node:test"

const { checkoutTaxMode, checkoutTaxParams, inlineProductTaxCode } = await import(
  "../lib/stripe/tax.ts"
)

test("tax stays off unless a flag is exactly true", () => {
  assert.equal(checkoutTaxMode({}), "off")
  assert.equal(checkoutTaxMode({ STRIPE_AUTOMATIC_TAX: "1" }), "off")
  assert.equal(checkoutTaxMode({ STRIPE_MANAGED_PAYMENTS: "yes" }), "off")
  assert.equal(checkoutTaxMode({ STRIPE_AUTOMATIC_TAX: " TRUE " }), "stripe_tax")
  assert.equal(checkoutTaxMode({ STRIPE_MANAGED_PAYMENTS: "true" }), "managed_payments")
})

test("Managed Payments wins when both flags are set", () => {
  assert.equal(
    checkoutTaxMode({ STRIPE_MANAGED_PAYMENTS: "true", STRIPE_AUTOMATIC_TAX: "true" }),
    "managed_payments"
  )
})

test("off keeps today's checkout: Adaptive Pricing only", () => {
  assert.deepEqual(checkoutTaxParams("off"), { adaptive_pricing: { enabled: true } })
})

test("Stripe Tax adds automatic tax and tax ID collection", () => {
  assert.deepEqual(checkoutTaxParams("stripe_tax"), {
    adaptive_pricing: { enabled: true },
    automatic_tax: { enabled: true },
    tax_id_collection: { enabled: true },
  })
})

test("Managed Payments sends only managed_payments (Stripe rejects the rest)", () => {
  assert.deepEqual(checkoutTaxParams("managed_payments"), {
    managed_payments: { enabled: true },
  })
})

test("inline Mac-seat products get a tax code only when tax is on", () => {
  assert.equal(inlineProductTaxCode("off", {}), undefined)
  assert.equal(inlineProductTaxCode("managed_payments", {}), "txcd_10103001")
  assert.equal(
    inlineProductTaxCode("stripe_tax", { STRIPE_MACWALL_TAX_CODE: " txcd_10202000 " }),
    "txcd_10202000"
  )
})
