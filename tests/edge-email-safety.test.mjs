import test from "node:test"
import assert from "node:assert/strict"
import { loadFunctions } from "./source-harness.mjs"

const LIFECYCLE = "supabase/functions/_shared/lifecycle-send.ts"
const STRIPE = "supabase/functions/stripe-license-email/index.ts"
const quiet = { error() {}, log() {} }

function blockReason(answers) {
  const { marketingBlockReason, nextAllowedSendAt } = loadFunctions(
    LIFECYCLE,
    ["marketingBlockReason", "nextAllowedSendAt"],
    {
      MARKETING_MIN_GAP_MS: 1000,
      emailLooksDeliverable: () => true,
      domainAcceptsMail: async () => true,
      suppress: async () => {},
    }
  )
  const supabase = {
    rpc: async (name) => answers[name] ?? { data: false, error: null },
  }
  return {
    block: () => marketingBlockReason(supabase, "a@example.test"),
    next: () => nextAllowedSendAt(supabase, "a@example.test"),
  }
}

test("a failed purchase, unsubscribe or frequency check never reads as 'may be mailed'", async () => {
  const down = { data: null, error: { message: "gateway" } }
  assert.equal(await blockReason({}).block(), null)
  await assert.rejects(
    blockReason({ macwall_email_converted: down }).block(),
    /conversion_check_failed/
  )
  await assert.rejects(
    blockReason({ macwall_email_suppressed: down }).block(),
    /suppression_check_failed/
  )
  await assert.rejects(
    blockReason({ macwall_marketing_last_sent_at: down }).next(),
    /frequency_check_failed/
  )
})

test("the affiliate invite is not sent when the unsubscribe check fails", async () => {
  const sent = []
  const { scheduleAffiliateInviteEmail } = loadFunctions(
    STRIPE,
    ["scheduleAffiliateInviteEmail"],
    {
      AFFILIATE_INVITE_DELAY_MS: 1000,
      siteBaseUrl: () => "https://macwall.app",
      logoUrl: () => "",
      supportEmail: () => "",
      postalAddress: () => null,
      marketingFrom: (from) => from,
      unsubscribeUrlsFor: async () => null,
      buildLifecycleEmail: () => ({}),
      sendMarketingEmail: async (args) => {
        sent.push(args)
        return { ok: true, id: null }
      },
      console: quiet,
    }
  )
  const run = (answer) =>
    scheduleAffiliateInviteEmail({
      supabase: { rpc: async () => answer },
      to: "a@example.test",
      licenseKey: "synthetic",
    })
  await run({ data: null, error: { message: "gateway" } })
  assert.equal(sent.length, 0)
  await run({ data: false, error: null })
  assert.equal(sent.length, 1)
})

function marketingSend(response) {
  const { sendMarketingEmail } = loadFunctions(
    LIFECYCLE,
    ["sendMarketingEmail"],
    {
      listUnsubscribeHeaders: () => ({}),
      supportEmail: () => "support@example.test",
      console: quiet,
      AbortSignal,
      fetch: async (_url, options) => {
        assert.ok(options.signal, "a hung request must end")
        return response
      },
    }
  )
  return sendMarketingEmail({
    mail: { subject: "", html: "", text: "" },
    tags: [],
  })
}

test("a marketing email Resend already accepted under this key counts as sent", async () => {
  const conflict = (name) => Response.json({ name }, { status: 409 })
  assert.deepEqual(
    await marketingSend(conflict("invalid_idempotent_request")),
    { ok: true, id: null }
  )
  // The first request is still running: not known to be out yet.
  assert.deepEqual(
    await marketingSend(conflict("concurrent_idempotent_requests")),
    { ok: false, rateLimited: false, unanswered: true }
  )
  assert.deepEqual(await marketingSend(Response.json({}, { status: 429 })), {
    ok: false,
    rateLimited: true,
  })
})

test("a license email whose first try is still running at Resend is tried again", async () => {
  const run = async (name) => {
    const keys = []
    const { sendResendEmail } = loadFunctions(STRIPE, ["sendResendEmail"], {
      supportEmail: () => "support@example.test",
      resendErrorMessage: (_body, fallback) => fallback,
      sleep: async () => {},
      console: quiet,
      AbortSignal,
      fetch: async (_url, options) => {
        assert.ok(options.signal, "a hung request must end")
        keys.push(options.headers["Idempotency-Key"])
        return keys.length === 1
          ? Response.json({ name }, { status: 409 })
          : Response.json({ id: "re_1" })
      },
    })
    const result = await sendResendEmail({ idempotencyKey: "license/synthetic" })
    return { result, keys }
  }
  const again = await run("concurrent_idempotent_requests")
  assert.deepEqual(again.result, { ok: true, id: "re_1" })
  assert.deepEqual(again.keys, ["license/synthetic", "license/synthetic"])
  const final = await run("invalid_idempotent_request")
  assert.equal(final.result.ok, false)
  assert.equal(final.keys.length, 1)
})

