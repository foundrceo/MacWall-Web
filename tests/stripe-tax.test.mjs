import assert from "node:assert/strict"
import test from "node:test"

import { loadFunctions } from "./source-harness.mjs"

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

test("a product made at checkout looks like the ones in Stripe", () => {
  const { buildLineItems } = loadFunctions(
    "lib/stripe/create-macwall-checkout-session.ts",
    ["checkoutIconUrl", "inlineProductDisplay", "buildLineItems"],
    {
      macwall: { website: "https://macwall.app/" },
      macwallFavicons: { android512: "/favicon_io/android-chrome-512x512.png" },
      inlineProductTaxCode: () => "txcd_10103001",
      catalogOfferForMacSeats: () => null,
    }
  )
  const input = { unitAmount: 999, maxDevices: 4, productName: "MacWall Pro (4 Macs)" }
  const [item] = buildLineItems({ quote: { macs: 4 }, catalog: null, ...input })
  const { product_data: product, unit_amount, currency } = item.price_data
  assert.equal(product.name, "MacWall Pro (4 Macs)")
  assert.match(product.description, /^One license for 4 Macs\. .*macOS 26 or later/)
  assert.deepEqual(product.images, [
    "https://macwall.app/favicon_io/android-chrome-512x512.png",
  ])
  // The license email counts Macs from this; the price and tax don't move.
  assert.deepEqual(product.metadata, { max_devices: "4" })
  assert.equal(product.tax_code, "txcd_10103001")
  assert.deepEqual([unit_amount, currency], [999, "usd"])

  // Catalog prices still go to Stripe by id alone.
  assert.deepEqual(
    buildLineItems({ quote: null, catalog: { lineItems: ["price_x"] }, ...input }),
    [{ price: "price_x", quantity: 1 }]
  )
})
