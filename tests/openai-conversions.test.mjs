import test from "node:test"
import assert from "node:assert/strict"
import crypto from "node:crypto"
import { loadFunctions } from "./source-harness.mjs"

const FN = "supabase/functions/stripe-license-email/index.ts"

function load({ env = {}, fetchImpl } = {}) {
  const requests = []
  const globals = {
    Deno: { env: { get: (k) => env[k] } },
    fetch: async (url, init) => {
      requests.push({ url, init })
      return fetchImpl ? fetchImpl(url, init) : new Response("", { status: 202 })
    },
    OPENAI_CONVERSIONS_API_URL: "https://bzr.openai.com/v1/events",
    OPENAI_MAX_EVENT_AGE_MS: 7 * 24 * 60 * 60 * 1000,
    console: { warn() {}, error() {} },
  }
  const fns = loadFunctions(
    FN,
    ["sha256Hex", "siteBaseUrl", "openAiPurchaseEvent", "sendOpenAiPurchase"],
    globals
  )
  return { ...fns, requests }
}

const ENV = {
  OPENAI_CONVERSIONS_API_KEY: "test-key",
  OPENAI_PIXEL_ID: "TestPixel123",
}

const sha = (v) => crypto.createHash("sha256").update(v).digest("hex")

test("order_created matches the browser event id and carries the click", async () => {
  const { sendOpenAiPurchase, requests } = load({ env: ENV })
  const now = Date.now()
  await sendOpenAiPurchase({
    email: "  Buyer@Example.test ",
    checkoutSessionId: "cs_test_1",
    amountMinor: 1299,
    currency: "usd",
    occurredAtMs: now,
    country: "us",
    metadata: {
      oai_oppref: "oppref_abc",
      oai_obref: "123e4567-e89b-42d3-a456-426614174000",
      oai_ip: "203.0.113.1",
      oai_ua: "Mozilla/5.0",
    },
  })
  assert.equal(requests.length, 1)
  const { url, init } = requests[0]
  assert.equal(url, "https://bzr.openai.com/v1/events?pid=TestPixel123")
  assert.equal(init.method, "POST")
  assert.equal(init.headers.Authorization, "Bearer test-key")
  const body = JSON.parse(init.body)
  assert.deepEqual(body, {
    events: [
      {
        id: "cs_test_1_order_created",
        type: "order_created",
        timestamp_ms: now,
        action_source: "web",
        source_url: "https://macwall.app/activate",
        oppref: "oppref_abc",
        user: {
          emails_sha256: [sha("buyer@example.test")],
          obref: "123e4567-e89b-42d3-a456-426614174000",
          ip_address: "203.0.113.1",
          user_agent: "Mozilla/5.0",
          countries: ["US"],
        },
        data: {
          type: "contents",
          amount: 1299,
          currency: "USD",
          contents: [
            {
              id: "macwall-pro",
              name: "MacWall Pro",
              content_type: "product",
              quantity: 1,
              amount: 1299,
              currency: "USD",
            },
          ],
        },
      },
    ],
  })
})

test("without ad cookies only the hashed email is sent, never empty fields", async () => {
  const { openAiPurchaseEvent } = load({ env: ENV })
  const event = await openAiPurchaseEvent({
    email: "a@b.test",
    checkoutSessionId: "cs_2",
    amountMinor: 44150,
    currency: "inr",
    occurredAtMs: 1,
    country: "",
    metadata: { oai_ip: "", oai_ua: "" },
    siteUrl: "https://macwall.app",
  })
  assert.equal("oppref" in event, false)
  assert.deepEqual(event.user, { emails_sha256: [sha("a@b.test")] })
  assert.equal(event.data.currency, "INR")
})

test("nothing is sent without a key, a positive amount, or within 7 days", async () => {
  const noKey = load({ env: {} })
  await noKey.sendOpenAiPurchase({
    email: "a@b.test",
    checkoutSessionId: "cs",
    amountMinor: 1299,
    currency: "usd",
    occurredAtMs: Date.now(),
  })
  assert.equal(noKey.requests.length, 0)

  const withKey = load({ env: ENV })
  for (const amountMinor of [0, null, 12.5]) {
    await withKey.sendOpenAiPurchase({
      email: "a@b.test",
      checkoutSessionId: "cs",
      amountMinor,
      currency: "usd",
      occurredAtMs: Date.now(),
    })
  }
  await withKey.sendOpenAiPurchase({
    email: "a@b.test",
    checkoutSessionId: "cs",
    amountMinor: 1299,
    currency: "usd",
    occurredAtMs: Date.now() - 8 * 24 * 60 * 60 * 1000,
  })
  assert.equal(withKey.requests.length, 0)
})

test("a failed or throwing request never breaks fulfillment", async () => {
  const failing = load({
    env: ENV,
    fetchImpl: async () => new Response("bad", { status: 400 }),
  })
  await failing.sendOpenAiPurchase({
    email: "a@b.test",
    checkoutSessionId: "cs",
    amountMinor: 1299,
    currency: "usd",
    occurredAtMs: Date.now(),
  })
  const throwing = load({
    env: ENV,
    fetchImpl: async () => {
      throw new Error("offline")
    },
  })
  await throwing.sendOpenAiPurchase({
    email: "a@b.test",
    checkoutSessionId: "cs",
    amountMinor: 1299,
    currency: "usd",
    occurredAtMs: Date.now(),
  })
  assert.equal(failing.requests.length, 1)
  assert.equal(throwing.requests.length, 1)
})
