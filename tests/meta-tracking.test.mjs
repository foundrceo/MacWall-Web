import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import fs from "node:fs"
import test from "node:test"
import vm from "node:vm"
import { inert, loadClientModule, mount } from "./client-harness.mjs"
import { loadFunctions } from "./source-harness.mjs"

// Nothing here may reach an ad network: every sender below gets its own fetch.
globalThis.fetch = async (url) => {
  throw new Error(`a test tried to reach ${url}`)
}

const EDGE = "supabase/functions/stripe-license-email/index.ts"

const privacy = loadClientModule("lib/analytics/ad-pixel-privacy.ts")
const shared = loadClientModule("lib/analytics/meta-shared.ts", {
  modules: {
    "@/lib/license/offers.shared": {
      LICENSE_OFFERS: { permanent: { usdCents: 1299 } },
    },
    "@/lib/macwall-site": { macwall: { name: "MacWall" } },
  },
})

/** meta-client on one tab that moves between pages. */
function tab({ state = "allowed", store = new Map() } = {}) {
  const sent = []
  const cookies = new Map()
  const page = { state, sent, store, cookies }
  const window = {
    fbq: (...args) => sent.push(args),
    location: {},
    setTimeout,
    sessionStorage: {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => store.set(key, value),
    },
  }
  page.window = window
  page.visit = (href) => {
    const { pathname, search, protocol } = new URL(href)
    Object.assign(window.location, { href, pathname, search, protocol })
  }
  page.visit("https://macwall.app/")
  page.client = loadClientModule("lib/analytics/meta-client.ts", {
    modules: {
      "@/lib/analytics/ad-pixel-privacy": privacy,
      "@/lib/consent/consent-client": { adPixelState: () => page.state },
      "@/lib/analytics/meta-shared": shared,
    },
    globals: {
      window,
      document: {
        get cookie() {
          return [...cookies].map(([k, v]) => `${k}=${v}`).join("; ")
        },
        set cookie(line) {
          const [name, value] = line.split(";")[0].split("=")
          cookies.set(name, value)
        },
      },
    },
  })
  return page
}

test("the base code keeps automatic events on and sends one PageView with an id", () => {
  const { MetaPixel } = loadClientModule("components/analytics/meta-pixel.tsx", {
    modules: {
      "next/script": { default: "script", __esModule: true },
      "@/lib/analytics/meta-config": inert,
    },
  })
  const code = MetaPixel({ pixelId: "12345" }).props.dangerouslySetInnerHTML.__html
  const added = []
  const page = {
    location: { href: "https://macwall.app/" },
    crypto: { randomUUID: () => "id-1" },
    document: {
      createElement: () => ({}),
      getElementsByTagName: () => [
        { parentNode: { insertBefore: (el) => added.push(el.src) } },
      ],
    },
  }
  page.window = page.self = page
  vm.runInNewContext(code, page)
  assert.deepEqual(added, ["https://connect.facebook.net/en_US/fbevents.js"])
  const calls = JSON.parse(JSON.stringify(Array.from(page.fbq.queue, (args) => Array.from(args))))
  assert.deepEqual(calls, [
    ["init", "12345"],
    ["track", "PageView", {}, { eventID: "id-1" }],
  ])
  assert.equal(page.fbq.disablePushState, true)
  assert.doesNotMatch(code, /autoConfig/)
})

test("coming back to the landing page is a new PageView", () => {
  const page = tab()
  page.window.__mwMetaPageViewHref = "https://macwall.app/"
  const go = (path) => {
    page.visit(`https://macwall.app${path}`)
    page.client.trackMetaPageView()
    return page.sent.length
  }
  assert.equal(go("/pricing"), 1)
  assert.equal(go("/"), 2)
  assert.equal(new Set(page.sent.map((args) => args[3].eventID)).size, 2)
})

test("a pixel that has just loaded on this page is not counted twice", () => {
  const page = tab()
  page.visit("https://macwall.app/pricing")
  page.window.__mwMetaPageViewHref = "https://macwall.app/pricing"
  page.client.trackMetaPageView()
  assert.equal(page.sent.length, 0)
})

test("no PageView from a private address or without consent", () => {
  const page = tab()
  page.visit("https://macwall.app/activate?key=SYNTHETIC")
  page.client.trackMetaPageView()
  page.visit("https://macwall.app/pricing")
  page.state = "blocked"
  page.client.trackMetaPageView()
  assert.equal(page.sent.length, 0)
})

test("a newer ad click replaces the stored one, the same click keeps its time", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: 1_000 })
  const page = tab()
  const land = (query) => {
    page.visit(`https://macwall.app/${query}`)
    page.client.captureMetaClickIdFromUrl()
    return page.store.get("macwall_fbc")
  }
  assert.equal(land("?fbclid=AbC"), "fb.1.1000.AbC")
  t.mock.timers.setTime(2_000)
  assert.equal(land("?fbclid=AbC"), "fb.1.1000.AbC")
  assert.equal(land(""), "fb.1.1000.AbC")
  assert.equal(land("?fbclid=xYz"), "fb.1.2000.xYz")
  assert.equal(page.cookies.get("mw_fbc"), "fb.1.2000.xYz")
})

test("a click id writes no cookie before consent", () => {
  const page = tab({ state: "ask" })
  page.visit("https://macwall.app/?fbclid=AbC")
  page.client.captureMetaClickIdFromUrl()
  assert.equal(page.cookies.size, 0)
})

