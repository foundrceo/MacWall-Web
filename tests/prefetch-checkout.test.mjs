import assert from "node:assert/strict"
import test from "node:test"
import { loadFunctions } from "./source-harness.mjs"

function fixture({ answer, cookie = "", onFetch } = {}) {
  const state = { cookie, bodies: [] }
  const fns = loadFunctions(
    "lib/checkout/prefetch-checkout.ts",
    [
      "offerKey",
      "cacheKey",
      "resolveLeadEmail",
      "resolveVisitorId",
      "getPrefetchedCheckoutUrl",
      "isCoolingDown",
      "challengeSiteKey",
      "prefetchCheckoutSession",
      "takePrefetchedCheckoutUrl",
      "resolveCheckoutUrlForClick",
      "createCheckoutUrlForClick",
    ],
    {
      cache: new Map(),
      inflight: new Map(),
      failureCooldownUntil: new Map(),
      CACHE_TTL_MS: 1_200_000,
      FAILURE_COOLDOWN_MS: 65_000,
      DEFAULT_CHECKOUT_ERROR: "error",
      readAffonsoReferralCookie: () => state.cookie,
      readCheckoutLeadEmailCookie: () => "",
      readCheckoutVisitorIdCookie: () => "",
      getCrispstatsVisitorId: async () => "",
      waitForAffonsoReferralIfLanding: async () => state.cookie,
      parseCheckoutCreateError: async () => "error",
      solveTurnstile: async () => null,
      fetch: async (_url, init) => {
        state.bodies.push(JSON.parse(init.body))
        onFetch?.(state)
        return answer
          ? answer()
          : Response.json({
              url: `https://checkout.stripe.com/${state.bodies.length}`,
            })
      },
    }
  )
  return { ...fns, state }
}

test("a session made without a promo is not reused for one", async () => {
  const f = fixture()
  await f.prefetchCheckoutSession("permanent", {})
  const result = await f.resolveCheckoutUrlForClick("permanent", {
    promo: "TESTCODE",
    until: "1764000000",
  })
  assert.equal(f.state.bodies.length, 2)
  assert.equal(f.state.bodies[1].promo, "TESTCODE")
  assert.equal(f.state.bodies[1].until, "1764000000")
  assert.match(result.url, /2$/)
})

test("one press makes one session, with or without a promo", async () => {
  for (const terms of [{}, { promo: "A", until: "1764000000" }]) {
    const inFlight = fixture()
    void inFlight.prefetchCheckoutSession("permanent", terms)
    await inFlight.resolveCheckoutUrlForClick("permanent", terms)
    assert.equal(inFlight.state.bodies.length, 1)

    const ready = fixture()
    await ready.prefetchCheckoutSession("permanent", terms)
    await ready.resolveCheckoutUrlForClick("permanent", terms)
    assert.equal(ready.state.bodies.length, 1)
  }
})

test("closing the check is not asked again for a referred buyer", async () => {
  const f = fixture({
    cookie: "ref",
    answer: () =>
      Response.json({ challenge: "turnstile", site_key: "k" }, { status: 428 }),
  })
  const result = await f.resolveCheckoutUrlForClick("permanent", {})
  assert.equal(result.ok, false)
  assert.equal(f.state.bodies.length, 1)
})

test("a referral that arrives mid-request remakes the session", async () => {
  const f = fixture({
    onFetch: (state) => {
      state.cookie = "ref"
    },
  })
  const result = await f.resolveCheckoutUrlForClick("permanent", {})
  assert.equal(result.ok, true)
  assert.equal(f.state.bodies.length, 2)
})
