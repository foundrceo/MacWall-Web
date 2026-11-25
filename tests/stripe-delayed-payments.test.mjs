import test from "node:test"
import assert from "node:assert/strict"
import { loadFunctions } from "./source-harness.mjs"

const FILE = "supabase/functions/stripe-license-email/index.ts"

function routerFixture() {
  const routed = []
  const stub = (name) => async (args) => {
    routed.push([name, args])
    return Response.json({ ok: true, handler: name })
  }
  const { handleStripeEvent } = loadFunctions(FILE, ["handleStripeEvent"], {
    handleCheckoutSessionCreated: stub("created"),
    handleCheckoutCompleted: stub("completed"),
    handleAsyncPaymentFailed: stub("async_failed"),
    handleCheckoutSessionExpired: stub("expired"),
    handleInvoicePaid: stub("invoice_paid"),
    handlePaymentFailed: stub("payment_failed"),
    handleChargeRefunded: stub("refunded"),
    handleSubscriptionStatusChange: stub("subscription"),
  })
  const run = (type) =>
    handleStripeEvent({
      event: { id: "evt_test", type, data: { object: { id: "obj" } } },
      stripe: {},
      supabase: {},
      resendKey: "synthetic",
      from: "test@example.test",
    })
  return { run, routed }
}

test("a delayed payment that settles mints the license like an instant one", async () => {
  const f = routerFixture()
  await f.run("checkout.session.completed")
  await f.run("checkout.session.async_payment_succeeded")
  assert.deepEqual(
    f.routed.map((r) => r[0]),
    ["completed", "completed"]
  )
})

test("a failed delayed payment and a paid invoice have their own handlers", async () => {
  const f = routerFixture()
  await f.run("checkout.session.async_payment_failed")
  await f.run("invoice.paid")
  assert.deepEqual(
    f.routed.map((r) => r[0]),
    ["async_failed", "invoice_paid"]
  )
  const skipped = await (await f.run("customer.created")).json()
  assert.deepEqual(skipped, { ok: true, skipped: "customer.created" })
})

function asyncFailedFixture(options = {}) {
  const sent = []
  const { handleAsyncPaymentFailed } = loadFunctions(
    FILE,
    [
      "sessionCustomerEmail",
      "licenseKeyFromSession",
      "buildPaymentFailedEmail",
      "handleAsyncPaymentFailed",
    ],
    {
      Deno: { env: { get: () => undefined } },
      siteBaseUrl: () => "https://macwall.app",
      logoUrl: () => "https://macwall.app/logo.png",
      supportEmail: () => "support@example.test",
      renderEmailHtml: (content) => `<p>${content.paragraphs.join(" ")}</p>`,
      renderEmailText: (content) => content.paragraphs.join("\n"),
      lifecycleCheckoutHref: (a) =>
        `https://macwall.app/api/checkout/create-session?offer=${a.offerSlug ?? "permanent"}`,
      sendResendEmail: async (a) => {
        sent.push(a)
        return options.emailFailure
          ? { ok: false, status: 429, error: "retry", retryable: true }
          : { ok: true, id: "re_1" }
      },
      console: { error() {} },
    }
  )
  const supabase = {
    from: () => {
      const q = {
        select: () => q,
        eq: () => q,
        maybeSingle: async () => ({
          data: options.active ? { status: "active" } : { status: "pending" },
          error: null,
        }),
      }
      return q
    },
  }
  const session = {
    id: "cs_test",
    mode: "payment",
    payment_status: options.paid ? "paid" : "unpaid",
    customer_details: { email: options.noEmail ? null : "buyer@example.test" },
    metadata: { license_key: "MW-TEST-TEST-TEST", offer_slug: "permanent_5" },
  }
  return {
    run: async () =>
      (
        await handleAsyncPaymentFailed({
          session,
          supabase,
          resendKey: "synthetic",
          from: "test@example.test",
        })
      ).json(),
    sent,
  }
}

