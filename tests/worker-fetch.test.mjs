import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import { registerHooks } from "node:module"
import test from "node:test"

// The Worker entry itself, with a stand-in for vinext: each test sets what it
// answers and sees every request that reaches it.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "vinext/server/fetch-handler") {
      return {
        url: "data:text/javascript,export default { fetch: (...args) => globalThis.vinextFetch(...args) }",
        shortCircuit: true,
      }
    }
    if (specifier === "next/server") {
      return nextResolve("next/server.js", context)
    }
    if (
      specifier.startsWith(".") &&
      !/\.[cm]?[jt]sx?$/.test(specifier) &&
      context.parentURL?.endsWith(".ts")
    ) {
      return nextResolve(`${specifier}.ts`, context)
    }
    return nextResolve(specifier, context)
  },
})
const { default: worker } = await import("../worker/index.ts")

const html = () =>
  new Response("<html></html>", { headers: { "content-type": "text/html" } })

/** Runs one request; `seen` lists the paths vinext was asked for. */
async function run(url, { answer = html, env = {}, country, ...init } = {}) {
  const seen = []
  const pending = []
  globalThis.vinextFetch = async (request) => {
    const { pathname, search } = new URL(request.url)
    seen.push(pathname + search)
    return answer(request)
  }
  const request = new Request(url, init)
  if (country) request.cf = { country }
  const response = await worker.fetch(request, env, {
    waitUntil: (promise) => pending.push(promise),
  })
  return { response, seen, pending }
}

function fakeCaches() {
  const store = new Map()
  globalThis.caches = {
    default: {
      match: async (key) => store.get(key)?.clone(),
      put: async (key, response) => void store.set(key, response),
    },
  }
  return store
}

test("videos are answered with byte ranges before vinext", async () => {
  const env = {
    ASSETS: {
      fetch: async (request) =>
        request.url.endsWith("/a.mp4")
          ? new Response("0123456789")
          : new Response(null, { status: 404 }),
    },
  }
  const { response, seen } = await run("https://macwall.app/media/home/a.mp4", {
    env,
    headers: { range: "bytes=0-1" },
  })
  assert.equal(response.status, 206)
  assert.equal(await response.text(), "01")
  assert.deepEqual(seen, [])
  const missing = await run("https://macwall.app/previews/gone.mp4", { env })
  assert.deepEqual(missing.seen, ["/previews/gone.mp4"])
})

test("scanner probes never reach vinext, mistyped pages do", async () => {
  for (const path of [
    "/wp-login.php",
    "/.env.local",
    "/api/.env",
    "/.git/config",
    "/wp-admin/",
    "/db/backup.sql",
  ]) {
    const { response, seen } = await run(`https://macwall.app${path}`)
    assert.equal(response.status, 404, path)
    assert.deepEqual(seen, [], path)
  }
  for (const path of ["/pricng", "/wp-x", "/.well-known/security.txt"])
    assert.deepEqual((await run(`https://macwall.app${path}`)).seen, [path])
})

test("www with a trailing slash is one redirect to the apex", async () => {
  for (const [from, to] of [
    ["/pricing/?a=1", "/pricing?a=1"],
    ["/pricing/?amp=1", "/pricing"],
    ["/pricing/?support-chat=1&support-message=x", "/pricing"],
  ]) {
    const { response, seen } = await run(`https://www.macwall.app${from}`)
    assert.equal(response.status, 308)
    assert.equal(response.headers.get("location"), `https://macwall.app${to}`)
    assert.deepEqual(seen, [])
  }
  // Without the slash, next.config's own rule answers.
  assert.deepEqual((await run("https://www.macwall.app/")).seen, ["/"])
})

test("prices are looked up with the page, and a slow lookup can't hold it", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] })
  let finish
  let asked = false
  let askedBeforePage
  const lookup = new Promise((resolve) => (finish = resolve))
  const started = run("https://macwall.app/pricing", {
    country: "JP",
    answer: async (request) => {
      if (new URL(request.url).pathname === "/api/pricing") {
        asked = true
        return lookup
      }
      await new Promise(setImmediate)
      askedBeforePage = asked
      return html()
    },
  })
  // Let the page finish, then run out the wait.
  for (let i = 0; i < 20; i += 1) await new Promise(setImmediate)
  t.mock.timers.tick(800)
  const { response, seen, pending } = await started
  assert.equal(response.status, 200)
  assert.deepEqual(seen.sort(), ["/api/pricing?c=JP", "/pricing"])
  assert.equal(askedBeforePage, true)
  assert.equal(pending.length, 1, "the lookup goes on for the next visitor")
  finish(new Response("{}", { status: 500 }))
  await Promise.all(pending)
})

