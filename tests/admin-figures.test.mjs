import test from "node:test"
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { registerHooks } from "node:module"
import { createClient } from "@supabase/supabase-js"
import { loadFunctions } from "./source-harness.mjs"
import "./alias-hooks.mjs"

const mocks = {
  "server-only": "",
  "@/lib/supabase/admin":
    "export const getSupabaseAdmin = () => globalThis.fakeSupabase",
  "@/lib/stripe/server": "export const getStripe = () => globalThis.fakeStripe",
}
registerHooks({
  resolve(specifier, context, nextResolve) {
    return specifier in mocks
      ? {
          url: `data:text/javascript,${encodeURIComponent(mocks[specifier])}`,
          shortCircuit: true,
        }
      : nextResolve(specifier, context)
  },
})

const sampling = await import("../lib/analytics/sampling.ts")
const metrics = await import("../lib/analytics/admin-metrics.ts")
const sales = await import("../lib/admin/sales.ts")

/** The real client over in-memory tables, with PostgREST's 1,000 row cap. */
function fakeDatabase(tables, { failing = [] } = {}) {
  const requests = []
  const fetch = async (input) => {
    const url = new URL(typeof input === "string" ? input : input.url)
    const table = url.pathname.split("/").pop()
    requests.push({ table, params: url.searchParams })
    if (failing.includes(table)) {
      return Response.json({ message: "statement timeout" }, { status: 400 })
    }

    let rows = [...tables[table]]
    let order = []
    for (const [key, value] of url.searchParams) {
      const eq = /^eq\.(.*)$/.exec(value)
      const gte = /^gte\.(.*)$/.exec(value)
      const list = /^in\.\((.*)\)$/.exec(value)
      if (key === "order") {
        order = value.split(",").map((part) => part.split(".")[0])
      } else if (key === "or" && value.startsWith("(metadata->>source.is.null,")) {
        const skipped = /not\.in\.\((.+)\)\)$/.exec(value)[1].split(",")
        rows = rows.filter((row) => !skipped.includes(row.metadata?.source))
      } else if (
        key === "or" &&
        value.startsWith("(metadata->>location.is.null,")
      ) {
        const skipped = /location\.neq\.(\w+)\)$/.exec(value)[1]
        rows = rows.filter((row) => row.metadata?.location !== skipped)
      } else if (key === "or") {
        const after =
          /^\(created_at\.gt\."(.+)",and\(created_at\.eq\."\1",id\.gt\.(.+)\)\)$/.exec(
            value
          )
        assert.ok(after, value)
        rows = rows.filter(
          (row) =>
            row.created_at > after[1] ||
            (row.created_at === after[1] && row.id > after[2])
        )
      } else if (eq) rows = rows.filter((row) => String(row[key]) === eq[1])
      else if (gte) rows = rows.filter((row) => row[key] >= gte[1])
      else if (list) {
        const wanted = new Set(list[1].split(","))
        rows = rows.filter((row) => wanted.has(row[key]))
      } else if (value === "not.is.null") {
        rows = rows.filter((row) => row[key] != null)
      }
    }
    // Rows that tie on the asked order come back in a different order each time.
    rows = rows
      .map((row) => ({ row, tie: Math.random() }))
      .sort((a, b) => {
        for (const column of order) {
          if (a.row[column] < b.row[column]) return -1
          if (a.row[column] > b.row[column]) return 1
        }
        return a.tie - b.tie
      })
      .map(({ row }) => row)
    const total = rows.length
    const offset = Number(url.searchParams.get("offset") ?? 0)
    const limit = Number(url.searchParams.get("limit") ?? Infinity)
    rows = rows.slice(offset, offset + Math.min(1000, limit))
    return new Response(JSON.stringify(rows), {
      headers: { "content-range": `0-0/${total}` },
    })
  }
  const client = createClient("https://db.test", "key", { global: { fetch } })
  return { client, requests }
}

const stamp = (index) =>
  new Date(Date.UTC(2026, 11, 1) + index * 1000)
    .toISOString()
    .replace("Z", "123+00:00")