test("a failed delayed payment emails the buyer once, with a way to try again", async () => {
  const f = asyncFailedFixture()
  assert.deepEqual(await f.run(), { ok: true, payment_failed_emailed: true })
  assert.equal(f.sent.length, 1)
  assert.equal(f.sent[0].to, "buyer@example.test")
  assert.equal(f.sent[0].idempotencyKey, "payment-failed/cs_test")
  assert.match(f.sent[0].subject, /didn't go through/)
  assert.match(f.sent[0].text, /nothing was charged/)
  assert.match(f.sent[0].html, /nothing was charged/)
})

test("no failure email when the license is active, paid, or there is no email", async () => {
  for (const options of [{ active: true }, { paid: true }, { noEmail: true }]) {
    const f = asyncFailedFixture(options)
    const body = await f.run()
    assert.equal(body.ok, true)
    assert.ok(body.skipped)
    assert.equal(f.sent.length, 0)
  }
})

function invoiceFixture(options = {}) {
  const calls = []
  const emails = []
  const { handleInvoicePaid } = loadFunctions(
    FILE,
    ["parseDeviceCount", "generateLicenseKey", "handleInvoicePaid"],
    {
      MAX_LICENSE_DEVICES: 100,
      MAX_LICENSE_INVOICE_CENTS: 5000,
      LICENSE_KEY_ALPHABET: "ABCDEFGHJKLMNPQRSTUVWXYZ23456789",
      Deno: { env: { get: () => undefined } },
      cancelCheckoutRecovery: async () => {},
      cancelTrialEndedEmails: async () => {},
      deliverLicenseEmail: async (a) => {
        emails.push(a)
        return options.emailFailure
          ? { ok: false, status: 429, error: "retry", retryable: true }
          : { ok: true, id: "re_1" }
      },
      console: { error() {} },
    }
  )
  const supabase = {
    from: (table) => {
      let op = "select"
      const q = {
        select: () => q,
        eq: () => q,
        ilike: () => q,
        limit: () => q,
        upsert: (value) => {
          op = "upsert"
          calls.push([table, op, value])
          return q
        },
        update: (value) => {
          op = "update"
          calls.push([table, op, value])
          return q
        },
        then(resolve, reject) {
          let data = []
          if (op === "select" && table === "macwall_stripe_license_emails") {
            data = options.ledger ? [options.ledger] : []
          }
          if (op === "select" && table === "macwall_licenses") {
            data = options.licensed ? [{ license_key: "MW-OWNED" }] : []
          }
          return Promise.resolve({ data, error: null }).then(resolve, reject)
        },
      }
      return q
    },
  }
  const invoice = {
    id: "in_test",
    status: "paid",
    billing_reason: "manual",
    subscription: null,
    amount_paid: 499,
    customer_email: "Buyer@Example.test",
    payment_intent: "pi_invoice",
    metadata: {},
    ...(options.invoice ?? {}),
  }
  return {
    run: async () =>
      (
        await handleInvoicePaid({
          event: { id: "evt_invoice", data: { object: invoice } },
          supabase,
          resendKey: "synthetic",
          from: "test@example.test",
        })
      ).json(),
    calls,
    emails,
  }
}

test("a paid manual invoice mints an active license and emails the key", async () => {
  const f = invoiceFixture()
  const body = await f.run()
  assert.equal(body.ok, true)
  assert.equal(body.emailed_to, "buyer@example.test")
  const [ledger, license, delivered] = f.calls
  assert.equal(ledger[0], "macwall_stripe_license_emails")
  assert.equal(ledger[2].checkout_session_id, "in_test")
  assert.equal(ledger[2].delivery_status, "pending")
  assert.equal(license[0], "macwall_licenses")
  assert.equal(license[2].status, "active")
  assert.equal(license[2].max_devices, 3)
  assert.equal(license[2].stripe_payment_intent_id, "pi_invoice")
  assert.match(
    license[2].license_key,
    /^MW-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/
  )
  assert.equal(license[2].license_key, ledger[2].license_key)
  assert.equal(delivered[2].delivery_status, "sent")
  assert.equal(f.emails[0].licenseKey, license[2].license_key)
})

test("invoice metadata sets the Mac count", async () => {
  const f = invoiceFixture({ invoice: { metadata: { max_devices: "5" } } })
  await f.run()
  assert.equal(f.calls[1][2].max_devices, 5)
  assert.equal(f.calls[1][2].plan_slug, "pro_plus")
})

test("a retried invoice reuses the key it already wrote and never mints twice", async () => {
  const f = invoiceFixture({
    ledger: { license_key: "MW-AAAA-BBBB-CCCC", delivery_status: "failed" },
  })
  await f.run()
  assert.equal(f.calls[0][0], "macwall_licenses")
  assert.equal(f.calls[0][2].license_key, "MW-AAAA-BBBB-CCCC")
  assert.equal(f.emails[0].licenseKey, "MW-AAAA-BBBB-CCCC")
  const done = invoiceFixture({
    ledger: { license_key: "MW-AAAA-BBBB-CCCC", delivery_status: "sent" },
  })
  assert.deepEqual(await done.run(), { ok: true, skipped: "already_emailed" })
  assert.equal(done.calls.length, 0)
})

test("invoices that are not a new license never mint one", async () => {
  for (const [options, reason] of [
    [{ licensed: true }, "already_licensed"],
    [
      { invoice: { billing_reason: "subscription_cycle" } },
      "not_manual_invoice",
    ],
    [{ invoice: { subscription: "sub_1" } }, "not_manual_invoice"],
    [{ invoice: { metadata: { macwall_license: "none" } } }, "not_a_license"],
    [{ invoice: { amount_paid: 58000000 } }, "needs_owner_review"],
    [{ invoice: { amount_paid: 0 } }, "not_paid"],
  ]) {
    const f = invoiceFixture(options)
    assert.deepEqual(await f.run(), { ok: true, skipped: reason })
    assert.equal(f.calls.length, 0)
    assert.equal(f.emails.length, 0)
  }
})

test("a failed key email is recorded and retried", async () => {
  const f = invoiceFixture({ emailFailure: true })
  const res = await f.run()
  assert.equal(res.ok, false)
  assert.equal(f.calls.at(-1)[2].delivery_status, "failed")
})
