import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"

test("the home video's upload date is a full date-time with a time zone", async () => {
  const page = await readFile(
    new URL("../app/(product)/page.tsx", import.meta.url),
    "utf8"
  )
  const date = page.match(/uploadDate: "([^"]+)"/)?.[1]
  assert.match(date, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:Z|[+-]\d\d:\d\d)$/)
  assert.ok(Number.isFinite(Date.parse(date)))
})