test("server events never carry a license key, email or token", () => {
  const clean = privacy.publicAdEventUrl
  for (const [from, to] of [
    ["/activate?key=SYNTHETIC", "/activate"],
    ["/activate?key=SYNTHETIC&session_id=cs_test_1", "/activate"],
    ["/thank-you?license=SYNTHETIC", "/thank-you"],
    ["/?email=a%40b.test&fbclid=x", "/"],
    ["/pricing?utm_source=meta&fbclid=x", "/pricing?utm_source=meta&fbclid=x"],
    ["/activate?session_id=cs_test_1", "/activate?session_id=cs_test_1"],
  ])
    assert.equal(clean(`https://macwall.app${from}`), `https://macwall.app${to}`)
  for (const bad of [null, "", "not a url", "macwall://activate?key=SYNTHETIC"])
    assert.equal(clean(bad), "https://macwall.app/")
})

/** The webhook's Purchase sender with Meta's answer faked. */
function purchase({ now = 1_761_200_000_000, env = {} } = {}) {
  const posts = []
  const values = { META_CAPI_ACCESS_TOKEN: "synthetic", META_PIXEL_ID: "12345", ...env }
  const source = fs.readFileSync(EDGE, "utf8")
  const { sendMetaPurchase } = loadFunctions(EDGE, ["sendMetaPurchase"], {
    Deno: { env: { get: (name) => values[name] } },
    Date: { now: () => now },
    AbortSignal,
    console: { warn() {}, error() {} },
    META_PIXEL_ID_FALLBACK: "",
    META_GRAPH_VERSION: source.match(/META_GRAPH_VERSION = "(v[\d.]+)"/)[1],
    META_MAX_EVENT_AGE_MS: 7 * 24 * 60 * 60 * 1000,
    sha256Hex: async (value) => createHash("sha256").update(value).digest("hex"),
    fetch: async (url, options) => {
      posts.push({ url, body: JSON.parse(options.body) })
      return Response.json({ events_received: 1 })
    },
  })
  return { posts, send: (args) => sendMetaPurchase({
    email: " Buyer@Example.test ",
    checkoutSessionId: "cs_test_1",
    amount: 12.99,
    currency: "usd",
    occurredAtMs: 1_761_200_000_000,
    metadata: {},
    ...args,
  }) }
}

test("a retried webhook reports when the sale happened, with the browser's event id", async () => {
  const hour = 60 * 60 * 1000
  const f = purchase({ now: 1_761_200_000_000 + 5 * hour })
  await f.send()
  const [event] = f.posts[0].body.data
  assert.equal(event.event_time, 1_761_200_000)
  assert.equal(event.event_id, shared.metaPurchaseEventId("cs_test_1"))
  assert.equal(event.event_name, "Purchase")
  assert.equal(event.action_source, "website")
  assert.equal(event.custom_data.value, 12.99)
  assert.equal(event.custom_data.currency, "USD")
  assert.deepEqual(Object.keys(event.user_data), ["em"])
  assert.doesNotMatch(JSON.stringify(f.posts[0].body), /buyer@example/i)
})

test("Meta refuses sales older than 7 days, so they are not sent", async () => {
  const day = 24 * 60 * 60 * 1000
  const old = purchase({ now: 1_761_200_000_000 + 8 * day })
  await old.send()
  assert.equal(old.posts.length, 0)
  const recent = purchase({ now: 1_761_200_000_000 + 6 * day })
  await recent.send()
  assert.equal(recent.posts.length, 1)
})

test("the webhook hands Meta the time on the Stripe event", () => {
  const source = fs.readFileSync(EDGE, "utf8")
  const call = source.match(/\n {6}sendMetaPurchase\(\{[\s\S]*?\}\)/)[0]
  assert.match(call, /occurredAtMs: args\.event\.created \* 1000/)
})

test("both server senders use one Graph version, and not one Meta is removing", () => {
  const version = (path) =>
    fs.readFileSync(path, "utf8").match(/META_GRAPH_VERSION = "v(\d+)\.0"/)[1]
  assert.equal(version(EDGE), version("lib/analytics/meta-server.ts"))
  assert.ok(Number(version(EDGE)) > 21)
})

test("the browser Purchase does not wait for Google's tag", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] })
  const sent = []
  const window = {
    location: { search: "?session_id=cs_test_1", pathname: "/activate" },
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
  }
  const { PurchaseConversionTracker } = loadClientModule(
    "components/analytics/purchase-conversion-tracker.tsx",
    {
      modules: {
        "@/lib/analytics/client": inert,
        "@/lib/analytics/meta-client": {
          trackMetaPurchase: (args) => sent.push(args),
        },
        "@/lib/analytics/meta-shared": shared,
        "@/lib/analytics/openai-client": inert,
        "@/lib/analytics/purchase-dedupe": { claimPurchaseTracking: () => true },
        "@/lib/analytics/retargeting": inert,
        "@/lib/analytics/tiktok-client": inert,
        "@/lib/consent/consent-client": { adPixelState: () => "allowed" },
        "@/lib/license/offers.shared": {
          LICENSE_OFFERS: { permanent: { usdCents: 1299 } },
        },
        "@/lib/macwall-site": { macwall: { name: "MacWall" } },
      },
      globals: { window, process: { env: {} } },
    }
  )
  const view = mount(PurchaseConversionTracker, {
    amount: 11,
    currency: "eur",
    verified: true,
  })
  view.unmount()
  t.mock.timers.tick(5_000)
  assert.deepEqual(sent, [
    { value: 11, currency: "EUR", eventId: "cs_test_1_Purchase" },
  ])
})
