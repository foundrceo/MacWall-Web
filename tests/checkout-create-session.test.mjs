import assert from "node:assert/strict"
import test from "node:test"
import { inert, loadClientModule } from "./client-harness.mjs"

const URL_ = "https://macwall.app/api/checkout/create-session"
const bounded = loadClientModule("lib/http/bounded-json.ts")

/** The route with Stripe replaced: it answers with a lead's stored email. */
function route({ cookies = {}, lookup = async () => null } = {}) {
  const lookups = []
  const sessions = []
  const response = (init) => {
    const set = {}
    return {
      ...init,
      set,
      cookies: { set: (name, value) => (set[name] = value) },
    }
  }
  const handlers = loadClientModule(
    "app/api/checkout/create-session/route.ts",
    {
      modules: {
        "next/headers": { cookies: async () => ({
            get: (name) =>
              name in cookies ? { value: cookies[name] } : undefined,
          }) },
        "next/server": {
          NextResponse: {
            redirect: (url, status) => response({ url: String(url), status }),
            json: (body, init) =>
              response({ body, status: init?.status ?? 200 }),
          },
        },
        "@/lib/geo/resolve-visitor-country": {
          resolveVisitorCountry: async () => "US",
        },
        "@/lib/http/bounded-json": bounded,
        "@/lib/http/rate-limit": {
          clientIpFromRequest: () => "203.0.113.7",
          createInMemoryRateLimiter: () => () => ({ limited: false }),
        },
        "@/lib/http/bot-user-agent": {
          isAutomationUserAgent: () => false,
          isLikelyBotUserAgent: () => false,
        },
        "@/lib/analytics/meta-shared": inert,
        "@/lib/analytics/openai-config": inert,
        "@/lib/analytics/tiktok-shared": inert,
        "@/lib/checkout/abuse-guard": {
          guardCheckoutRequest: async () => ({ ok: true }),
        },
        "@/lib/checkout/checkout-binding": {
          ...inert,
          normalizeCheckoutBinding: () => null,
          newCheckoutBinding: () => "b".repeat(32),
          checkoutBindingHash: () => "hash",
          CHECKOUT_BINDING_COOKIE: "mw_checkout_binding",
        },
        "@/lib/macwall-affiliate": inert,
        "@/lib/stripe/checkout-email": {
          CHECKOUT_LEAD_EMAIL_COOKIE: "mw_lead_email",
          CHECKOUT_VISITOR_ID_COOKIE: "mw_visitor_id",
          normalizeCheckoutEmail: (value) => value?.trim() || null,
          normalizeCheckoutVisitorId: (value) => value?.trim() || null,
        },
        "@/lib/stripe/checkout-origin": {
          resolveCheckoutSiteOrigin: () => "https://macwall.app",
        },
        "@/lib/stripe/create-macwall-checkout-session": {
          checkoutUtmFromParams: () => ({}),
          createMacWallCheckoutSession: async (input) => {
            sessions.push(input)
            return {
              ok: true,
              url: "https://checkout.stripe.com/c/pay/cs_test_1",
              customerEmail: input.customerEmail ?? "stored@example.test",
            }
          },
        },
        "@/lib/analytics/crispstats": {
          CRISPSTATS_VISIT_COOKIE: "mw_cs_visit",
          normalizeCrispstatsVisitorId: (value) =>
            /^[0-9a-f]{32}$/.test(value ?? "") ? value : null,
          normalizeCrispstatsVid: (value) =>
            /^\d{4,64}$/.test(value ?? "") ? value : null,
        },
        "@/lib/analytics/crispstats-server": {
          lookUpCrispstatsVisitorId: async (_request, vid) => {
            lookups.push(vid)
            return lookup()
          },
        },
        "@/lib/sale.shared": inert,
      },
    }
  )
  return { ...handlers, sessions, lookups }
}

const post = (body, init = {}) =>
  new Request(URL_, { method: "POST", body, ...init })

test("a visitor id never brings its owner's email back to the browser", async () => {
  const f = route()
  const byPost = await f.POST(post(JSON.stringify({ visitor_id: "v1" })))
  const byLink = await f.GET(new Request(`${URL_}?visitor_id=v1`))
  for (const response of [byPost, byLink]) {
    assert.equal("mw_lead_email" in response.set, false)
    assert.equal(response.set.mw_visitor_id, "v1")
  }
  assert.equal(byPost.body.url, "https://checkout.stripe.com/c/pay/cs_test_1")
  assert.equal(byLink.status, 303)
})

test("an email the request brought is still remembered", async () => {
  const f = route()
  const byBody = await f.POST(
    post(JSON.stringify({ email: "me@example.test" }))
  )
  const byQuery = await f.POST(
    new Request(`${URL_}?email=me@example.test`, { method: "POST", body: "{}" })
  )
  const byLink = await f.GET(new Request(`${URL_}?email=me@example.test`))
  for (const response of [byBody, byQuery, byLink]) {
    assert.equal(response.set.mw_lead_email, "me@example.test")
  }
})

test("an oversized body with no declared length is dropped, not read whole", async () => {
  const f = route()
  let sent = 0
  const chunk = new TextEncoder().encode(" ".repeat(4096))
  const body = new ReadableStream({
    pull(controller) {
      sent += 1
      if (sent > 100) controller.close()
      else controller.enqueue(chunk)
    },
  })
  const url = `${URL_}?offer=permanent`
  const response = await f.POST(
    new Request(url, { method: "POST", body, duplex: "half" })
  )
  assert.equal(response.status, 200, "the link's own parameters still work")
  assert.equal(f.sessions[0].offerSlug, "permanent")
  assert.ok(sent < 10, `stopped after ${sent} chunks`)
})

test("the sale is credited to the page, then the download, then a lookup", async () => {
  const page = "a".repeat(32)
  const download = "b".repeat(32)
  const today = "c".repeat(32)
  const credited = async (body, options) => {
    const f = route(options)
    const response = await f.POST(post(JSON.stringify(body)))
    assert.equal(response.status, 200)
    return [f.sessions[0].crispstatsVisitorId, f.lookups]
  }
  const cookies = { mw_cs_visit: download }
  const lookup = async () => today
  assert.deepEqual(
    await credited({ crispstats_visitor_id: page }, { cookies, lookup }),
    [page, []]
  )
  assert.deepEqual(await credited({ crispstats_vid: "123456" }, { cookies, lookup }), [
    download,
    [],
  ])
  assert.deepEqual(await credited({ crispstats_vid: "123456" }, { lookup }), [
    today,
    ["123456"],
  ])
  // Not a number d.js makes: never passed on.
  assert.deepEqual(await credited({ crispstats_vid: "1&k=x" }, { lookup }), [
    today,
    [null],
  ])
  // Analytics down: the sale still goes through, without a visitor.
  assert.deepEqual(await credited({}, {}), [null, [null]])
})
