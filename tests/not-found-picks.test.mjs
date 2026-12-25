import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"

import { loadFunctions } from "./source-harness.mjs"

const { macwall } = await import("../lib/macwall-site.ts")
const { categorySlugFromName, LEGACY_CATEGORY_SLUG_REDIRECTS } =
  await import("../lib/seo/category-slugs.ts")

const ROUTE = "app/api/wallpapers/picks/route.ts"

function wallpaper(id, category, extra = {}) {
  return { id, name: id, category, thumbUrl: `${id}.jpg`, ...extra }
}

const { picksForCategory } = loadFunctions(
  ROUTE,
  ["firstPicks", "picksForCategory"],
  {
    PICKS_PER_LIST: 12,
    macwall,
    categorySlugFromName,
    LEGACY_CATEGORY_SLUG_REDIRECTS,
    isIndexableWallpaper: (one) => !one.held,
    wallpaperDetailPath: (one) => `/wallpaper/x/${one.id}`,
  }
)

// Most-liked first, as the catalog index is.
const catalog = [
  wallpaper("held", "Anime", { held: true }),
  ...Array.from({ length: 15 }, (_, i) => wallpaper(`anime-${i}`, "Anime")),
  wallpaper("cat", "Others"),
  wallpaper("held-car", "Cars", { held: true }),
]
const ids = (result) => result.picks.map((pick) => pick.name)

test("a known category gets its own twelve most-liked", () => {
  const result = picksForCategory(catalog, "Anime")
  assert.equal(result.slug, "anime")
  assert.equal(result.name, "Anime")
  assert.deepEqual(
    ids(result),
    Array.from({ length: 12 }, (_, i) => `anime-${i}`)
  )
  assert.deepEqual(result.picks[0], {
    href: "/wallpaper/x/anime-0",
    name: "anime-0",
    thumbUrl: "anime-0.jpg",
  })
})

test("a retired category resolves to the one that holds its wallpapers", () => {
  const result = picksForCategory(catalog, "cats")
  assert.equal(result.slug, "others")
  assert.equal(result.name, "Others")
  assert.deepEqual(ids(result), ["cat"])
})

test("an unknown or empty category gets the overall favourites", () => {
  for (const requested of ["", "zzz", "constructor", "cars", "space"]) {
    const result = picksForCategory(catalog, requested)
    assert.equal(result.slug, null, requested)
    assert.equal(result.name, null, requested)
    assert.equal(ids(result)[0], "anime-0", requested)
    assert.equal(ids(result).includes("held"), false, requested)
  }
})

test("the page asks this route for its category", () => {
  assert.match(
    fs.readFileSync("components/detail/not-found-picks.client.tsx", "utf8"),
    /fetch\(`\/api\/wallpapers\/picks\?category=\$\{encodeURIComponent\(requested\)\}`/
  )
})
