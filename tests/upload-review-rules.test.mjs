import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import ts from "typescript"

// The module has no imports, so it can be loaded whole.
const source = fs.readFileSync("lib/admin/upload-review-rules.ts", "utf8")
const js = ts.transpileModule(source, {
  compilerOptions: {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
  },
}).outputText
const { REJECTION_REASONS, rejectionNotes, approvalWarnings, sameFileUploads } =
  await import(
  `data:text/javascript;base64,${Buffer.from(js).toString("base64")}`
)

const { ipKeywordFlags } = await (async () => {
  const flagSource = fs.readFileSync("lib/admin/ip-flags.ts", "utf8")
  const flagJs = ts.transpileModule(flagSource, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
    },
  }).outputText
  return import(
    `data:text/javascript;base64,${Buffer.from(flagJs).toString("base64")}`
  )
})()

test("every preset rejection reason tells the uploader something", () => {
  const ids = REJECTION_REASONS.map((r) => r.id)
  for (const id of [
    "too_short",
    "too_large",
    "duplicate",
    "rights_unclear",
    "low_quality",
    "other",
  ]) {
    assert.ok(ids.includes(id), id)
  }
  for (const reason of REJECTION_REASONS) {
    if (reason.id === "other") continue
    assert.equal(rejectionNotes(reason.id, ""), reason.message)
    assert.ok(reason.message.length > 10)
  }
})

test("a rejection with no reason and no note is refused", () => {
  assert.equal(rejectionNotes(null, ""), null)
  assert.equal(rejectionNotes(undefined, "   "), null)
  assert.equal(rejectionNotes("other", ""), null)
  assert.equal(rejectionNotes("made_up", ""), null)
})

test("the moderator's note follows the preset reason", () => {
  assert.equal(
    rejectionNotes("too_short", "  Try a 10 second loop. "),
    "The clip is under 5 seconds, too short to loop well.\n\nTry a 10 second loop."
  )
  assert.equal(rejectionNotes("other", "Wrong video"), "Wrong video")
  assert.equal(rejectionNotes(null, "Just a note"), "Just a note")
})

const clean = {
  category: "Nature",
  rightsBasis: "own_work",
  licenseType: null,
  sourceUrl: null,
  ipFlags: [],
}

test("an ordinary own-work upload has no approval warnings", () => {
  assert.deepEqual(approvalWarnings(clean), [])
})

test("the Iron Man upload filed under Nature as Creative Commons is flagged", () => {
  const warnings = approvalWarnings({
    ...clean,
    rightsBasis: "licensed",
    licenseType: "creative_commons",
    ipFlags: ipKeywordFlags("IRON MAN Successfully Privatized"),
  })
  assert.ok(warnings.some((w) => /no source link/.test(w)))
  assert.ok(warnings.some((w) => /rarely under a free license/.test(w)))
  assert.ok(warnings.some((w) => /Filed under Nature.*Heroes/.test(w)))
})

test("franchise titles declared as own work are flagged", () => {
  for (const [title, category] of [
    ["gossip girl", "Others"],
    ["Cyberpunk Edgerunners", "Anime"],
  ]) {
    const warnings = approvalWarnings({
      ...clean,
      category,
      ipFlags: ipKeywordFlags(title),
    })
    assert.ok(
      warnings.some((w) => /their own work/.test(w)),
      `${title}: ${warnings}`
    )
  }
  // Right category, so no category warning for the anime one.
  const anime = approvalWarnings({
    ...clean,
    category: "Anime",
    ipFlags: ipKeywordFlags("Cyberpunk Edgerunners"),
  })
  assert.ok(!anime.some((w) => /Filed under/.test(w)))
})

test("a free-license claim with a source link is fine", () => {
  assert.deepEqual(
    approvalWarnings({
      ...clean,
      rightsBasis: "licensed",
      licenseType: "free_stock_license",
      sourceUrl: "https://example.test/clip",
    }),
    []
  )
})

test("the same file sent twice by one uploader is flagged", () => {
  const warnings = approvalWarnings({
    ...clean,
    sameFileUploads: [{ status: "approved" }],
  })
  assert.equal(warnings.length, 1)
  assert.match(warnings[0], /exact size and length \(approved\)/)
})

test("rejecting needs a reason on the server, approving checks warnings", () => {
  const uploads = fs.readFileSync("lib/admin/uploads.ts", "utf8")
  assert.match(uploads, /rejection_reason_required/)
  assert.match(uploads, /if \(!confirmWarnings\)/)
  assert.match(uploads, /new ApprovalChecksError\(warnings\)/)
  const approve = fs.readFileSync(
    "app/api/admin/uploads/[id]/approve/route.ts",
    "utf8"
  )
  assert.match(approve, /status: 409/)
})

test("an approved copy outside the listed rows still counts as a duplicate", () => {
  // The Pending view lists only pending rows; the earlier approved copy comes
  // from the whole-table query, the same one approve uses.
  const listed = {
    id: "u2",
    submitterId: "install-a",
    fileSizeBytes: 12_345_678,
    durationSeconds: 12.5,
  }
  const table = [
    { ...listed, status: "pending" },
    { ...listed, id: "u1", status: "approved" },
    { ...listed, id: "u0", status: "rejected" },
    { ...listed, id: "u3", submitterId: "install-b", status: "approved" },
    { ...listed, id: "u4", fileSizeBytes: 1, status: "approved" },
  ]
  const same = sameFileUploads(listed, table)
  assert.deepEqual(
    same.map((u) => u.id),
    ["u1"]
  )
  const warnings = approvalWarnings({
    category: "Nature",
    rightsBasis: "own_work",
    licenseType: null,
    sourceUrl: null,
    ipFlags: [],
    sameFileUploads: same,
  })
  assert.equal(warnings.length, 1)
  assert.match(warnings[0], /approved/)
})

test("the queue and approve read duplicates from the same whole-table query", () => {
  const uploads = fs.readFileSync("lib/admin/uploads.ts", "utf8")
  const list = uploads.slice(
    uploads.indexOf("export async function listCommunityUploads"),
    uploads.indexOf("export async function getCommunityUpload")
  )
  assert.match(list, /loadSameFileCandidates\(/)
  assert.match(uploads, /async function findSameFileUploads[\s\S]*?loadSameFileCandidates\(/)
})

test("a 409 with warnings opens the approve dialog instead of a dead end", () => {
  const data = fs.readFileSync("components/admin/uploads/review-data.ts", "utf8")
  assert.match(data, /res\.status === 409 && warnings\.length/)
  const bar = fs.readFileSync(
    "components/admin/uploads/review-decision-bar.tsx",
    "utf8"
  )
  assert.match(bar, /setServerWarnings\(result\.warnings\)/)
  assert.match(bar, /openDialog\("approve"\)/)
})
