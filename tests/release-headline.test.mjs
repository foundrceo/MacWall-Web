import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

import "./alias-hooks.mjs"

const { compareVersions, highlightsFromNotes, releaseHeadline } = await import(
  "../lib/release/headline.ts"
)
const { macwall } = await import("../lib/macwall-site.ts")

const NOTES = `Highlights
- The Notch Hub, rebuilt: it is smaller and moves more softly.
- Nine new things in the notch: System, To-Do and more.
- Edge Glow lands on the beat: it rises as the beat comes.

Fixes
- Something. Fixed.`

test("the ribbon's line is the opening words of the release's highlights", () => {
  const highlights = highlightsFromNotes(NOTES)
  assert.equal(highlights.length, 3, "only the highlights, not the fixes")
  assert.equal(
    releaseHeadline(highlights),
    "The Notch Hub, rebuilt. Nine new things in the notch."
  )
})

test("a lead that is too long is left out, and no lead gives no line", () => {
  const long = `${"Very ".repeat(20)}long: text`
  assert.equal(releaseHeadline([long, "Snow falls again. Really."]), "Snow falls again.")
  assert.equal(releaseHeadline([long]), null)
  assert.equal(highlightsFromNotes("Bug fixes only").length, 0)
})

test("versions order by number, not by letters", () => {
  assert.ok(compareVersions("4.10", "4.9.9") > 0)
  assert.equal(compareVersions("4.3", "4.3.0"), 0)
})

test("no page types the version by hand", () => {
  const snapshot = JSON.parse(
    readFileSync(new URL("../lib/release/current-release.json", import.meta.url))
  )
  assert.equal(macwall.currentVersion, snapshot.version)
  const ribbon = readFileSync(
    new URL("../components/site/ribbon.tsx", import.meta.url),
    "utf8"
  )
  assert.doesNotMatch(ribbon, /\d+\.\d+\.\d+/)
  assert.match(ribbon, /getCurrentRelease/)
})
