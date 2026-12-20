import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import test from "node:test"

const { formatTileDateAbsolute, formatTileDateCurated } =
  await import("../lib/blog/tile-copy.ts")

test("a post's date is the same calendar day in every time zone", () => {
  const before = process.env.TZ
  try {
    for (const zone of ["America/Los_Angeles", "UTC", "Pacific/Auckland"]) {
      process.env.TZ = zone
      assert.equal(formatTileDateCurated("2026-07-13"), "Jul 13, 2026", zone)
      assert.equal(formatTileDateAbsolute("2026-07-01"), "01 July 2026", zone)
    }
  } finally {
    if (before === undefined) delete process.env.TZ
    else process.env.TZ = before
  }
  assert.equal(formatTileDateCurated("not a date"), "")
})
