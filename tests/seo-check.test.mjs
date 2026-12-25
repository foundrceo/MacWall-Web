import assert from "node:assert/strict"
import test from "node:test"
import { isHtmlOnlyPage } from "../lib/http/markdown-negotiation.ts"
import { loadFunctions } from "./source-harness.mjs"

const checker = "scripts/seo-check.mjs"

test("SEO check reads the paid offer's starting price and keeps the trial separate", () => {
  const { offerPrice } = loadFunctions(checker, ["typesOf", "offerPrice"])
  assert.equal(offerPrice({ "@type": "Offer", price: "0" }), "0")
  assert.equal(
    offerPrice({ "@type": "AggregateOffer", lowPrice: "9", highPrice: "90" }),
    "9"
  )
  assert.equal(offerPrice({ "@type": "AggregateOffer", price: "9" }), undefined)
})

test("SEO check finds legacy UUIDs beyond the newest uploads", () => {
  const id = "918d4150-36a6-4bab-aead-172e566fd0c9"
  const path = `/wallpaper/space/stars-${id}`
  const { uuidWallpaper } = loadFunctions(checker, ["uuidWallpaper"], {
    detailPaths: ["/wallpaper/others/sunset-918d4150", path],
  })
  assert.deepEqual(uuidWallpaper(), { id, path })
})

test("SEO check follows section redirects and catches a missing target", async () => {
  const failures = []
  let html = '<section id="crawlers"></section>'
  const { expectRedirect } = loadFunctions(
    checker,
    ["sitePath", "expectRedirect"],
    {
      origin: "https://example.org",
      fail: (_, path, reason) => failures.push({ path, reason }),
      request: async (path) =>
        path === "/crawlers"
          ? new Response(null, {
              status: 308,
              headers: { location: "/ai-info#crawlers" },
            })
          : new Response(html),
    }
  )
  await expectRedirect("/crawlers", "/ai-info#crawlers")
  assert.deepEqual(failures, [])
  html = '<section id="other"></section>'
  await expectRedirect("/crawlers", "/ai-info#crawlers")
  assert.match(failures[0].reason, /missing destination section/)
})

test("only the HTML-only form may omit its twin and it must still return 200", async () => {
  const problems = []
  let status = 200
  const { checkMarkdownTwin } = loadFunctions(
    checker,
    ["link", "checkMarkdownTwin"],
    {
      isHtmlOnlyPage,
      request: async () =>
        new Response("", { status, headers: { "content-type": "text/html" } }),
    }
  )
  await checkMarkdownTwin("/upload", "", problems)
  assert.deepEqual(problems, [])
  status = 404
  await checkMarkdownTwin("/upload", "", problems)
  assert.match(problems.pop(), /HTML fallback/)
  await checkMarkdownTwin("/blog", "", problems)
  assert.match(problems.pop(), /no rel=alternate/)
})

test("social images use the preview build while CDN images keep their origin", () => {
  const { socialImageTarget } = loadFunctions(
    checker,
    ["sitePath", "isOwnUrl", "socialImageTarget"],
    { origin: "http://localhost:3000", CANONICAL_ORIGIN: "https://macwall.app" }
  )
  const path = "/blog/thumbs/example-og.jpg?v=2"
  assert.equal(socialImageTarget("https://macwall.app" + path), path)
  const cdn = "https://cdn.macwall.app" + path
  assert.equal(socialImageTarget(cdn), cdn)
})

test("SEO check reads ready-made previews and wants byte ranges from our own files", () => {
  const mediaUrls = new Map()
  const failures = []
  const globals = {
    origin: "http://localhost:3000",
    CANONICAL_ORIGIN: "https://macwall.app",
    mediaUrls,
    walkJson: () => {},
    fail: (...args) => failures.push(args),
  }
  const { collectMedia, needsByteRanges } = loadFunctions(
    checker,
    ["collectMedia", "isOwnUrl", "needsByteRanges"],
    globals
  )
  const page = "/wallpaper/anime/gojo-close-up"
  const rail =
    "https://cdn.macwall.app/cdn-cgi/media/mode=video/videos/other.mp4"
  collectMedia(
    page,
    `<video src="/previews/gojo-close-up.mp4"></video><video src="${rail}"></video>`,
    []
  )
  assert.deepEqual([...mediaUrls], [["/previews/gojo-close-up.mp4", page]])
  assert.deepEqual(failures, [])
  assert.equal(needsByteRanges("/previews/gojo-close-up.mp4"), true)
  assert.equal(needsByteRanges("https://macwall.app/media/home/a.mp4"), true)
  assert.equal(needsByteRanges(rail), false)
})
