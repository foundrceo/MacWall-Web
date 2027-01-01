import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"

const { wallpaperCollections } =
  await import("../lib/seo/wallpaper-collections.ts")
const { categorySeoEntries, galleryIndexSeo } =
  await import("../lib/seo/category-seo.ts")
const { displayPageDefs, macbookHubDef } =
  await import("../lib/seo/display-pages.ts")

// The limits scripts/seo-check.mjs holds live pages to.
test("gallery, category, collection and display pages fit a search result", () => {
  const pages = [
    galleryIndexSeo,
    macbookHubDef,
    ...categorySeoEntries,
    ...wallpaperCollections,
    ...displayPageDefs,
  ]
  assert.ok(pages.length > 50)
  for (const { title, description } of pages) {
    assert.ok(
      description.length >= 110 && description.length <= 160,
      `${description.length}: ${description}`
    )
    const full = /MacWall/.test(title) ? title : `${title} | MacWall`
    assert.ok(full.length <= 60, `${full.length}: ${full}`)
  }
})
