import assert from "node:assert/strict"
import { registerHooks } from "node:module"
import test from "node:test"
import { createClient } from "@supabase/supabase-js"
import "./alias-hooks.mjs"

const mocks = {
  "server-only": "",
  "@/lib/supabase/admin": "export const getSupabaseAdmin = () => null",
  "@/lib/stripe/server": "export const getStripe = () => null",
}
registerHooks({
  resolve: (specifier, context, nextResolve) =>
    specifier in mocks
      ? {
          url: `data:text/javascript,${encodeURIComponent(mocks[specifier])}`,
          shortCircuit: true,
        }
      : nextResolve(specifier, context),
})
const metrics = await import("../lib/analytics/admin-metrics.ts")
const sales = await import("../lib/admin/sales.ts")

const SINCE = "2026-12-01T00:00:00.000Z"
const at = (hour) => `2026-12-10T${String(hour).padStart(2, "0")}:00:00.000Z`
const row = (event_name, session_id, hour = 1, location) => ({
  event_name,
  session_id,
  created_at: at(hour),
  metadata: location ? { location } : {},
})
const OPENS_APP = "wallpaper_detail_set_on_mac"
const rows = [
  row("download_click", "a", 1, "hero"),
  row("download_click", "a", 2),
  row("download_redirect", "a", 2),
  row("download_click", "b", 1, "hero"),
  row("download_click", "c", 1, OPENS_APP),
  // A direct link: no click.
  row("download_redirect", "d", 1),
  row("download_redirect", null, 1),
]

test("opening the app is not a download, in any of the figures", () => {
  assert.deepEqual(metrics.buildDownloadFunnel(rows), {
    clicks: 3,
    redirects: 3,
    uniqueRedirectSessions: 2,
    completionRate: 50,
  })
  assert.deepEqual(metrics.buildClicksByLocation(rows, "download_click"), [
    { location: "hero", count: 2 },
    { location: "unknown", count: 1 },
  ])
  const funnel = sales.buildConversionFunnel(rows, [], [], 0)
  assert.equal(funnel.downloadClicks, 3)
  assert.equal(funnel.uniqueDownloadClickSessions, 2)
  assert.equal(metrics.buildDownloadFunnel([]).completionRate, 0)
})

test("installer requests are all counted, with or without a click", () => {
  // Three requests: after a click, from a direct link, and with no session.
  assert.equal(metrics.buildDownloadFunnel(rows).redirects, 3)
  assert.equal(
    sales.buildConversionFunnel(rows, [], [], 0).installerRedirects,
    3
  )
  // Every one stays in the daily chart when the database has no figures.
  const daily = metrics.withInstallerClicks(
    metrics.buildDailyCountsFallback(rows, SINCE),
    rows,
    SINCE
  )
  assert.deepEqual(
    Object.fromEntries(daily.map((entry) => [entry.event_name, entry.count])),
    { download_redirect: 3, download_click: 3 }
  )
})

test("the daily chart takes app opens out of clicks and changes nothing else", () => {
  const daily = [
    { day: "2026-12-10", event_name: "download_click", count: 4 },
    { day: "2026-12-10", event_name: "download_redirect", count: 3 },
    { day: "2026-12-09", event_name: "page_view", count: 50 },
  ]
  assert.deepEqual(metrics.withInstallerClicks(daily, rows, SINCE), [
    { day: "2026-12-09", event_name: "page_view", count: 50 },
    { day: "2026-12-10", event_name: "download_redirect", count: 3 },
    { day: "2026-12-10", event_name: "download_click", count: 3 },
  ])
})

test("the total leaves app opens out in the database query", async () => {
  const seen = []
  const fake = createClient("https://db.example.test", "fake-key", {
    global: {
      fetch: async (input) => {
        const url = new URL(typeof input === "string" ? input : input.url)
        seen.push(url.searchParams)
        return new Response(null, { headers: { "content-range": "*/7" } })
      },
    },
  })
  await metrics.fetchEventNameCounts(fake, SINCE)
  const filters = (name) =>
    seen
      .filter((params) => params.get("event_name") === `eq.${name}`)
      .map((params) => params.get("or"))
  assert.deepEqual(filters("download_click"), [
    `(metadata->>location.is.null,metadata->>location.neq.${OPENS_APP})`,
  ])
  assert.deepEqual(filters("download_redirect"), [null])
})

