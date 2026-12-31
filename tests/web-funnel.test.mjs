import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"

import { loadClientModule } from "./client-harness.mjs"

const { sessionIsSampled } = await import("../lib/analytics/sampling.ts")
const { buildWebFunnel } = await import("../lib/analytics/admin-metrics.ts")

function visitContextModule({ platform = "mac", referrer = "", attribution = {} } = {}) {
  return loadClientModule("lib/analytics/visit-context.ts", {
    modules: {
      "@/lib/analytics/marketing-attribution": {
        readMarketingAttribution: () => attribution,
      },
    },
    globals: {
      document: {
        referrer,
        documentElement: { getAttribute: () => platform },
      },
      window: { location: { hostname: "macwall.app" } },
    },
  })
}

test("a visit's source is a channel, never an address", () => {
  const { visitSource } = visitContextModule()
  const from = (referrer, attribution = {}) =>
    visitSource(attribution, referrer, "macwall.app")
  assert.equal(from(""), "direct")
  assert.equal(from("https://www.google.co.in/search?q=secret"), "google")
  assert.equal(from("https://l.instagram.com/?u=x"), "instagram")
  assert.equal(from("https://t.co/abc"), "x")
  assert.equal(from("https://notgoogle.com.evil.io/"), "other_site")
  assert.equal(from("https://macwall.app/pricing"), "internal")
  assert.equal(from("https://www.google.com/", { utm_source: "Phone" }), "phone")
  assert.equal(from("https://a.b/", { utm_source: "me@x.co <b>" }), "me_x.co__b_")
  assert.equal(from("", { ttclid: "1" }), "tiktok")
  assert.equal(from("not a url"), "direct")
})

test("only three kinds of device are told apart", () => {
  for (const [platform, device] of [
    ["mac", "mac"],
    ["mobile", "mobile"],
    ["desktop-other", "desktop_other"],
    [null, "unknown"],
  ])
    assert.deepEqual(visitContextModule({ platform }).visitContext(), {
      device,
      visit_source: "direct",
    })
})

test("the funnel follows sampled sessions and counts each once", () => {
  const ids = Array.from({ length: 4000 }, (_, i) => `session-${i}`)
  const sampled = ids.filter(sessionIsSampled)
  const other = ids.find((id) => !sessionIsSampled(id))
  const view = (session_id, device, visit_source, country) => ({
    event_name: "page_view",
    session_id,
    metadata: { device, visit_source, country },
  })
  const event = (event_name, session_id) => ({ event_name, session_id, metadata: {} })
  const [a, b, c, old] = sampled
  const funnel = buildWebFunnel([
    view(a, "mac", "google", "IN"),
    view(a, "mac", "internal", "IN"),
    event("download_click", a),
    event("download_click", a),
    event("checkout_started", a),
    view(b, "mac", "google", "US"),
    view(c, "mobile", "instagram", "IN"),
    event("download_click", c),
    // Before `device` was recorded, and a session whose views aren't kept.
    view(old, undefined, undefined, "US"),
    event("download_click", old),
    event("download_click", other),
  ])
  assert.deepEqual(funnel.source, [
    { key: "google", visits: 20, downloads: 10, checkouts: 10 },
  ])
  assert.deepEqual(funnel.device, [
    { key: "mac", visits: 20, downloads: 10, checkouts: 10 },
    { key: "mobile", visits: 10, downloads: 10, checkouts: 0 },
  ])
  assert.deepEqual(funnel.country.map((row) => row.key).sort(), ["IN", "US"])
})
