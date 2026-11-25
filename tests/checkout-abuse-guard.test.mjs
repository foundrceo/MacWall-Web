import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import { loadFunctions } from "./source-harness.mjs"

const { checkoutGuardConfig, decideCheckoutGuard } = loadFunctions(
  "lib/checkout/abuse-guard.ts",
  ["boundedInt", "checkoutGuardConfig", "decideCheckoutGuard"],
  {
    CHECKOUT_RATE_LIMITED_ERROR: "rate_limited",
    CHECKOUT_CHALLENGE_ERROR: "challenge",
    console: { error() {} },
  }
)

/** In-memory stand-in for consume_macwall_public_quota. */
function quotaStore({ down = false } = {}) {
  const used = new Map()
  const calls = []
  return {
    calls,
    consume: async (subject, operation, limit, seconds) => {
      calls.push([subject, operation, limit, seconds])
      if (down) throw new Error("quota_unavailable")
      const key = `${operation}:${subject}`
      const next = (used.get(key) ?? 0) + 1
      if (next > limit) return false
      used.set(key, next)
      return true
    },
  }
}

function decide(config, store, extra = {}) {
  return decideCheckoutGuard({
    config,
    ip: "203.0.113.7",
    visitorId: "visitor-1",
    turnstileToken: null,
    consume: store.consume,
    verifyToken: async () => true,
    ...extra,
  })
}

test("with no env set, both brakes are off and nothing is counted", async () => {
  const config = checkoutGuardConfig({})
  assert.equal(config.rateLimit, false)
  assert.equal(config.turnstile, null)
  const store = quotaStore()
  for (let i = 0; i < 50; i++) {
    assert.deepEqual(await decide(config, store), { ok: true })
  }
  assert.equal(store.calls.length, 0)
})

test("config reads the flags and falls back on bad numbers", () => {
  const config = checkoutGuardConfig({
    CHECKOUT_RATE_LIMIT: "on",
    CHECKOUT_SESSIONS_PER_HOUR: "abc",
    CHECKOUT_SESSIONS_PER_DAY: "7",
    TURNSTILE_SITE_KEY: "site",
    TURNSTILE_SECRET_KEY: "secret",
  })
  assert.equal(config.rateLimit, true)
  assert.equal(config.perHour, 20)
  assert.equal(config.perDay, 7)
  assert.deepEqual(config.turnstile, {
    siteKey: "site",
    secretKey: "secret",
    after: 2,
  })
  // Half a Turnstile setup is no Turnstile.
  assert.equal(
    checkoutGuardConfig({ TURNSTILE_SITE_KEY: "site" }).turnstile,
    null
  )
})

test("rate limit refuses sessions past the hourly cap per IP and per visitor", async () => {
  const config = checkoutGuardConfig({
    CHECKOUT_RATE_LIMIT: "on",
    CHECKOUT_SESSIONS_PER_HOUR: "5",
  })
  const store = quotaStore()
  for (let i = 0; i < 5; i++) {
    assert.deepEqual(await decide(config, store), { ok: true })
  }
  const refused = await decide(config, store)
  assert.equal(refused.ok, false)
  assert.equal(refused.status, 429)
  const operations = new Set(store.calls.map((c) => c[1]))
  assert.ok(operations.has("checkout_session_ip_hour"))
  assert.ok(operations.has("checkout_session_ip_day"))
  assert.ok(operations.has("checkout_session_visitor_hour"))
  // The same visitor from another IP is still capped.
  const other = await decide(config, store, { ip: "198.51.100.1" })
  assert.equal(other.status, 429)
})

test("a quota outage never blocks a buyer", async () => {
  const config = checkoutGuardConfig({ CHECKOUT_RATE_LIMIT: "on" })
  assert.deepEqual(await decide(config, quotaStore({ down: true })), {
    ok: true,
  })
})

test("Turnstile is asked for only after the free sessions, and a valid token passes", async () => {
  const config = checkoutGuardConfig({
    TURNSTILE_SITE_KEY: "site",
    TURNSTILE_SECRET_KEY: "secret",
    CHECKOUT_TURNSTILE_AFTER: "2",
  })
  const store = quotaStore()
  assert.deepEqual(await decide(config, store), { ok: true })
  assert.deepEqual(await decide(config, store), { ok: true })
  const challenged = await decide(config, store)
  assert.equal(challenged.ok, false)
  assert.equal(challenged.status, 428)
  assert.equal(challenged.challenge, "turnstile")
  assert.equal(challenged.siteKey, "site")

  const seen = []
  const passed = await decide(config, store, {
    turnstileToken: "token",
    verifyToken: async (secret, token, ip) => {
      seen.push([secret, token, ip])
      return true
    },
  })
  assert.deepEqual(passed, { ok: true })
  assert.deepEqual(seen, [["secret", "token", "203.0.113.7"]])

  const rejected = await decide(config, store, {
    turnstileToken: "forged",
    verifyToken: async () => false,
  })
  assert.equal(rejected.status, 428)
})

test("Cloudflare being unreachable lets a buyer with a token through", async () => {
  const config = checkoutGuardConfig({
    TURNSTILE_SITE_KEY: "site",
    TURNSTILE_SECRET_KEY: "secret",
    CHECKOUT_TURNSTILE_AFTER: "0",
  })
  const result = await decide(config, quotaStore(), {
    turnstileToken: "token",
    verifyToken: async () => {
      throw new Error("timeout")
    },
  })
  assert.deepEqual(result, { ok: true })
})

test("the checkout route and the buy buttons are wired to the guard", () => {
  const route = fs.readFileSync(
    "app/api/checkout/create-session/route.ts",
    "utf8"
  )
  assert.match(route, /guardCheckoutRequest\(/)
  assert.match(route, /turnstile_token/)
  const client = fs.readFileSync("lib/checkout/prefetch-checkout.ts", "utf8")
  assert.match(client, /status === 428 && options\.force/)
  assert.match(client, /solveTurnstile\(/)
  const config = fs.readFileSync("next.config.mjs", "utf8")
  assert.match(config, /frame-src[^"]*challenges\.cloudflare\.com/)
})

function expireFixture({ failed, limit }) {
  const expired = []
  const { expireAfterTooManyFailures } = loadFunctions(
    "supabase/functions/stripe-license-email/index.ts",
    ["expireAfterTooManyFailures"],
    {
      Deno: {
        env: {
          get: (name) =>
            name === "CHECKOUT_MAX_FAILED_PAYMENTS" ? limit : undefined,
        },
      },
      console: { error() {} },
    }
  )
  const stripe = {
    charges: {
      list: async () => ({
        data: [
          ...Array.from({ length: failed }, () => ({ status: "failed" })),
          { status: "pending" },
        ],
      }),
    },
    checkout: {
      sessions: {
        expire: async (id) => {
          expired.push(id)
        },
      },
    },
  }
  return {
    run: () =>
      expireAfterTooManyFailures({
        stripe,
        paymentIntentId: "pi_test",
        checkoutSessionId: "cs_test",
      }),
    expired,
  }
}

test("a session is closed after too many failed cards, only when configured", async () => {
  const off = expireFixture({ failed: 20, limit: undefined })
  assert.equal(await off.run(), false)
  assert.deepEqual(off.expired, [])

  const under = expireFixture({ failed: 5, limit: "6" })
  assert.equal(await under.run(), false)
  assert.deepEqual(under.expired, [])

  const over = expireFixture({ failed: 6, limit: "6" })
  assert.equal(await over.run(), true)
  assert.deepEqual(over.expired, ["cs_test"])
})
