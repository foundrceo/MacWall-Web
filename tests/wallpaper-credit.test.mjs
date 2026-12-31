import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"
import { loadClientModule } from "./client-harness.mjs"

const { wallpaperNamedAuthor, wallpaperSourceLabel } = loadClientModule(
  "lib/public-catalog/attribution.ts",
  { modules: { "@/lib/public-catalog/types": {} } }
)
const ORIGINS = [
  "community_upload",
  "macwall_original",
  "licensed_content",
  "legacy_catalog",
  "unknown",
  null,
]

test("a recorded author is shown as written, whatever the origin", () => {
  for (const originType of ORIGINS) {
    const wallpaper = { authorDisplayName: " Jondy ", originType }
    assert.equal(wallpaperNamedAuthor(wallpaper), "Jondy")
    assert.equal(wallpaperSourceLabel(wallpaper), "Jondy")
  }
})

test("without an author nobody is named, and never MacWall", () => {
  for (const originType of ORIGINS)
    for (const authorDisplayName of [null, undefined, "  "]) {
      const wallpaper = { authorDisplayName, originType }
      assert.equal(wallpaperNamedAuthor(wallpaper), null)
      assert.equal(
        wallpaperSourceLabel(wallpaper),
        originType === "community_upload" ? "Community upload" : null
      )
    }
})

test("no public page credits a wallpaper to MacWall from its origin", () => {
  for (const file of [
    "lib/seo/wallpaper-detail-content.ts",
    "lib/seo/wallpaper-json-ld.ts",
    "lib/ai/wallpaper-markdown.ts",
    "lib/public-catalog/attribution.ts",
  ])
    assert.doesNotMatch(fs.readFileSync(file, "utf8"), /macwall_original|made by/, file)
})

test("the policies claim no ownership and don't say who added a wallpaper", () => {
  const page = (slug) =>
    fs
      .readFileSync(`app/(product)/legal/${slug}/page.tsx`, "utf8")
      .replace(/\s+/g, " ")
  assert.match(page("terms"), /claims no ownership of any wallpaper/)
  assert.match(page("dmca"), /claim no ownership of any of them/)
  for (const slug of ["terms", "dmca", "acceptable-use"])
    assert.doesNotMatch(page(slug), /added (itself|by us)|was added by/i, slug)
})

test("the policies describe today's review and removal, no more", () => {
  const files = ["terms", "dmca", "acceptable-use", "security"].map((slug) =>
    fs
      .readFileSync(`app/(product)/legal/${slug}/page.tsx`, "utf8")
      .replace(/\s+/g, " ")
  )
  for (const text of files) {
    assert.doesNotMatch(text, /each reviewed by a person|reviews each one/)
    assert.doesNotMatch(text, /every removal|every moderation decision/)
  }
  assert.match(files[0], /some older catalog wallpapers have no review on record/)
  assert.match(files[0], /ask us to remove it and we will/)
  assert.match(files[0], /it is not automatic/)
})

test("the upload checkbox asks for rights or permission, like the Terms", () => {
  const form = fs
    .readFileSync(
      "app/(product)/upload/_components/upload-form.client.tsx",
      "utf8"
    )
    .replace(/\s+/g, " ")
  assert.match(form, /I have a license or permission to publish it here/)
  assert.doesNotMatch(form, /doesn&apos;t contain third-party/)
})

test("no page says a privacy choice stops the server's purchase messages", () => {
  const page = (slug) =>
    fs
      .readFileSync(`app/(product)/legal/${slug}/page.tsx`, "utf8")
      .replace(/\s+/g, " ")
  assert.doesNotMatch(page("ccpa"), /honor it automatically|opt out of those too/)
  assert.match(page("ccpa"), /do not stop them today/)
  assert.match(page("ccpa"), /sends Meta, TikTok, X and OpenAI a SHA-256 hash/)
  assert.match(page("cookies"), /even with Global Privacy Control on/)
  assert.match(page("privacy"), /Neither stops the purchase messages/)
})
