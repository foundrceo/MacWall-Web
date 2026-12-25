import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

const layout = readFileSync("app/layout.tsx", "utf8")

test("a tracker whose file is blocked can't take the page down", () => {
  const body = layout.slice(layout.indexOf("{children}\n        <MarketingOnlyScripts>"))
  for (const tracker of [
    "AffonsoPixel",
    "MetaPixel",
    "GoogleAnalytics",
    "CookieConsentBanner",
    "PageViewTracker",
    "AhrefsWebAnalytics",
    "PostHogAnalytics",
    "CrispStatsAnalytics",
  ]) {
    const before = body.slice(0, body.indexOf(`<${tracker}`))
    assert.ok(body.includes(`<${tracker}`), tracker)
    const open = before.split("<OptionalBoundary>").length
    const closed = before.split("</OptionalBoundary>").length
    assert.equal(open - closed, 1, `${tracker} sits outside OptionalBoundary`)
  }
})

test("browser files don't carry names that ad blockers look for", () => {
  assert.match(
    readFileSync("vite.config.ts", "utf8"),
    /chunkFileNames: "_next\/static\/chunks\/\[hash\]\.js"/
  )
})
