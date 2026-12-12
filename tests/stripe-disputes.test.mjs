import test from "node:test"
import assert from "node:assert/strict"
import { loadFunctions } from "./source-harness.mjs"

const FILE = "supabase/functions/stripe-license-email/index.ts"

function disputeFixture({
  status = "lost",
  paymentIntent = "pi_test",
  chargeMeta = {},
  chargePaymentIntent = "pi_from_charge",
  stripeDown = false,
} = {}) {
  const calls = []
  const { handleChargeDisputeClosed } = loadFunctions(
    FILE,
    ["handleChargeDisputeClosed"],
    { console: { error() {} } }
  )
  const stripe = {
    charges: {
      retrieve: async (id) => {
        if (stripeDown) throw new Error("offline")
        return { id, payment_intent: chargePaymentIntent, metadata: chargeMeta }
      },
    },
  }
  const supabase = {
    rpc: async (name, params) => {
      calls.push([name, params])
      return { data: 1, error: null }
    },
  }
  const event = {
    type: "charge.dispute.closed",
    data: {
      object: {
        id: "dp_test",
        status,
        charge: "ch_test",
        payment_intent: paymentIntent,
      },
    },
  }
  return {
    run: async () =>
      (await handleChargeDisputeClosed({ event, stripe, supabase })).json(),
    calls,
  }
}

test("a lost chargeback revokes the license like a refund", async () => {
  const f = disputeFixture({ chargeMeta: { license_key: "MW-ABCD" } })
  assert.deepEqual(await f.run(), { ok: true, revoked: 1 })
  assert.deepEqual(f.calls, [
    [
      "record_macwall_stripe_refund",
      { p_payment_intent_id: "pi_test", p_license_key: "MW-ABCD" },
    ],
  ])
})

test("a won or still-open dispute leaves the license alone", async () => {
  for (const status of ["won", "warning_closed", "needs_response"]) {
    const f = disputeFixture({ status })
    assert.deepEqual(await f.run(), { ok: true, skipped: `dispute_${status}` })
    assert.equal(f.calls.length, 0)
  }
})

test("a dispute without a payment id finds it on the charge", async () => {
  const f = disputeFixture({ paymentIntent: null })
  await f.run()
  assert.equal(f.calls[0][1].p_payment_intent_id, "pi_from_charge")
})

test("Stripe down with no payment id: Stripe is asked to retry", async () => {
  const f = disputeFixture({ paymentIntent: null, stripeDown: true })
  assert.deepEqual(await f.run(), { ok: false, error: "dispute_lookup_failed" })
  assert.equal(f.calls.length, 0)
})

test("the webhook routes charge.dispute.closed to the dispute handler", async () => {
  const routed = []
  const { handleStripeEvent } = loadFunctions(FILE, ["handleStripeEvent"], {
    handleChargeDisputeClosed: async () => {
      routed.push("dispute")
      return Response.json({ ok: true })
    },
  })
  await handleStripeEvent({
    event: { id: "evt", type: "charge.dispute.closed", data: { object: {} } },
    stripe: {},
    supabase: {},
    resendKey: "synthetic",
    from: "test@example.test",
  })
  assert.deepEqual(routed, ["dispute"])
})