/** One queue row through processQueueRow, with Resend answering `result`. */
async function queueRow(name, result) {
  const patches = []
  const deletes = []
  const table = () => {
    const q = {
      insert: async () => ({ error: null }),
      delete: () => {
        deletes.push(true)
        return q
      },
      eq: () => q,
      then: (resolve) => resolve({ error: null }),
    }
    return q
  }
  const { processQueueRow } = loadFunctions(
    `supabase/functions/${name}/index.ts`,
    ["processQueueRow"],
    {
      LIFECYCLE_PROMO: { ten: { code: "x" }, twenty: { code: "y", validHours: 24 } },
      TRIAL_OFFER_HOURS: 24,
      STEP_EMAIL: {},
      PRESENTMENT_API_VERSION: "test",
      parseStep: (step) => step,
      stepFromReason: () => "r1",
      baseSessionId: (id) => id,
      cartDeviceCount: async () => 3,
      sessionPriceLabel: () => null,
      cancelSequence: async () => {},
      cancelPendingForVisitor: async () => {},
      enqueueFollowUps: async () => {},
      marketingBlockReason: async () => null,
      nextAllowedSendAt: async () => null,
      unsubscribeUrlsFor: async () => null,
      buildLifecycleEmail: () => ({}),
      lifecycleCheckoutHref: () => "",
      siteBaseUrl: () => "",
      logoUrl: () => "",
      supportEmail: () => "",
      postalAddress: () => null,
      markQueueRow: async (_supabase, _id, patch) => patches.push(patch),
      sendMarketingEmail: async () => result,
      console: quiet,
    }
  )
  const outcome = await processQueueRow({
    row: {
      id: 1,
      visitor_id: "v",
      email: "a@example.test",
      step: "offer",
      checkout_session_id: "cs_1",
      customer_email: "a@example.test",
      reason: "recovery:r1",
    },
    supabase: { from: table },
    stripe: {
      checkout: { sessions: { retrieve: async () => ({ status: "expired" }) } },
    },
    appName: "MacWall",
  })
  return { outcome, patches, deletes }
}

test("a queued email that fails is postponed, so it can't hold up the queue", async () => {
  for (const name of ["process-checkout-recovery", "process-trial-ended-emails"]) {
    const failed = await queueRow(name, { ok: false, rateLimited: false })
    assert.equal(failed.outcome, "failed", name)
    assert.equal(failed.deletes.length, 1, name)
    assert.deepEqual(Object.keys(failed.patches[0]), ["scheduled_send_at"], name)
    const waitMs = Date.parse(failed.patches[0].scheduled_send_at) - Date.now()
    assert.ok(waitMs > 29 * 60_000 && waitMs <= 30 * 60_000, name)
    // Resend asked everyone to slow down: the row keeps its place.
    const limited = await queueRow(name, { ok: false, rateLimited: true })
    assert.equal(limited.outcome, "rate_limited", name)
    assert.deepEqual(limited.patches, [], name)
  }
})

test("an address is matched as itself, whatever wildcards it contains", () => {
  const { emailPattern } = loadFunctions(STRIPE, ["emailPattern"])
  assert.equal(emailPattern("john_doe@x.test"), "john\\_doe@x.test")
  assert.equal(emailPattern("50%off\\@x.test"), "50\\%off\\\\@x.test")
  // PostgREST turns every `*` into `%`, even an escaped one.
  assert.equal(emailPattern("a*b@x.test"), "a_b@x.test")
})

test("unsubscribe links use their own secret once it is set", async () => {
  const link = async (env) => {
    const { unsubscribeUrlsFor } = loadFunctions(
      LIFECYCLE,
      ["bytesToBase64Url", "signUnsubscribeToken", "unsubscribeUrlsFor"],
      {
        textEncoder: new TextEncoder(),
        siteBaseUrl: () => "https://macwall.app",
        Deno: { env: { get: (name) => env[name] } },
      }
    )
    return (await unsubscribeUrlsFor("a@example.test"))?.page
  }
  const cron = await link({ CRON_SECRET: "cron" })
  const own = await link({ CRON_SECRET: "cron", UNSUBSCRIBE_SECRET: "own" })
  assert.notEqual(own, cron)
  assert.equal(
    await link({ CRON_SECRET: "changed", UNSUBSCRIBE_SECRET: "own" }),
    own,
    "changing the cron secret keeps old links working"
  )
  assert.equal(await link({ CRON_SECRET: "cron", UNSUBSCRIBE_SECRET: " " }), cron)
})

test("a dropped connection to Apple is one failed push, not the end of the broadcast", async () => {
  const { sendAlert } = loadFunctions(
    "supabase/functions/macwall-apns/index.ts",
    ["sendAlert"],
    {
      BUNDLE_ID: "com.example.test",
      providerJwt: async () => "synthetic",
      apnsHost: () => "example.test",
      alertUserInfo: () => ({}),
      AbortSignal,
      fetch: async () => {
        throw new TypeError("connection reset")
      },
    }
  )
  assert.deepEqual(await sendAlert("production", "t", "title", "body", "id"), {
    ok: false,
    status: 0,
    reason: "network",
  })
})