test("events are read whole and once each when timestamps tie", async () => {
  // 40 rows share every timestamp, so both page breaks fall inside a tie.
  const rows = Array.from({ length: 2500 }, (_, index) => ({
    id: randomUUID(),
    event_name: "cta_click",
    created_at: stamp(Math.floor(index / 40)),
  }))
  const { client, requests } = fakeDatabase({ site_analytics_events: rows })
  const read = await metrics.fetchEventsInRange(
    client,
    "2026-11-01T00:00:00.000Z",
    ["cta_click"]
  )
  assert.equal(read.length, 2500)
  assert.equal(new Set(read.map((row) => row.id)).size, 2500)
  assert.equal(requests.length, 3)
  assert.ok(requests.every(({ params }) => !params.has("offset")))
})

test("a sampled visit keeps every page, and one in ten visits is sampled", () => {
  const ids = Array.from({ length: 20_000 }, () => randomUUID())
  const share = ids.filter(sampling.sessionIsSampled).length / ids.length
  assert.ok(share > 0.085 && share < 0.115, String(share))

  const inSample = ids.find(sampling.sessionIsSampled)
  const outside = ids.find((id) => !sampling.sessionIsSampled(id))
  const sentBy = (sessionId) => {
    const sent = []
    const { sendSiteEvent } = loadFunctions(
      "lib/analytics/client.ts",
      ["sendSiteEvent"],
      {
        ...sampling,
        getAnalyticsSessionId: () => sessionId,
        visitContext: () => ({ device: "mac", visit_source: "direct" }),
        getVisitorCountry: () => null,
        isVisitorFromIndia: () => false,
        capturePostHogEvent() {},
        trackCrispstatsEvent() {},
        document: { referrer: "" },
        navigator: { sendBeacon: (_url, body) => sent.push(body) },
      }
    )
    for (let i = 0; i < 40; i++) sendSiteEvent("page_view", {}, `/${i}`)
    sendSiteEvent("cta_click", {}, "/")
    return sent.length
  }
  assert.equal(sentBy(inSample), 41)
  assert.equal(sentBy(outside), 1)
})

/** What the site stores for `visitors` people who each open `pages` pages. */
function storedViews(visitors, pages, day = "2026-12-20") {
  return Array.from({ length: visitors }, () => randomUUID())
    .filter(sampling.sessionIsSampled)
    .flatMap((session_id) =>
      Array.from({ length: pages }, (_, page) => ({
        event_name: "page_view",
        created_at: `${day}T10:00:0${page}.000001+00:00`,
        path: "/",
        metadata: { country: "IN" },
        session_id,
      }))
    )
}

test("page view figures count the views that were not stored", () => {
  const rows = storedViews(5000, 3)
  const views = rows.length * 10
  const visitors = views / 3

  assert.deepEqual(metrics.buildTopPageViews(rows), [
    { path: "/", count: views },
  ])
  assert.deepEqual(metrics.buildVisitorsByCountry(rows), [
    { country: "IN", count: views },
  ])
  const india = metrics.buildIndiaAudienceMetrics(rows)
  assert.equal(india.pageViews, views)
  assert.equal(india.uniqueSessions, visitors)
  assert.deepEqual(
    metrics.buildDailyCountsFallback(rows, "2026-12-01T00:00:00.000Z"),
    [{ day: "2026-12-20", event_name: "page_view", count: views }]
  )

  const engagement = metrics.buildSessionEngagement(rows)
  assert.equal(engagement.totalPageViews, views)
  assert.equal(engagement.totalSessions, visitors)
  assert.equal(engagement.avgPagesPerSession, 3)
  assert.equal(engagement.singlePageSessionRate, 0)

  const funnel = sales.buildConversionFunnel(rows, [], [], 0)
  assert.equal(funnel.pageViews, views)
  assert.equal(funnel.uniqueVisitors, visitors)
})

