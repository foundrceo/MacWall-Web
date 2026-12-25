import assert from "node:assert/strict"
import test from "node:test"
import { loadClientModule, mount } from "./client-harness.mjs"

const STARTED = "macwall_checkout_started_at"

/** One page of a visit. `store` is the tab's session storage, kept between pages. */
function visitPage(store, { path = "/pricing", pixels = "allowed" } = {}) {
  const sent = { site: [], meta: 0, tiktok: 0, google: [] }
  const listeners = {}
  const on = (name, run) => (listeners[name] = run)
  const off = (name) => delete listeners[name]
  const window = {
    location: { pathname: path },
    sessionStorage: {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => store.set(key, value),
      removeItem: (key) => store.delete(key),
    },
    gtag: (...args) => sent.google.push(args),
    addEventListener: on,
    removeEventListener: off,
    setTimeout: (...args) => setTimeout(...args),
    clearTimeout: (id) => clearTimeout(id),
  }
  const document = {
    visibilityState: "visible",
    addEventListener: on,
    removeEventListener: off,
  }
  const retargeting = loadClientModule("lib/analytics/retargeting.ts", {
    modules: {
      "@/lib/analytics/client": {
        trackSiteEventClient: (name) => sent.site.push(name),
      },
      "@/lib/analytics/meta-client": {
        trackMetaAddToCart: () => (sent.meta += 1),
      },
      "@/lib/analytics/meta-shared": { macwallProValue: () => 12.99 },
      "@/lib/analytics/tiktok-client": {
        trackTikTokAddToCart: () => (sent.tiktok += 1),
      },
      "@/lib/consent/consent-client": { adPixelState: () => pixels },
    },
    globals: { window, document },
  })
  const { CheckoutRetargetingTracker } = loadClientModule(
    "components/analytics/checkout-retargeting-tracker.tsx",
    {
      modules: { "@/lib/analytics/retargeting": retargeting },
      globals: { window, document },
    }
  )
  const view = mount(CheckoutRetargetingTracker)
  return {
    ...retargeting,
    sent,
    document,
    /** What a browser fires when the page goes away. */
    leave() {
      document.visibilityState = "hidden"
      listeners.visibilitychange?.()
      listeners.pagehide?.()
    },
    /** Back to this tab from another one. */
    show() {
      document.visibilityState = "visible"
      listeners.visibilitychange?.()
    },
    /** Back button, page restored as it was. */
    restore() {
      document.visibilityState = "visible"
      listeners.pageshow?.({ persisted: true })
    },
    unmount: () => view.unmount(),
  }
}

const clock = (t) =>
  t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: 1_000_000 })

test("leaving for Stripe is not an abandoned checkout", (t) => {
  clock(t)
  const page = visitPage(new Map())
  t.mock.timers.tick(5_000)
  page.markCheckoutStartedInSession()
  page.leave()
  assert.deepEqual(page.sent, { site: [], meta: 0, tiktok: 0, google: [] })
})

test("back on the site for 30 seconds is one, counted once at the real price", (t) => {
  clock(t)
  const store = new Map()
  const page = visitPage(store)
  page.markCheckoutStartedInSession()
  page.leave()
  t.mock.timers.tick(120_000)
  page.restore()
  t.mock.timers.tick(29_000)
  assert.deepEqual(page.sent.site, [])
  t.mock.timers.tick(1_000)
  assert.deepEqual(page.sent.site, ["checkout_abandoned"])
  assert.equal(page.sent.meta, 1)
  assert.equal(page.sent.tiktok, 1)
  assert.equal(page.sent.google[0][2].value, 12.99)
  page.unmount()

  const next = visitPage(store, { path: "/" })
  t.mock.timers.tick(60_000)
  assert.deepEqual(next.sent.site, [])
})

test("a page loaded fresh after Stripe counts too", (t) => {
  clock(t)
  const page = visitPage(new Map([[STARTED, String(Date.now() - 60_000)]]))
  t.mock.timers.tick(30_000)
  assert.deepEqual(page.sent.site, ["checkout_abandoned"])
})

test("a visitor in another tab at the 30-second mark counts once back", (t) => {
  clock(t)
  const page = visitPage(new Map([[STARTED, String(Date.now() - 60_000)]]))
  t.mock.timers.tick(10_000)
  page.leave()
  t.mock.timers.tick(25_000)
  assert.deepEqual(page.sent.site, [])
  page.show()
  t.mock.timers.tick(29_000)
  assert.deepEqual(page.sent.site, [])
  t.mock.timers.tick(1_000)
  assert.deepEqual(page.sent.site, ["checkout_abandoned"])
  page.leave()
  page.show()
  t.mock.timers.tick(60_000)
  assert.deepEqual(page.sent.site, ["checkout_abandoned"])
})

test("a buyer waiting on /activate and a finished purchase never count", (t) => {
  clock(t)
  const store = new Map([[STARTED, String(Date.now() - 60_000)]])
  const activate = visitPage(store, { path: "/activate" })
  t.mock.timers.tick(30_000)
  assert.deepEqual(activate.sent.site, [])
  activate.markPurchaseCompleteInSession()
  activate.unmount()
  const home = visitPage(store, { path: "/" })
  t.mock.timers.tick(30_000)
  assert.deepEqual(home.sent.site, [])
})

test("Google hears nothing once ad cookies are off", (t) => {
  clock(t)
  const page = visitPage(new Map([[STARTED, "1"]]), { pixels: "blocked" })
  t.mock.timers.tick(30_000)
  assert.deepEqual(page.sent.site, ["checkout_abandoned"])
  assert.deepEqual(page.sent.google, [])
})
