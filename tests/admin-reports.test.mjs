import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import ts from "typescript"

// The module has no imports, so it can be loaded whole.
const js = ts.transpileModule(
  fs.readFileSync("lib/admin/report-groups.ts", "utf8"),
  {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
    },
  }
).outputText
const { groupReports } = await import(
  `data:text/javascript;base64,${Buffer.from(js).toString("base64")}`
)

const row = (over) => ({
  kind: "wallpaper",
  item_id: "alpine-lake",
  reason: "low_quality",
  details: null,
  source: "app",
  reporter: "one",
  email: null,
  app_version: "4.4.0",
  updated_at: "2026-12-22T10:00:00+00:00",
  resolution: null,
  ...over,
})

test("one entry per wallpaper, counting people and not reports", () => {
  const [lake, ...rest] = groupReports([
    row({}),
    row({ reason: "duplicate", details: "Same as Lake 2" }),
    row({ reporter: "two", updated_at: "2026-12-22T12:00:00+00:00" }),
  ])
  assert.equal(rest.length, 0)
  assert.equal(lake.people, 2)
  assert.deepEqual(lake.reasons, [
    { id: "low_quality", count: 2 },
    { id: "duplicate", count: 1 },
  ])
  assert.equal(lake.latestAt, "2026-12-22T12:00:00+00:00")
  assert.deepEqual(
    lake.notes.map((note) => note.details),
    ["Same as Lake 2"]
  )
})

test("a still and a wallpaper with the same id stay apart", () => {
  assert.equal(groupReports([row({}), row({ kind: "still" })]).length, 2)
})

test("most people first, then the newest", () => {
  const ids = groupReports([
    row({ item_id: "old" }),
    row({ item_id: "new", updated_at: "2026-12-22T11:00:00+00:00" }),
    row({ item_id: "many" }),
    row({ item_id: "many", reporter: "two" }),
  ]).map((group) => group.itemId)
  assert.deepEqual(ids, ["many", "new", "old"])
})

test("an email without words is still shown, for a reply", () => {
  const [group] = groupReports([row({ email: "a@example.test" })])
  assert.equal(group.notes[0].email, "a@example.test")
})

test("the admin page is behind the sign-in and marks only what was seen", () => {
  const route = fs.readFileSync("app/api/admin/reports/route.ts", "utf8")
  assert.equal(route.match(/await requireAdminApi\(\)/g).length, 2)
  const lib = fs.readFileSync("lib/admin/reports.ts", "utf8")
  assert.match(lib, /\.lte\("updated_at", input\.seenUntil\)/)
})