test("active visitors include those whose views were not stored", () => {
  const rows = storedViews(5000, 3)
  const visitors = (rows.length * 10) / 3
  const active = (minutesAgo) => {
    const created_at = new Date(Date.now() - minutesAgo * 60_000).toISOString()
    const live = metrics.buildLiveActivity(
      rows.map((row) => ({ ...row, created_at }))
    )
    return [
      live.activeUsers5m,
      live.activeUsers15m,
      live.activeUsers1h,
      live.activeUsers24h,
    ]
  }
  assert.deepEqual(active(1), [visitors, visitors, visitors, visitors])
  assert.deepEqual(active(10), [0, visitors, visitors, visitors])
  assert.deepEqual(active(30), [0, 0, visitors, visitors])
  assert.deepEqual(active(120), [0, 0, 0, visitors])
})

test("page views from before the sampling are not scaled", async () => {
  const view = (created_at) => ({
    event_name: "page_view",
    created_at,
    path: "/",
  })
  const old = view("2026-08-02T23:59:59.999999+00:00")
  const recent = view("2026-08-03T00:00:01.000001+00:00")
  assert.equal(metrics.buildTopPageViews([old])[0].count, 1)
  assert.equal(metrics.buildTopPageViews([recent])[0].count, 10)

  const { client } = fakeDatabase({
    site_analytics_events: [
      old,
      old,
      recent,
      { ...recent, event_name: "cta_click" },
    ],
  })
  const totals = async (since) =>
    Object.fromEntries(
      (await metrics.fetchEventNameCounts(client, since)).map((row) => [
        row.event_name,
        row.count,
      ])
    )
  assert.deepEqual(await totals("1970-01-01T00:00:00.000Z"), {
    page_view: 12,
    cta_click: 1,
  })
  assert.deepEqual(await totals("2026-08-03T00:00:00.000Z"), {
    page_view: 10,
    cta_click: 1,
  })

  const daily = await metrics.fetchDailyCounts(
    {
      rpc: async () => ({
        error: null,
        data: [
          { day: "2026-08-02", event_name: "page_view", count: 7 },
          { day: "2026-08-03", event_name: "page_view", count: 7 },
          { day: "2026-08-03", event_name: "cta_click", count: 7 },
        ],
      }),
    },
    "1970-01-01T00:00:00.000Z"
  )
  assert.deepEqual(
    daily.map((row) => row.count),
    [7, 70, 7]
  )
})

const licenseRow = (index, over = {}) => ({
  id: String(index).padStart(6, "0"),
  status: "active",
  activated_at: stamp(index),
  plan_slug: "pro",
  billing_model: "permanent",
  stripe_checkout_session_id: `cs_live_${index}`,
  stripe_payment_intent_id: `pi_${index}`,
  ...over,
})
const since = "2026-11-01T00:00:00.000Z"

test("device and sales lists go past 1,000 rows", async () => {
  const rows = Array.from({ length: 2300 }, (_, index) => licenseRow(index))
  globalThis.fakeSupabase = fakeDatabase({
    macwall_license_devices: rows,
    macwall_licenses: rows,
  }).client
  assert.equal((await sales.fetchAllDeviceActivations(since)).length, 2300)

  const noStripe = Promise.resolve({
    charges: [],
    promotions: [],
    balance: null,
    error: "down",
  })
  const { rows: sold, source } = await sales.fetchAllSales(noStripe)
  assert.equal(source, "licenses")
  assert.equal(sold.length, 2300)
})

function recoveryTables() {
  const statuses = ["pending", "skipped", "cancelled", "sent"]
  return {
    macwall_checkout_recovery_queue: Array.from(
      { length: 4400 },
      (_, index) => ({
        id: index,
        created_at: stamp(index),
        status: statuses[index % 4],
        // Only the last 30 belong to checkouts that were paid later.
        checkout_session_id:
          index >= 4370 ? `cs_live_${index - 4370 + 1500}` : `cs_open_${index}`,
      })
    ),
    macwall_payment_recovery_emails: Array.from(
      { length: 1700 },
      (_, index) => ({
        id: index,
        created_at: stamp(index),
      })
    ),
    macwall_licenses: Array.from({ length: 2300 }, (_, index) =>
      licenseRow(index)
    ),
  }
}

