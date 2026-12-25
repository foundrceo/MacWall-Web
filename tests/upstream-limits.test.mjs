import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import fs from "node:fs"
import { registerHooks } from "node:module"
import test from "node:test"

import { loadFunctions } from "./source-harness.mjs"

const stub = (code) => ({
  url: `data:text/javascript,${encodeURIComponent(code)}`,
  shortCircuit: true,
})
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "server-only") return stub("")
    if (specifier === "next/server")
      return nextResolve("next/server.js", context)
    if (specifier === "@/lib/storage/r2-installers")
      return stub(`
        const r2 = globalThis.r2
        export const r2InstallersExists = r2.exists
        export const r2InstallersGetText = r2.getText
        export const r2InstallersPresignGetUrl = r2.presign`)
    if (specifier === "@/lib/storage/r2")
      return stub("export const r2HeadPublicObject = globalThis.r2.head")
    if (specifier === "@/lib/env/catalog-storage")
      return stub(
        'export const getR2PublicBaseUrl = () => "https://cdn.macwall.app"'
      )
    return nextResolve(specifier, context)
  },
})

/** An upstream that never answers: only the caller's own limit ends the wait. */
function hangingFetch(t) {
  let signal
  t.mock.method(AbortSignal, "timeout", () =>
    AbortSignal.abort(new Error("too slow"))
  )
  t.mock.method(globalThis, "fetch", async (_target, init) => {
    signal = init?.signal
    if (!signal) return new Response("no limit")
    signal.throwIfAborted()
  })
  return () => signal
}

test("a stalled analytics upstream is a 504, not a hanging or failed request", async (t) => {
  const signal = hangingFetch(t)
  const stats = await import("../app/ne57in/[...path]/route.ts")
  const response = await stats.GET(
    new Request("https://macwall.app/ne57in/d.js"),
    { params: Promise.resolve({ path: ["d.js"] }) }
  )
  assert.equal(response.status, 504)
  assert.ok(signal())

  const { proxyAffonsoApi } =
    await import("../lib/affonso-first-party-proxy.ts")
  const track = await proxyAffonsoApi(
    new Request("https://macwall.app/r/track", { method: "POST", body: "{}" }),
    "track"
  )
  assert.equal(track.status, 504)
  assert.ok(track.headers.get("access-control-allow-origin"))
})

test("the changelog's fallback request gives up and answers null", async (t) => {
  const signal = hangingFetch(t)
  const { fetchUpdaterMetadataFromApi } = loadFunctions(
    "lib/changelog/get-changelog-releases.ts",
    ["fetchUpdaterMetadataFromApi"],
    {
      canonicalSiteOrigin: () => "https://macwall.app",
      parseUpdaterMetadata: () => assert.fail("answered without a limit"),
    }
  )
  assert.equal(await fetchUpdaterMetadataFromApi(), null)
  assert.ok(signal())
})

test("Stripe's exchange rate request is short and falls back", async () => {
  let options
  const { fetchUsdPerPresentmentUnit } = loadFunctions(
    "lib/pricing/stripe-fx.ts",
    ["fetchUsdPerPresentmentUnit"],
    {
      rateCache: new Map(),
      FX_QUOTES_PREVIEW_VERSION: "test",
      console: { error() {} },
      fetchUsdPerPresentmentUnitFallback: async () => 0.0121,
      getStripe: () => ({
        rawRequest: async (...args) => {
          options = args[3]
          throw new Error("timeout")
        },
      }),
    }
  )
  assert.equal(await fetchUsdPerPresentmentUnit("inr"), 0.0121)
  assert.ok(options.timeout <= 5000)
  assert.equal(options.maxNetworkRetries, 0)
})

test("the latest installer's URL is looked up once in 2 minutes, a named version always", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: Date.now() })
  let version = "4.5.0"
  const heads = []
  globalThis.r2 = {
    getText: async () => JSON.stringify({ version }),
    head: async (key) => {
      heads.push(key)
      return { exists: !key.includes("9.9.9") }
    },
    exists: async () => false,
    presign: async () => assert.fail("presigned"),
  }
  const { NextRequest } = await import("next/server.js")
  const { GET } =
    await import("../app/api/installers/releases/MacWall.dmg/route.ts")
  const get = async (search = "") => {
    const response = await GET(
      new NextRequest(
        `https://macwall.app/api/installers/releases/MacWall.dmg${search}`
      )
    )
    return response.headers.get("location") ?? response.status
  }
  const cdn = (name) => `https://cdn.macwall.app/releases/MacWall-${name}.dmg`

  assert.equal(await get(), cdn("4.5.0"))
  assert.equal(await get(), cdn("4.5.0"))
  assert.equal(heads.length, 1)

  // A pinned version neither uses nor changes the remembered one.
  assert.equal(await get("?version=4.4.0"), cdn("4.4.0"))
  assert.equal(await get("?version=9.9.9"), 404)
  assert.equal(await get(), cdn("4.5.0"))
  assert.equal(heads.length, 3)

  version = "4.6.0"
  t.mock.timers.tick(120_001)
  assert.equal(await get(), cdn("4.6.0"))
})

test("every picture that skips the Worker has its caching in public/_headers", () => {
  const config = fs.readFileSync("wrangler.jsonc", "utf8")
  const list = config.match(/"run_worker_first": \[([\s\S]*?)\]/)[1]
  const skipped = [...list.matchAll(/"!(\/[^"]+)"/g)].map((match) => match[1])
  const rules = new Map(
    [
      ...fs
        .readFileSync("public/_headers", "utf8")
        .matchAll(/^(\/\S+)\n {2}Cache-Control: (.+)$/gm),
    ].map((match) => [match[1], match[2]])
  )
  assert.equal(
    rules.get("/_next/static/*"),
    "public, max-age=31536000, immutable"
  )
  const pictures = skipped.filter((path) => !path.includes("/_next/"))
  assert.ok(pictures.length > 0)
  for (const path of pictures) {
    assert.equal(
      rules.get(path),
      "public, max-age=86400, stale-while-revalidate=604800",
      path
    )
    // Videos need the Worker for byte ranges (worker/video.ts).
    assert.doesNotMatch(path, /\*$|\.mp4$/)
  }
})
