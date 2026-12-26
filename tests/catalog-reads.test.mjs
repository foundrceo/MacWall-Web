import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import { registerHooks } from "node:module"
import { loadFunctions } from "./source-harness.mjs"
import "./alias-hooks.mjs"

const mocks = {
  "server-only": "",
  "next/cache": "export const unstable_cache = (read) => read",
  // Loads a JSON file the bundler resolves; no row is mapped here.
  "@/lib/seo/wallpaper-palette": "export const wallpaperColors = () => []",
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

test("every paged catalog read ends its order in the unique id", async (t) => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://catalog.test"
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "key"
  const orders = []
  t.mock.method(globalThis, "fetch", async (url) => {
    orders.push(new URL(url).searchParams.get("order"))
    return new Response("[]", { headers: { "content-range": "*/0" } })
  })
  const catalog = await import("../lib/public-catalog/fetch.ts")
  for (const sort of ["popular", "newest", "older"]) {
    await catalog.listPublicWallpapers({ sort })
  }
  await catalog.listPublicWallpaperSitemapEntries(1)
  await catalog.listPublicWallpapersForCollections()
  assert.deepEqual(orders, [
    "like_count.desc,created_at.desc,id.asc",
    "created_at.desc,id.asc",
    "created_at.asc,id.asc",
    "created_at.asc,id.asc",
    "like_count.desc,created_at.desc,id.asc",
  ])
})

test("a later wallpaper sitemap file carries on where the last one stopped", async (t) => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://catalog.test"
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "key"
  const offsets = []
  t.mock.method(globalThis, "fetch", async (url) => {
    offsets.push(new URL(url).searchParams.get("offset"))
    return new Response("[]")
  })
  const catalog = await import("../lib/public-catalog/fetch.ts")
  await catalog.listPublicWallpaperSitemapEntries(1)
  await catalog.listPublicWallpaperSitemapEntries(3)
  assert.deepEqual(offsets, ["0", "10000"])
})

test("a failed catalog read is shown but never cached as the page", async () => {
  let uncached = 0
  const load = (listCollectionWallpapers) =>
    loadFunctions("lib/seo/collection-page-route.ts", ["loadCollection"], {
      listCollectionWallpapers,
      noStore: () => (uncached += 1),
    }).loadCollection({})
  assert.deepEqual(await load(async () => ["one"]), ["one"])
  assert.equal(uncached, 0)
  assert.equal(
    await load(async () => {
      throw new Error("down")
    }),
    null
  )
  assert.equal(uncached, 1)

  for (const page of ["", "[category]/"]) {
    const source = fs.readFileSync(
      `app/(product)/wallpapers/${page}page.tsx`,
      "utf8"
    )
    assert.match(source, /unstable_noStore as noStore \} from "next\/cache"/)
    assert.match(source, /catch \{\s*(\/\/.*\s*)*noStore\(\)/)
  }
})
