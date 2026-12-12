import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import ts from "typescript"

// lib/support/shared.ts has no imports, so it can be loaded whole.
const source = fs.readFileSync("lib/support/shared.ts", "utf8")
const js = ts.transpileModule(source, {
  compilerOptions: {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
  },
}).outputText
const {
  WALLPAPER_REPORT_REASONS,
  parseWallpaperReport,
  buildWallpaperReportMessage,
} = await import(
  `data:text/javascript;base64,${Buffer.from(js).toString("base64")}`
)

const wallpaper = {
  id: "b2a76966-0000-4000-8000-000000000000",
  name: "Captain America Shield Glow",
  category: "Heroes",
}

test("the form offers the reasons people report", () => {
  assert.deepEqual(
    WALLPAPER_REPORT_REASONS.map((r) => r.id),
    ["wrong_video", "low_quality", "upside_down", "copyright", "other"]
  )
})

test("a report without a reason is refused", () => {
  assert.deepEqual(parseWallpaperReport({}), {
    ok: false,
    error: "reason_required",
  })
  assert.deepEqual(parseWallpaperReport({ reason: "nonsense" }), {
    ok: false,
    error: "reason_required",
  })
})

test("'something else' and copyright need a few words", () => {
  for (const reason of ["other", "copyright"]) {
    assert.deepEqual(parseWallpaperReport({ reason, details: "   " }), {
      ok: false,
      error: "details_required",
    })
  }
  assert.equal(parseWallpaperReport({ reason: "upside_down" }).ok, true)
})

test("a bad email is refused, a missing one is fine", () => {
  assert.deepEqual(
    parseWallpaperReport({ reason: "low_quality", email: "not-an-email" }),
    { ok: false, error: "invalid_email" }
  )
  const ok = parseWallpaperReport({
    reason: "low_quality",
    email: " Someone@Example.TEST ",
    details: "x".repeat(5000),
  })
  assert.equal(ok.ok, true)
  assert.equal(ok.report.email, "someone@example.test")
  assert.equal(ok.report.details.length, 1000)
})

test("the inbox message always says what's wrong", () => {
  const { report } = parseWallpaperReport({
    reason: "upside_down",
    details: "Plays rotated on my MacBook Air.",
    email: "someone@example.test",
  })
  const message = buildWallpaperReportMessage(
    wallpaper,
    "https://macwall.app/wallpapers/heroes/captain-america",
    report
  )
  assert.match(message, /What's wrong: Upside down or rotated/)
  assert.match(message, /ID: b2a76966-/)
  assert.match(message, /Plays rotated on my MacBook Air\./)
  assert.match(message, /Reply to: someone@example\.test/)
  assert.doesNotMatch(message, /What's wrong: *\n/)
})

test("the detail page uses the form, not a mailto", () => {
  const dir = "app/(product)/wallpaper/[category]/[slug]"
  const detail = [
    `${dir}/page.tsx`,
    `${dir}/_components/detail-hero.tsx`,
    `${dir}/_components/detail-body.tsx`,
  ]
    .map((file) => fs.readFileSync(file, "utf8"))
    .join("\n")
  assert.match(detail, /<ReportButton/)
  assert.doesNotMatch(detail, /mailto:/)
  const button = fs.readFileSync(
    "components/detail/report-button.client.tsx",
    "utf8"
  )
  assert.match(button, /fetch\("\/api\/wallpapers\/report"/)
  assert.doesNotMatch(button, /mailto:/)
  const route = fs.readFileSync("app/api/wallpapers/report/route.ts", "utf8")
  assert.match(route, /parseWallpaperReport\(body\)/)
  assert.match(route, /consumePublicQuota\(/)
  assert.match(route, /createSupportTicket\(/)
})
