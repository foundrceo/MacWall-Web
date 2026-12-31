import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"

import { elements, loadClientModule, mount } from "./client-harness.mjs"

const crispstats = await import("../lib/analytics/crispstats.ts")

/** The tag as one visitor gets it. */
function tag({ consent, server = false, stored = {} }) {
  const React = {
    useEffect() {},
    useSyncExternalStore: (_subscribe, onClient, onServer) =>
      server ? onServer() : onClient(),
  }
  const localStorage = {
    getItem: (key) => stored[key] ?? null,
    removeItem: (key) => delete stored[key],
  }
  globalThis.window = { localStorage }
  try {
    const { CrispStatsAnalytics } = loadClientModule(
      "components/analytics/crispstats-analytics.tsx",
      {
        modules: {
          react: React,
          "next/navigation": { usePathname: () => "/" },
          "next/script": { __esModule: true, default: "script" },
          "@/lib/analytics/crispstats": crispstats,
          "@/lib/consent/consent-client": { adPixelState: () => consent },
        },
      }
    )
    const scripts = elements(mount(CrispStatsAnalytics).tree).filter(
      (node) => node.type === "script"
    )
    return { scripts, stored }
  } finally {
    delete globalThis.window
  }
}

test("everyone is counted once; only consent keeps an id on the device", () => {
  const allowed = tag({ consent: "allowed" })
  assert.equal(allowed.scripts.length, 1)
  assert.equal(allowed.scripts[0].props["data-persist"], "")

  for (const consent of ["ask", "blocked"]) {
    const { scripts, stored } = tag({
      consent,
      stored: { crispstats_vid: "123456" },
    })
    assert.equal(scripts.length, 1)
    assert.equal("data-persist" in scripts[0].props, false)
    // One left from an earlier yes goes too.
    assert.deepEqual(stored, {})
  }
  // The server can't know, so it never decides.
  assert.equal(tag({ consent: "allowed", server: true }).scripts.length, 0)
})

test("the tag keeps no query parameters and has no debug switch left on", () => {
  const { props } = tag({ consent: "allowed" }).scripts[0]
  for (const name of ["data-debug", "data-allow-localhost", "data-keep-params", "data-hash", "data-attribute-checkouts", "id"])
    assert.equal(name in props, false, name)
  assert.equal(props["data-domains"], "macwall.app")
  assert.match(props["data-site"], /^cs_pk_/)
})

test("the proxy passes on no cookie, no credentials and no address query", async (t) => {
  let sent
  t.mock.method(globalThis, "fetch", async (url, init) => {
    sent = { url, headers: new Headers(init.headers) }
    return new Response("{}", {
      headers: { "content-type": "application/json", "set-cookie": "a=b" },
    })
  })
  const { GET } = await import("../app/ne57in/[...path]/route.ts")
  const response = await GET(
    new Request("https://macwall.app/ne57in/id?k=cs_pk_test", {
      headers: {
        cookie: "mw_lead_email=me@example.test",
        authorization: "Bearer secret",
        referer: "https://macwall.app/unsubscribe/trial?t=token&email=me@example.test#x",
        "user-agent": "Safari",
        "cf-connecting-ip": "203.0.113.7",
      },
    }),
    { params: Promise.resolve({ path: ["id"] }) }
  )
  assert.equal(sent.url, "https://in.crispstats.com/p/id?k=cs_pk_test")
  assert.equal(sent.headers.get("referer"), "https://macwall.app/unsubscribe/trial")
  assert.equal(sent.headers.get("cookie"), null)
  assert.equal(sent.headers.get("authorization"), null)
  assert.doesNotMatch(JSON.stringify([...sent.headers]), /example\.test|token|secret/)
  assert.equal(response.headers.get("set-cookie"), null)
})

test("the browser's own fallback asks for the same visitor as the script", async (t) => {
  const id = "6e45bf97e3ca2824c05171e43ea352ce"
  const ask = async ({ vid, script, answer = () => Response.json({ id }) }) => {
    const urls = []
    t.mock.method(globalThis, "fetch", async (url) => {
      urls.push(String(url))
      return answer()
    })
    globalThis.window = {
      setTimeout,
      crispstats: script,
      localStorage: { getItem: () => vid ?? null },
    }
    // A fresh copy each time: the module remembers its answer.
    const tracker = loadClientModule("lib/analytics/crispstats.ts", {
      modules: {
        "@/lib/analytics/privacy": { redactAnalyticsProperties: (props) => props },
      },
    })
    try {
      return { id: await tracker.getCrispstatsVisitorId(), urls }
    } finally {
      delete globalThis.window
    }
  }
  const silent = Object.assign(() => {}, { v: "0.1.0", id: async () => undefined })

  const persistent = await ask({ vid: "123456", script: silent })
  assert.equal(persistent.id, id)
  assert.match(persistent.urls[0], /&vid=123456$/)
  const anonymous = await ask({ script: silent })
  assert.doesNotMatch(anonymous.urls[0], /vid/)

  // Script blocked: nobody is asked, and checkout gets no id.
  assert.deepEqual(await ask({ script: undefined }), { id: null, urls: [] })
  // Collector down.
  const down = await ask({
    script: silent,
    answer: () => {
      throw new Error("offline")
    },
  })
  assert.equal(down.id, null)
})