const people = Array.from({ length: 12 }, (_, i) => `fake-session-${i}`)
const paid = (id, hour = 5) => ({
  ...row("purchase_complete", id, hour),
  metadata: { session_id: "fake-checkout", value: 1 },
})
const share = (events, purchases) =>
  metrics.countPurchaseSessionsAfterClick(events, purchases)

test("a day with only a direct installer request keeps it, in chart and total", () => {
  const direct = {
    ...row("download_redirect", "direct"),
    created_at: "2026-12-12T08:00:00.000Z",
  }
  const opened = {
    ...row("download_click", "opened", 1, OPENS_APP),
    created_at: "2026-12-12T09:00:00.000Z",
  }
  const all = [...rows, direct, opened]
  const fromDatabase = [
    { day: "2026-12-12", event_name: "download_redirect", count: 1 },
    { day: "2026-12-12", event_name: "download_click", count: 1 },
  ]
  for (const daily of [
    fromDatabase,
    metrics.buildDailyCountsFallback(all, SINCE),
  ]) {
    assert.deepEqual(
      metrics
        .withInstallerClicks(daily, all, SINCE)
        .filter((entry) => entry.day === "2026-12-12"),
      [{ day: "2026-12-12", event_name: "download_redirect", count: 1 }]
    )
  }
  assert.equal(metrics.buildDownloadFunnel(all).redirects, 4)
  assert.equal(metrics.buildDownloadFunnel(all).clicks, 3)
})

test("purchase sessions: each counts once, however many events it sent", () => {
  const events = [
    row("download_click", people[0], 1),
    row("download_click", people[0], 2),
    row("download_redirect", people[0], 2),
    // An installer request with no click is not a click.
    row("download_redirect", people[1], 3),
    row("download_click", "fake-never-paid", 1),
  ]
  const purchases = [
    ...people.map((id) => paid(id)),
    paid(people[0], 6),
    paid(people[2], 6),
    paid(null),
    paid(""),
  ]
  const expected = { sessions: 12, afterClick: 1 }
  assert.deepEqual(share(events, purchases), expected)
  // The order the rows arrive in doesn't matter.
  assert.deepEqual(
    share([...events].reverse(), [...purchases].reverse()),
    expected
  )
})

test("purchase sessions: the click must be strictly before the first purchase", () => {
  const purchases = [...people.map((id) => paid(id)), paid(people[1], 9)]
  const afterClick = (...events) => share(events, purchases).afterClick
  assert.equal(afterClick(row("download_click", people[0], 4)), 1)
  // The same moment, however it is written, proves no order.
  assert.equal(afterClick(row("download_click", people[0], 5)), 0)
  assert.equal(
    afterClick({
      ...row("download_click", people[0]),
      created_at: "2026-12-10T05:00:00+00:00",
    }),
    0
  )
  assert.equal(afterClick(row("download_click", people[0], 6)), 0)
  // Between two purchases: after the first one, so not before paying.
  assert.equal(afterClick(row("download_click", people[1], 7)), 0)
  // A later click doesn't cancel an earlier one.
  assert.equal(
    afterClick(
      row("download_click", people[0], 8),
      row("download_click", people[0], 2)
    ),
    1
  )
  assert.equal(afterClick(row("download_click", people[0], 1, OPENS_APP)), 0)
  assert.equal(
    afterClick({ ...row("download_click", people[0]), created_at: undefined }),
    0
  )
})

test("purchase sessions: rows without a usable time are left out", () => {
  const purchases = people.map((id) => paid(id))
  const click = row("download_click", people[0], 1)
  for (const created_at of [undefined, null, "", "not a time"]) {
    assert.deepEqual(share([{ ...click, created_at }], purchases), {
      sessions: 12,
      afterClick: 0,
    })
    // A bad row doesn't hide a good one from the same session.
    assert.deepEqual(share([{ ...click, created_at }, click], purchases), {
      sessions: 12,
      afterClick: 1,
    })
    assert.deepEqual(
      share([click], [{ ...purchases[0], created_at }, ...purchases.slice(1)]),
      { sessions: 11, afterClick: 0 }
    )
  }
})

test("purchase sessions: two totals only, and none for a handful", () => {
  const purchases = people.map((id) => paid(id))
  const result = share([row("download_click", people[0], 1)], purchases)
  assert.deepEqual(Object.keys(result), ["sessions", "afterClick"])
  assert.doesNotMatch(JSON.stringify(result), /fake-/)
  assert.equal(share([], purchases.slice(0, 9)), null)
  assert.deepEqual(share([], purchases.slice(0, 10)), {
    sessions: 10,
    afterClick: 0,
  })
})