test("only a visitor abroad opening a page needs a price lookup", async () => {
  const url = "https://macwall.app/pricing"
  for (const options of [
    { country: "US" },
    {},
    { country: "FR", method: "HEAD" },
    { country: "FR", headers: { rsc: "1" } },
    { country: "FR", headers: { accept: "text/markdown" } },
  ])
    assert.equal((await run(url, options)).seen.length, 1)
})

test("public JSON is answered from the colo's cache the second time", async (t) => {
  const store = fakeCaches()
  t.after(() => delete globalThis.caches)
  const answer = () =>
    Response.json(
      { ok: true },
      { headers: { "cache-control": "public, s-maxage=300", vary: "rsc" } }
    )
  for (const path of [
    "/api/pricing?c=IN",
    "/api/wallpapers?page=2",
    "/api/discord/members",
  ]) {
    const url = `https://macwall.app${path}`
    const first = await run(url, { answer })
    await Promise.all(first.pending)
    assert.deepEqual(first.seen, [path])
    const second = await run(url, { answer })
    assert.deepEqual(second.seen, [], path)
    assert.deepEqual(await second.response.json(), { ok: true })
    assert.equal(
      store.get(`https://macwall.app/__edge${path}`).headers.get("vary"),
      null
    )
  }
  // The visitor's own prices, signed-in calls and other routes always go on.
  for (const [path, headers] of [
    ["/api/pricing", {}],
    ["/api/pricing?c=in", {}],
    ["/api/wallpapers?page=2", { authorization: "Bearer x" }],
    ["/api/social-proof", {}],
  ]) {
    const { seen, pending } = await run(`https://macwall.app${path}`, {
      answer,
      headers,
    })
    await Promise.all(pending)
    assert.deepEqual(seen, [path])
  }
  assert.equal(store.size, 3)
})

test("errors, private answers and cookies are never kept", async (t) => {
  const store = fakeCaches()
  t.after(() => delete globalThis.caches)
  for (const answer of [
    () =>
      Response.json(
        {},
        { status: 500, headers: { "cache-control": "public, s-maxage=300" } }
      ),
    () =>
      Response.json({}, { headers: { "cache-control": "private, no-store" } }),
    () =>
      Response.json(
        {},
        {
          headers: {
            "cache-control": "public, s-maxage=300",
            "set-cookie": "a=1",
          },
        }
      ),
  ]) {
    const { pending } = await run("https://macwall.app/api/pricing?c=XX", {
      answer,
    })
    await Promise.all(pending)
  }
  assert.equal(store.size, 0)
})

test("next/image pictures are kept per format and per deploy", async (t) => {
  const store = fakeCaches()
  t.after(() => delete globalThis.caches)
  const url = "https://macwall.app/_next/image?url=%2Fhow%2Fa.png&w=256&q=75"
  const picture = (type) => () =>
    new Response("x", {
      headers: {
        "content-type": type,
        "cache-control": "public, max-age=31536000, immutable",
      },
    })
  const load = async (accept, type, id = "v1") => {
    const { seen, pending } = await run(url, {
      answer: picture(type),
      headers: { accept },
      env: { CF_VERSION_METADATA: { id } },
    })
    await Promise.all(pending)
    return seen.length
  }
  assert.equal(await load("image/avif,image/webp", "image/avif"), 1)
  assert.equal(await load("image/avif,image/webp", "image/avif"), 0)
  assert.equal(await load("image/webp", "image/webp"), 1)
  assert.equal(await load("image/avif", "image/avif", "v2"), 1)
  // A failed conversion sends the original PNG: asked again next time.
  assert.equal(await load("*/*", "image/png"), 1)
  assert.equal(await load("*/*", "image/png"), 1)
  assert.equal(store.size, 3)
})

test("a cron job that throws doesn't stop the ones after it", async () => {
  const seen = []
  globalThis.vinextFetch = async (request) => {
    seen.push(new URL(request.url).pathname)
    if (seen.length === 1) throw new Error("boom")
    return new Response("ok")
  }
  await assert.rejects(
    worker.scheduled(
      { cron: "*/10 * * * *", scheduledTime: 0 },
      { CRON_SECRET: "test" },
      { waitUntil() {} }
    ),
    /cron failed: \/api\/cron\/trial-ended boom$/
  )
  assert.deepEqual(seen, [
    "/api/cron/trial-ended",
    "/api/cron/discord-changelog",
    "/api/cron/site-release",
  ])
})
