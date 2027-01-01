import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"

const { wallpaperDetailPageJsonLd } =
  await import("../lib/seo/wallpaper-json-ld.ts")

function graph(videoUrl, extra = {}, author = null) {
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
      authorDisplayName: author,
    },
    description: "Rain on a window.",
    durationSeconds: 32,
    ...extra,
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

const CDN = "https://cdn.macwall.app"
const PREVIEW = `${CDN}/cdn-cgi/media/mode=video,width=1280,fit=scale-down,audio=false/videos/rain.mp4`

test("a page in search lists the preview it plays as the video file", () => {
  const list = { listVideoFile: true }
  const video = (url, extra) =>
    nodeOfType(graph(url, extra), "VideoObject").contentUrl
  assert.equal(video(PREVIEW, list), PREVIEW)
  assert.equal(
    video("/previews/rain.mp4", list),
    "https://macwall.app/previews/rain.mp4"
  )
  // Held out of search: exactly as before.
  assert.equal(video(PREVIEW), undefined)
  assert.equal(video(PREVIEW, { listVideoFile: false }), undefined)
  assert.equal(
    nodeOfType(graph("", list), "VideoObject"),
    undefined,
    "no preview, no video"
  )
})

test("the full-resolution master is never listed", () => {
  for (const master of [
    `${CDN}/videos/rain.mp4`,
    "http://localhost:9000/videos/rain.mp4",
    `${CDN}/videos/rain.mp4?from=/cdn-cgi/media/`,
  ]) {
    const nodes = graph(master, { listVideoFile: true })
    assert.equal(nodeOfType(nodes, "VideoObject").contentUrl, undefined, master)
  }
})

test("credits and dates claim only what is on record", () => {
  for (const author of [null, "Ada Example"]) {
    const nodes = graph(PREVIEW, { listVideoFile: true }, author)
    for (const type of ["ImageObject", "VideoObject"]) {
      const node = nodeOfType(nodes, type)
      assert.deepEqual(
        node.creator,
        author ? { "@type": "Person", name: author } : undefined
      )
      for (const claim of ["license", "acquireLicensePage", "copyrightNotice"])
        assert.equal(claim in node, false, `${type} ${claim}`)
      assert.equal("embedUrl" in node, false)
    }
    assert.equal(
      nodeOfType(nodes, "VideoObject").uploadDate,
      "2026-10-01T00:00:00Z"
    )
  }
})
