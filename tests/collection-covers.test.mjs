import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"

const { COLLECTION_COVER_IDS, chooseCovers } =
  await import("../lib/seo/collection-covers.ts")
const { collectionPublishable, wallpaperCollections } =
  await import("../lib/seo/wallpaper-collections.ts")
const { evenColumns } = await import("../lib/even-columns.ts")
const { loneTile } = await import("../lib/lone-tile.ts")

const ids = (covers) => covers.map((cover) => cover?.id ?? null)
const loops = (...names) => names.map((id) => ({ id }))

test("every picked cover is for a real collection, and used once", () => {
  const slugs = new Set(wallpaperCollections.map((entry) => entry.slug))
  for (const slug of Object.keys(COLLECTION_COVER_IDS))
    assert.ok(slugs.has(slug), slug)
  const picked = Object.values(COLLECTION_COVER_IDS)
  assert.equal(new Set(picked).size, picked.length)
  for (const entry of wallpaperCollections.filter(collectionPublishable))
    assert.ok(COLLECTION_COVER_IDS[entry.slug], `${entry.slug} has no cover`)
})

test("collections that share members get different covers", () => {
  const covers = chooseCovers(
    [
      { slug: "naruto", members: loops("red-moon", "kakashi") },
      { slug: "itachi", members: loops("red-moon", "crow") },
      { slug: "anime", members: loops("red-moon", "kakashi", "sky") },
    ],
    { itachi: "red-moon" }
  )
  assert.deepEqual(ids(covers), ["kakashi", "red-moon", "sky"])
})

test("a pick that left the collection falls back; an empty one has none", () => {
  const covers = chooseCovers(
    [
      { slug: "mclaren", members: loops("spider") },
      { slug: "empty", members: [] },
      { slug: "twin", members: loops("spider") },
    ],
    { mclaren: "gone" }
  )
  assert.deepEqual(ids(covers), ["spider", null, "spider"])
})

test("grids don't leave one card alone on a row", () => {
  assert.equal(evenColumns(9), 3)
  assert.equal(evenColumns(8), 4)
  assert.equal(evenColumns(20), 4)
  assert.equal(evenColumns(3), 3)
  assert.equal(loneTile(7, "lg:3"), "lg:last:col-span-3")
  assert.equal(loneTile(6, "lg:3"), "")
  assert.equal(loneTile(1, "lg:3"), "")
})