test("recovery figures count the whole queue and every recovered license", async () => {
  globalThis.fakeSupabase = fakeDatabase(recoveryTables()).client
  const stats = await sales.fetchCheckoutRecoveryStats(since, [])
  assert.equal(stats.totalQueued, 4400)
  assert.equal(stats.pending, 1100)
  assert.equal(stats.skipped, 1100)
  assert.equal(stats.cancelled, 1100)
  assert.equal(stats.emailsSent, 1100)
  assert.equal(stats.emailsLogged, 1700)
  assert.equal(stats.recoveredConversions, 30)
})

test("a failed recovery read never fails the dashboard", async (t) => {
  t.mock.method(console, "warn", () => {})
  globalThis.fakeSupabase = fakeDatabase(recoveryTables(), {
    failing: ["macwall_licenses"],
  }).client
  const noLicenses = await sales.fetchCheckoutRecoveryStats(since, [])
  assert.equal(noLicenses.totalQueued, 4400)
  assert.equal(noLicenses.recoveredConversions, 0)

  globalThis.fakeSupabase = fakeDatabase(recoveryTables(), {
    failing: ["macwall_checkout_recovery_queue"],
  }).client
  const noQueue = await sales.fetchCheckoutRecoveryStats(since, [])
  assert.equal(noQueue.totalQueued, 0)
  assert.deepEqual(noQueue.funnel, [])
})

test("Stripe sales go past 2,000, are kept, and a failure is not", async () => {
  const { fetchStripeLive } = await import("../lib/admin/stripe-live.ts")
  let walks = 0
  let down = true
  globalThis.fakeStripe = {
    checkout: {
      sessions: {
        async *list() {
          walks += 1
          if (down) throw new Error("Stripe is down")
          for (let index = 0; index < 2400; index++) {
            yield {
              id: `cs_${index}`,
              created: 1_790_000_000 - index,
              status: "complete",
              payment_status: "paid",
              currency: "usd",
              amount_total: 999,
              metadata: {},
            }
          }
        },
      },
    },
    promotionCodes: { async *list() {} },
    balance: { retrieve: async () => ({ available: [], pending: [] }) },
  }

  const failed = await fetchStripeLive()
  assert.equal(failed.error, "Stripe is down")
  assert.equal(failed.charges.length, 0)

  down = false
  const live = await fetchStripeLive()
  assert.equal(live.error, undefined)
  assert.equal(live.charges.length, 2400)
  // One walk serves the sales figures and the next load.
  assert.equal((await sales.fetchAllSales(fetchStripeLive())).rows.length, 2400)
  assert.equal(walks, 2)
})

test("seeing or closing the purchase banner is not a CTA click", async () => {
  const click = (source) => ({
    event_name: "cta_click",
    created_at: stamp(1),
    metadata: source ? { source } : null,
  })
  const { client } = fakeDatabase({
    site_analytics_events: [
      click("hero"),
      click(null),
      click("wallpaper_purchase_banner_shown"),
      click("wallpaper_purchase_banner_dismiss"),
    ],
  })
  const counts = await metrics.fetchEventNameCounts(client, stamp(0))
  assert.equal(counts.find((row) => row.event_name === "cta_click").count, 2)
})

test("opening the app is not counted as a download click", async () => {
  const click = (location) => ({
    event_name: "download_click",
    created_at: stamp(1),
    metadata: location ? { location } : null,
  })
  const { client } = fakeDatabase({
    site_analytics_events: [
      click("hero"),
      click(null),
      click("wallpaper_detail_set_on_mac"),
    ],
  })
  const counts = await metrics.fetchEventNameCounts(client, stamp(0))
  assert.equal(
    counts.find((row) => row.event_name === "download_click").count,
    2
  )
})
