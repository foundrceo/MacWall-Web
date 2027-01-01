import assert from "node:assert/strict"
import { readFileSync, readdirSync } from "node:fs"
import test from "node:test"
import { recordRetired, retiredImageRedirects } from "../lib/seo/og-retired.mjs"
import config from "../next.config.mjs"

const json = (file) =>
  JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8"))
const manifest = json("../lib/seo/og-manifest.json")
const record = json("../lib/seo/og-retired.json")
const files = new Set(readdirSync(new URL("../public/og", import.meta.url)))
const image = (file) => ({ file })
const [A, B, C] = ["aaaaaaaaaa", "bbbbbbbbbb", "cccccccccc"]

/** Where `path` goes under `rules`: each source is literal but for `:hash(…)`. */
function follow(rules, path) {
  for (const { source, destination } of rules) {
    const [before, hashes, after] = source.split(/:hash\(([^)]+)\)/)
    const hit = hashes
      .split("|")
      .some((hash) => `${before}${hash}${after}` === path)
    if (hit) return destination
  }
  return null
}

test("every retired share image leads to its own page's current image", async () => {
  const rules = (await config.redirects()).filter((rule) =>
    rule.source.startsWith("/og/")
  )
  assert.ok(rules.every((rule) => rule.permanent === false))
  const bySlug = new Map(
    Object.values(manifest).map(({ file }) => [file.split(".")[0], file])
  )
  assert.equal(bySlug.size, Object.keys(manifest).length, "slugs are unique")
  for (const [slug, hashes] of Object.entries(record))
    for (const hash of hashes) {
      assert.ok(!files.has(`${slug}.${hash}.jpg`), "the old file is gone")
      const to = follow(rules, `/og/${slug}.${hash}.jpg`)
      assert.equal(to, bySlug.has(slug) ? `/og/${bySlug.get(slug)}` : null)
      if (to) assert.ok(files.has(to.slice("/og/".length)), to)
    }
  assert.match(
    follow(rules, "/og/download.7b75e88b3d.jpg"),
    /^\/og\/download\./
  )
  // Another page's hash, an unknown hash and every live file: no redirect.
  assert.equal(follow(rules, "/og/pricing.e79f47579f.jpg"), null)
  assert.equal(follow(rules, "/og/wallpapers.7b75e88b3d.jpg"), null)
  assert.equal(follow(rules, "/og/wallpapers.0123456789.jpg"), null)
  for (const { file } of Object.values(manifest))
    assert.equal(follow(rules, `/og/${file}`), null, file)
})

test("the image in use today still resolves after the next two pictures", () => {
  const today = { "/wallpapers": image(`wallpapers.${A}.jpg`) }
  const next = { "/wallpapers": image(`wallpapers.${B}.jpg`) }
  const later = { "/wallpapers": image(`wallpapers.${C}.jpg`) }
  const one = recordRetired({}, [today["/wallpapers"].file], next)
  const two = recordRetired(one, [next["/wallpapers"].file], later)
  assert.deepEqual(two, { wallpapers: [A, B] })
  const rules = retiredImageRedirects(two, later)
  for (const hash of [A, B])
    assert.equal(
      follow(rules, `/og/wallpapers.${hash}.jpg`),
      `/og/wallpapers.${C}.jpg`
    )
})

test("a picture that comes back is served, not redirected", () => {
  const back = { "/wallpapers": image(`wallpapers.${A}.jpg`) }
  const after = recordRetired(
    { wallpapers: [A] },
    [`wallpapers.${B}.jpg`],
    back
  )
  assert.deepEqual(after, { wallpapers: [B] })
  assert.equal(
    follow(
      retiredImageRedirects({ wallpapers: [A, B] }, back),
      `/og/wallpapers.${A}.jpg`
    ),
    null
  )
})

test("a page without an image, and files the generator didn't name, get no rule", () => {
  const pages = { "/download": image(`download.${A}.jpg`) }
  const after = recordRetired({}, [`old-page.${B}.jpg`, "notes.jpg"], pages)
  assert.deepEqual(after, { "old-page": [B] })
  assert.deepEqual(retiredImageRedirects(after, pages), [])
})

test("the generator records what it removes", () => {
  const source = readFileSync(
    new URL("../scripts/generate-og-images.mjs", import.meta.url),
    "utf8"
  )
  assert.match(
    source,
    /unlinkSync\(join\(OUT_DIR, name\)\)\s+removed\.push\(name\)/
  )
  assert.match(source, /recordRetired\([\s\S]+?removed,\s+sorted\s+\)/)
})
