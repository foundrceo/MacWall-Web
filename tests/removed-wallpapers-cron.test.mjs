import assert from "node:assert/strict"
import test from "node:test"
import { loadClientModule } from "./client-harness.mjs"

const MINUTE = 60_000
const NOW = Date.parse("2026-12-31T12:00:00Z")

/** The job with a fake database (reads only) and recorded page expiries. */
function job({ log = [], listed = [], broken = {}, now = NOW } = {}) {
  const expired = []
  const reads = []
  const table = (name) => {
    const query = { name, eq: {}, limit: Infinity }
    const chain = {
      select: () => chain,
      eq: (key, value) => ((query.eq[key] = value), chain),
      gte: (key, value) => ((query.since = Date.parse(value)), chain),
      in: (key, value) => ((query.ids = value), chain),
      order: () => chain,
      limit: (value) => ((query.limit = value), chain),
      then: (resolve) => {
        reads.push(query)
        if (broken[name])
          return resolve({ error: { message: "database down" } })
        const data =
          name === "wallpaper_rights_reviews"
            ? log
                .filter((row) => row.at >= query.since)
                .sort((a, b) => b.at - a.at)
                .slice(0, query.limit)
                .map((row) => ({ wallpaper_id: row.id }))
            : query.ids
                .filter((id) => !listed.includes(id))
                .map((id) => ({ id, name: id, category: "Nature" }))
        resolve({ data, error: null })
      },
    }
    // Any other method (insert, update, delete, rpc) is missing and throws.
    return chain
  }
  const lib = loadClientModule("lib/admin/removed-wallpapers.ts", {
    modules: {
      "server-only": {},
      "next/cache": {
        revalidatePath: (path) => {
          if (broken.path === path) throw new Error("cache down")
          expired.push(path)
        },
      },
      "@/lib/public-catalog/urls": {
        wallpaperDetailPath: (w) => `/wallpaper/nature/${w.id}`,
      },
      "@/lib/supabase/admin": { getSupabaseAdmin: () => ({ from: table }) },
    },
  })
  const { GET } = loadClientModule("app/api/cron/removed-wallpapers/route.ts", {
    modules: {
      "next/server": { NextResponse: { json: Response.json } },
      "@/lib/admin/removed-wallpapers": lib,
      "@/lib/http/secrets": { secretsEqual: (a, b) => a === b },
    },
    globals: {
      process: { env: { CRON_SECRET: broken.secret ? "" : "offline-only" } },
      Date: class extends Date {
        static now = () => now
      },
      console: { error() {}, warn() {} },
    },
  })
  const run = (token = "offline-only") =>
    GET(
      new Request("https://example.test/", {
        headers: token ? { authorization: `Bearer ${token}` } : {},
      })
    )
  return { run, expired, reads, lib }
}
const removed = (id, minutesAgo) => ({ id, at: NOW - minutesAgo * MINUTE })

test("only the scheduler can run it", async () => {
  for (const token of ["", "wrong"]) {
    const f = job({ log: [removed("a", 1)] })
    assert.equal((await f.run(token)).status, 401)
    assert.equal(f.reads.length, 0)
  }
  assert.equal((await job({ broken: { secret: true } }).run()).status, 401)
})

test("with no removals it reads the log once and does nothing else", async () => {
  const f = job()
  const response = await f.run()
  assert.deepEqual(await response.json(), { ok: true, requested: 0, failed: 0 })
  assert.deepEqual(
    f.reads.map((read) => read.name),
    ["wallpaper_rights_reviews"]
  )
  assert.equal(f.expired.length, 0)
})

test("a removal is repeated inside the window, both Markdown forms included", async () => {
  const f = job({ log: [removed("new", 14), removed("old", 16)] })
  await f.run()
  assert.deepEqual(f.expired, [
    "/wallpaper/nature/new",
    "/wallpaper/nature/new.md",
    "/md/wallpaper/nature/new",
  ])
  assert.deepEqual(f.reads[0].eq, { to_status: "rejected", listed: false })
})

test("missed runs are made up while the window lasts, and not after", async () => {
  const log = [removed("a", 0)]
  const at = async (minutes) => {
    const f = job({ log, now: NOW + minutes * MINUTE })
    await f.run()
    return f.expired.length
  }
  assert.equal(await at(5), 3)
  assert.equal(await at(15), 3, "two missed runs still leave the third")
  assert.equal(await at(20), 0, "three missed runs lose the repeat")
})

test("repeated log rows count once, and a wallpaper listed again is left alone", async () => {
  const log = Array.from({ length: 60 }, () => removed("twice", 2))
  const f = job({ log: [...log, removed("back", 1)], listed: ["back"] })
  assert.deepEqual(await (await f.run()).json(), {
    ok: true,
    requested: 1,
    failed: 0,
  })
  assert.ok(f.expired.every((path) => path.includes("twice")))
})

test("a rush stays bounded and starves nobody by age", async () => {
  const ids = Array.from(
    { length: 60 },
    (_, i) => `w${String(i).padStart(2, "0")}`
  )
  const log = ids.map((id, i) => removed(id, i / 10))
  const seen = new Map()
  for (let run = 0; run < 200; run += 1) {
    const f = job({ log })
    await f.run()
    assert.equal(f.expired.length, 60, "20 wallpapers, 3 pages each")
    for (const path of f.expired.filter((p) => !/\.md$|^\/md/.test(p)))
      seen.set(path, (seen.get(path) ?? 0) + 1)
  }
  // Newest-first would leave the 40 oldest at zero. About 67 each is expected.
  assert.equal(seen.size, 60)
  assert.ok(Math.min(...seen.values()) > 25, `${Math.min(...seen.values())}`)
})

test("a flood of log rows is cut off, not followed", async () => {
  const log = Array.from({ length: 900 }, (_, i) => removed(`w${i}`, i / 100))
  const f = job({ log })
  await f.run()
  assert.equal(f.reads[0].limit, 501)
  assert.equal(f.reads.length, 2)
  assert.equal(f.reads[1].ids.length, 20)
})

test("one failure does not stop the rest, and fails the run for the logs", async () => {
  const f = job({
    log: [removed("a", 1), removed("b", 2)],
    broken: { path: "/wallpaper/nature/a" },
  })
  const response = await f.run()
  assert.equal(response.status, 502)
  assert.deepEqual(await response.json(), {
    ok: false,
    requested: 1,
    failed: 1,
  })
  assert.equal(f.expired.filter((path) => path.includes("/b")).length, 3)
  for (const name of ["wallpaper_rights_reviews", "wallpapers"]) {
    const down = job({ log: [removed("a", 1)], broken: { [name]: true } })
    assert.equal((await down.run()).status, 502)
    assert.equal(down.expired.length, 0)
  }
})
