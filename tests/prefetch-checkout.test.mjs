import assert from "node:assert/strict"
import test from "node:test"
import { loadFunctions } from "./source-harness.mjs"

function fixture({ answer, cookie = "", onFetch, tracker = {} } = {}) {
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
      getCrispstatsVisitorId: async () => tracker.id ?? null,
      readCrispstatsVid: () => tracker.vid ?? null,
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

test("checkout names the visitor, or lets the server ask for this browser", async () => {
  const id = "6e45bf97e3ca2824c05171e43ea352ce"
  const sent = async (tracker) => {
    const f = fixture({ tracker })
    const result = await f.resolveCheckoutUrlForClick("permanent", {})
    assert.equal(result.ok, true)
    const { crispstats_visitor_id, crispstats_vid } = f.state.bodies[0]
    return { crispstats_visitor_id, crispstats_vid }
  }
  const none = undefined
  // One id is enough: the persistent one stays home when the visitor is known.
  assert.deepEqual(await sent({ id, vid: "123456" }), {
    crispstats_visitor_id: id,
    crispstats_vid: none,
  })
  assert.deepEqual(await sent({ vid: "123456" }), {
    crispstats_visitor_id: none,
    crispstats_vid: "123456",
  })
  // Blocked script or no consent: the sale goes through, unnamed.
  assert.deepEqual(await sent({}), {
    crispstats_visitor_id: none,
    crispstats_vid: none,
  })
})
