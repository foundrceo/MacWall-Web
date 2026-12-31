import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import { loadFunctions } from "./source-harness.mjs"

const ID = "6e45bf97e3ca2824c05171e43ea352ce"
const OTHER = "0764a67f12aa7f566b709e7056e21f08"

const normalizeCrispstatsVisitorId = (value) => {
  const trimmed = value?.trim().toLowerCase() ?? ""
  return /^[0-9a-f]{32}$/.test(trimmed) ? trimmed : null
}

/* ------------------------- the server's own lookup ------------------------ */

function lookup(fetchImpl, env = {}) {
  const calls = []
  const { lookUpCrispstatsVisitorId } = loadFunctions(
    "lib/analytics/crispstats-server.ts",
    ["lookUpCrispstatsVisitorId"],
    {
      CRISPSTATS_COLLECTOR_ORIGIN: "https://in.crispstats.com",
      CRISPSTATS_SITE_KEY: "cs_pk_test",
      LOOKUP_TIMEOUT_MS: 50,
      normalizeCrispstatsVisitorId,
      clientIpFromRequest: (request) =>
        request.headers.get("cf-connecting-ip") || "unknown",
      process: { env },
      fetch: (url, init) => {
        calls.push({ url, init })
        return fetchImpl(url, init)
      },
    }
  )
  return { run: lookUpCrispstatsVisitorId, calls }
}

const request = (headers = { "cf-connecting-ip": "203.0.113.7", "user-agent": "Safari" }) =>
  new Request("https://macwall.app/api/checkout/create-session", { headers })

test("the App's Buy button is matched by the buyer's own address and browser", async () => {
  const { run, calls } = lookup(async () => Response.json({ id: ID }))
  assert.equal(await run(request()), ID)
  assert.equal(calls[0].url, "https://in.crispstats.com/p/id?k=cs_pk_test")
  assert.equal(calls[0].init.headers["x-forwarded-for"], "203.0.113.7")
  assert.equal(calls[0].init.headers["user-agent"], "Safari")
  assert.equal("x-crispstats-proxy-secret" in calls[0].init.headers, false)
  // Nothing else of the buyer's goes along.
  assert.deepEqual(Object.keys(calls[0].init.headers).sort(), ["user-agent", "x-forwarded-for"])
})

test("a browser with a persistent id is asked for under that id", async () => {
  const { run, calls } = lookup(async () => Response.json({ id: ID }))
  assert.equal(await run(request(), "123456"), ID)
  assert.equal(
    calls[0].url,
    "https://in.crispstats.com/p/id?k=cs_pk_test&vid=123456"
  )
})

test("no answer, a bad answer or a slow one never stops a checkout", async () => {
  assert.equal(await lookup(async () => { throw new Error("offline") }).run(request()), null)
  assert.equal(await lookup(async () => new Response("no", { status: 500 })).run(request()), null)
  assert.equal(await lookup(async () => Response.json({ id: "<script>" })).run(request()), null)
  assert.equal(await lookup(async () => new Response("<html>")).run(request()), null)
  const hangs = lookup((_url, init) => new Promise((_, reject) => init.signal.addEventListener("abort", () => reject(init.signal.reason))))
  const keepAlive = setTimeout(() => {}, 1000)
  assert.equal(await hangs.run(request()), null)
  clearTimeout(keepAlive)
})

test("without an address or a browser there is nobody to look up", async () => {
  const { run, calls } = lookup(async () => Response.json({ id: ID }))
  assert.equal(await run(request({ "user-agent": "Safari" })), null)
  assert.equal(await run(request({ "cf-connecting-ip": "203.0.113.7" })), null)
  assert.equal(calls.length, 0)
})

/* ------------------------- the visit of a download ------------------------ */

function visit({ consent = "allowed", cookie = "", id = ID } = {}) {
  const document = {
    jar: new Map(cookie ? [cookie.split("=")] : []),
    get cookie() {
      return [...this.jar].map(([k, v]) => `${k}=${v}`).join("; ")
    },
    set cookie(value) {
      const [pair, ...attributes] = value.split("; ")
      const [k, v] = pair.split("=")
      this.last = value
      if (attributes.includes("Max-Age=0")) this.jar.delete(k)
      else this.jar.set(k, v)
    },
  }
  const state = { consent, asked: 0, forgotten: 0 }
  const fns = loadFunctions(
    "lib/analytics/crispstats-visit.ts",
    ["isRemembered", "rememberCrispstatsVisit", "syncCrispstatsVisitConsent"],
    {
      CRISPSTATS_VISIT_COOKIE: "mw_cs_visit",
      MAX_AGE_SEC: 60 * 60 * 24 * 30,
      adPixelState: () => state.consent,
      forgetCrispstatsVid: () => {
        state.forgotten++
      },
      loadCrispstatsVisitorId: async () => {
        state.asked++
        return typeof id === "function" ? id(state) : id
      },
      document,
      window: { location: { protocol: "https:" } },
    }
  )
  return { ...fns, document, state }
}

test("a download remembers its visit for 30 days, and the first one is kept", async () => {
  const first = visit()
  await first.rememberCrispstatsVisit()
  assert.equal(first.document.jar.get("mw_cs_visit"), ID)
  assert.match(first.document.last, /Max-Age=2592000; SameSite=Lax; Secure$/)
  const again = visit({ cookie: `mw_cs_visit=${OTHER}` })
  await again.rememberCrispstatsVisit()
  assert.equal(again.document.jar.get("mw_cs_visit"), OTHER)
  assert.equal(again.state.asked, 0)
})

test("nothing is remembered without consent, and taking it back forgets it", async () => {
  for (const consent of ["ask", "blocked"]) {
    const { rememberCrispstatsVisit, document, state } = visit({ consent })
    await rememberCrispstatsVisit()
    assert.equal(document.jar.size, 0)
    assert.equal(state.asked, 0)
  }
  // Taken back while the id was on its way.
  const late = visit({ id: (state) => { state.consent = "blocked"; return ID } })
  await late.rememberCrispstatsVisit()
  assert.equal(late.document.jar.size, 0)
  const back = visit({ consent: "blocked", cookie: `mw_cs_visit=${ID}` })
  back.syncCrispstatsVisitConsent()
  assert.equal(back.document.jar.size, 0)
  assert.equal(back.state.forgotten, 1)
  const still = visit({ cookie: `mw_cs_visit=${ID}` })
  still.syncCrispstatsVisitConsent()
  assert.equal(still.document.jar.size, 1)
})

/* --------------------------------- wiring --------------------------------- */

test("checkout credits the page's visitor, then the download, then today's visit", () => {
  const route = fs.readFileSync("app/api/checkout/create-session/route.ts", "utf8")
  const order = route.slice(route.indexOf("const crispstatsVisitor = Promise.resolve("))
  const named = order.indexOf("lead.crispstatsVisitorId")
  const remembered = order.indexOf("CRISPSTATS_VISIT_COOKIE")
  const looked = order.indexOf("lookUpCrispstatsVisitorId(")
  assert.ok(named > 0 && named < remembered && remembered < looked)
  assert.match(route, /crispstatsVisitorId: await crispstatsVisitor,/)
  // The id stays off the PaymentIntent: it would be counted as a second sale.
  const create = fs.readFileSync("lib/stripe/create-macwall-checkout-session.ts", "utf8")
  assert.match(create, /payment_intent_data: \{ metadata \}/)
  const cookies = fs.readFileSync("app/(product)/legal/cookies/page.tsx", "utf8")
  assert.match(cookies, /mw_cs_visit/)
})
