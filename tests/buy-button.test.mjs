import assert from "node:assert/strict"
import test from "node:test"
import { inert, loadClientModule, mount, settle } from "./client-harness.mjs"

const HREF = "/api/checkout/create-session?offer=permanent"

/** The real button on the real checkout client; only the network is fake. */
function buyButton({ href = HREF, eventName = "pricing_click" } = {}) {
  const posts = []
  const events = []
  const went = []
  const window = {
    location: { search: "", assign: (url) => went.push(url) },
    addEventListener() {},
    removeEventListener() {},
  }
  const document = {
    cookie: "",
    createElement: () => ({}),
    head: { appendChild() {} },
  }
  const session = loadClientModule("lib/checkout/checkout-session-client.ts")
  const checkout = loadClientModule("lib/checkout/prefetch-checkout.ts", {
    modules: {
      "@/lib/analytics/crispstats": {
        getCrispstatsVisitorId: async () => "",
        readCrispstatsVid: () => null,
      },
      "@/lib/macwall-affiliate": {
        AFFONSO_REFERRAL_COOKIE: "affonso_referral",
      },
      "@/lib/checkout/checkout-session-client": session,
      "@/lib/checkout/turnstile-client": { solveTurnstile: async () => null },
    },
    globals: {
      window,
      document,
      navigator: { sendBeacon: () => true },
      fetch: async (url, init) => {
        posts.push({ url, body: JSON.parse(init.body) })
        return Response.json({
          url: `https://checkout.stripe.com/c/pay/cs_test_${posts.length}`,
        })
      },
    },
  })
  const { TrackedLink } = loadClientModule(
    "components/analytics/tracked-link.tsx",
    {
      modules: {
        "next/link": { __esModule: true, default: "next-link" },
        "@/lib/analytics/client": {
          trackSiteEventClient: (name) => events.push(name),
          trackSiteOutcome: (name) => events.push(name),
          withAnalyticsSessionHref: (value) => value,
        },
        "@/components/pricing/pricing-context.client": inert,
        "@/lib/analytics/checkout-value": inert,
        "@/lib/analytics/marketing-attribution": {
          withMarketingAttribution: (value) => value,
        },
        "@/lib/install-guide-event": inert,
        "@/lib/analytics/meta-client": inert,
        "@/lib/analytics/retargeting": inert,
        "@/lib/analytics/openai-client": inert,
        "@/lib/analytics/tiktok-client": inert,
        "@/lib/checkout/prefetch-checkout": checkout,
        "@/lib/checkout/checkout-session-client": session,
      },
      globals: { window, document },
    }
  )
  const { props } = mount(TrackedLink, {
    href,
    eventName,
    children: "Buy",
  }).tree
  const attributes = new Map()
  const anchor = {
    href,
    setAttribute: (name, value) => attributes.set(name, value),
    getAttribute: (name) => attributes.get(name) ?? null,
    removeAttribute: (name) => attributes.delete(name),
  }
  /** Fires one handler the way the browser does and returns the event. */
  const fire = (handler, init = {}) => {
    const event = {
      button: 0,
      detail: 1,
      ctrlKey: false,
      metaKey: false,
      shiftKey: false,
      altKey: false,
      defaultPrevented: false,
      preventDefault() {
        this.defaultPrevented = true
      },
      currentTarget: anchor,
      ...init,
    }
    props[handler]?.(event)
    return event
  }
  const count = (name) => events.filter((event) => event === name).length
  return { props, fire, posts, events, went, count, attributes }
}

test("a click makes one session and lands on Stripe", async () => {
  const f = buyButton()
  f.fire("onMouseDown")
  assert.equal(f.fire("onClick").defaultPrevented, true)
  assert.equal(f.attributes.get("aria-busy"), "true")
  await settle()
  assert.equal(f.posts.length, 1)
  assert.equal(f.posts[0].body.offer, "permanent")
  assert.deepEqual(f.went, ["https://checkout.stripe.com/c/pay/cs_test_1"])
  assert.equal(f.count("checkout_started"), 1)
  assert.equal(f.count("checkout_opened"), 1)
  assert.equal(f.count("checkout_failed"), 0)
  // Without JavaScript the same link opens Checkout from the server.
  assert.equal(f.props.href, HREF)
})

test("Enter, Cmd-click, control-click and the middle button still buy, once each", async () => {
  for (const press of [
    (f) => f.fire("onClick", { detail: 0 }),
    (f) => {
      f.fire("onMouseDown", { metaKey: true })
      return f.fire("onClick", { metaKey: true })
    },
    (f) => {
      f.fire("onMouseDown", { ctrlKey: true })
      return f.fire("onClick", { ctrlKey: true })
    },
    (f) => {
      f.fire("onMouseDown", { button: 1 })
      return f.fire("onAuxClick", { button: 1 })
    },
  ]) {
    const f = buyButton()
    assert.equal(press(f).defaultPrevented, true)
    await settle()
    assert.equal(f.posts.length, 1)
    assert.equal(f.went.length, 1)
    assert.equal(f.count("checkout_started"), 1)
  }
})

test("opening the context menu buys nothing", async () => {
  const f = buyButton()
  f.fire("onMouseDown", { button: 2 })
  f.fire("onAuxClick", { button: 2 })
  f.fire("onMouseDown", { ctrlKey: true })
  await settle()
  assert.equal(f.posts.length, 0)
  assert.equal(f.went.length, 0)
  assert.deepEqual(f.events, [])
  assert.equal(f.attributes.has("aria-busy"), false)
})

test("a double-click counts and charges as one, warm session or not", async () => {
  for (const warm of [false, true]) {
    const f = buyButton()
    f.fire("onMouseDown")
    if (warm) await settle()
    f.fire("onClick")
    if (warm) await settle()
    f.fire("onMouseDown", { detail: 2 })
    assert.equal(f.fire("onClick", { detail: 2 }).defaultPrevented, true)
    await settle()
    assert.equal(f.posts.length, 1)
    assert.equal(f.went.length, 1)
    assert.equal(f.count("pricing_click"), 1)
    assert.equal(f.count("checkout_started"), 1)
  }
})

test("a first press inside someone else's double-click still buys", async () => {
  const f = buyButton()
  f.fire("onMouseDown", { detail: 2 })
  f.fire("onClick", { detail: 2 })
  await settle()
  assert.equal(f.posts.length, 1)
  assert.equal(f.went.length, 1)
})
