import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"

const { wallpaperDetailPageJsonLd } =
  await import("../lib/seo/wallpaper-json-ld.ts")

function graph(videoUrl) {
  return wallpaperDetailPageJsonLd({
    origin: "https://macwall.app",
    wallpaper: {
      id: "11111111-2222-3333-4444-555555555555",
      slug: "rain",
      name: "Rain",
      category: "Nature",
      tags: [],
      thumbUrl: "https://cdn.macwall.app/thumbs/rain.jpg",
      videoUrl,
      createdAt: "2026-10-01T00:00:00Z",
    },
    description: "Rain on a window.",
    durationSeconds: 32,
  })["@graph"]
}
const nodeOfType = (nodes, type) => nodes.find((node) => node["@type"] === type)

test("a page with a playable preview describes its video", () => {
  const nodes = graph("/previews/rain.mp4")
  const video = nodeOfType(nodes, "VideoObject")
  assert.equal(video.duration, "PT32S")
  assert.deepEqual(nodeOfType(nodes, "WebPage").video, { "@id": video["@id"] })
})

test("a page that shows only the poster describes no video", () => {
  const nodes = graph("")
  assert.equal(nodeOfType(nodes, "VideoObject"), undefined)
  assert.equal("video" in nodeOfType(nodes, "WebPage"), false)
  assert.ok(nodeOfType(nodes, "ImageObject"))
})
