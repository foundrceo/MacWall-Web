import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"

const { catalogPreviewVideoUrlFromKey } =
  await import("../lib/macwall-catalog-urls.ts")

const MB = 1024 * 1024
const [ready] = JSON.parse(
  fs.readFileSync("lib/public-catalog/large-previews.json", "utf8")
)

test("a normal wallpaper gets the shrunk Cloudflare preview", () => {
  const url = catalogPreviewVideoUrlFromKey("videos/rain.mp4", 1280, 40 * MB)
  assert.match(url, /\/cdn-cgi\/media\/mode=video,width=1280/)
})

test("a file too big to shrink never falls back to the master", () => {
  const key = "videos/no-preview-yet.mp4"
  assert.equal(catalogPreviewVideoUrlFromKey(key, 1280, 137 * MB), "")
  assert.equal(
    catalogPreviewVideoUrlFromKey(`videos/${ready}.mp4`, 1280, 137 * MB),
    `/previews/${ready}.mp4`
  )
})

test("a listed preview is used for a small file Cloudflare can't decode", () => {
  const name = "satoru-gojo-close-up-live-wallpaper"
  assert.equal(
    catalogPreviewVideoUrlFromKey(`videos/${name}.mp4`, 1280, 26 * MB),
    `/previews/${name}.mp4`
  )
})

test("every listed preview exists and is small", () => {
  for (const name of JSON.parse(
    fs.readFileSync("lib/public-catalog/large-previews.json", "utf8")
  )) {
    const { size } = fs.statSync(`public/previews/${name}.mp4`)
    assert.ok(size > 50_000 && size < 6 * MB, `${name}: ${size}`)
  }
})
