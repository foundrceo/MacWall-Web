import assert from "node:assert/strict"
import test from "node:test"

import {
  wallpaperHold,
  wallpaperSlugHold,
} from "../lib/seo/wallpaper-indexing.ts"

const hold = (name, tags = [], category = "Others", slug) =>
  wallpaperHold(slug ?? name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), {
    name,
    tags,
    category,
  })

test("a surname that is also a place or a tank is judged by the words around it", () => {
  for (const [name, tags, category] of [
    ["Lamine Yamal"],
    ["Yamal Celebration", ["football"]],
    ["Lamine Yamal in Russia", ["russia"]],
    // Nothing says it is the place, so the hold stays.
    ["Yamal at Dusk"],
    ["Leclerc Sunset Lap", ["community"], "Cars"],
    ["Charles Leclerc", ["community"], "Cars"],
    ["Leclerc on the Podium", ["ferrari"]],
    ["Leclerc"],
    ["Night Portrait", ["leclerc"]],
  ])
    assert.equal(hold(name, tags, category), "likeness", name)
  for (const [name, tags] of [
    ["Yamal Peninsula Aurora"],
    ["Yamal at Dusk", ["siberia", "tundra"]],
    ["Leclerc Tank at Dawn"],
    ["AMX Leclerc", ["military"]],
    ["Desert Column", ["leclerc", "tank"]],
  ])
    assert.equal(hold(name, tags), null, name)
})

test("a slug alone holds a shared surname only when it says who is meant", () => {
  const id = "e3190fae-f09b-4570-b780-d39fdc9fd9da"
  assert.equal(wallpaperSlugHold(`leclerc-sunset-lap-${id}`), "likeness")
  assert.equal(wallpaperSlugHold("lamine-yamal"), "likeness")
  assert.equal(wallpaperSlugHold("yamal-peninsula"), null)
  assert.equal(wallpaperSlugHold("yamal-at-dusk"), null)
  assert.equal(wallpaperSlugHold("city-night-moewalls-com"), "source")
})

test("a person named only in the tags holds a generic title", () => {
  for (const [name, tags, category] of [
    ["Sunset Lap", ["max-verstappen"], "Cars"],
    ["Supercar Edit", ["lando norris"], "Cars"],
    ["Studio Close-Up", ["sydney ", "#sweeney"]],
    ["Night Lights", ["Kylian Mbappé"]],
  ])
    assert.equal(hold(name, tags, category), "likeness", name)
  for (const [name, tags, category] of [
    ["McLaren F1 Team 2024 Livery", ["lando norris", "oscar piastri"], "Cars"],
    ["Tesla Roadster", ["elon-musk"], "Cars"],
    ["Cybertruck Neon", ["elon musk"], "Cars"],
    ["Porsche Mountain Road", ["mclaren", "senna"], "Cars"],
    ["Arsenal Logo", ["mbappe"]],
    ["City Lights", ["taylor", "guitar"]],
    ["Midnight Drive", ["car", "night"], "Cars"],
  ])
    assert.equal(hold(name, tags, category), null, name)
})
