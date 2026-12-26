#!/usr/bin/env node
/**
 * Checks a batch of catalog wallpapers before their pages go out: files that
 * exist, no copies, enough detail for a page of its own, and rights cleared.
 * Read-only, with the public anon key, the same reads the site makes.
 *
 * Usage:
 *   npm run catalog:check -- --since=2026-12-20   wallpapers added since then
 *   npm run catalog:check                         the whole catalog
 *
 *   --no-posters   skip downloading posters (no copy check by picture)
 *   --details=N    lines printed per check (default 15, 0 = all)
 *
 * Exits 1 when something in the batch should stop it: a missing file, a
 * repeated name or picture, or rights that aren't attested. The whole catalog
 * holds older wallpapers without attested rights, so without `--since` those
 * are only counted.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { createJiti } from "jiti"
import sharp from "sharp"
import {
  differenceHash,
  repeatedNames,
  repeats,
  rowProblems,
  similarPosters,
} from "./lib-catalog-check.mjs"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
// Site modules, loaded as TypeScript with the project's `@/` alias.
const jiti = createJiti(import.meta.url, { alias: { "@": root } })
const { isIndexableWallpaper } = await jiti.import(
  join(root, "lib/seo/wallpaper-detail-content.ts")
)

const flag = (name) =>
  process.argv.find((arg) => arg.startsWith(`--${name}=`))?.split("=")[1]
const since = flag("since")
const details = Number(flag("details") ?? 15) || Infinity
const withPosters = !process.argv.includes("--no-posters")
if (since && Number.isNaN(Date.parse(since))) {
  console.error(`--since=${since} is not a date.`)
  process.exit(1)
}

const envFile = join(root, ".env")
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"\n]*)"?\s*$/)
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2]
  }
}
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "")
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const cdn = (
  process.env.NEXT_PUBLIC_R2_PUBLIC_BASE_URL?.trim() ||
  "https://cdn.macwall.app"
).replace(/\/$/, "")
if (!supabaseUrl || !anonKey) {
  console.error(
    "NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are required."
  )
  process.exit(1)
}

async function catalogRows() {
  const rows = []
  for (;;) {
    const params = new URLSearchParams({
      select:
        "id,name,category,tags,resolution,duration_seconds,file_size_bytes,video_key,thumb_key,created_at,rights_status",
      order: "id.asc",
      limit: "1000",
      offset: String(rows.length),
    })
    const res = await fetch(`${supabaseUrl}/rest/v1/wallpapers?${params}`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
    })
    if (!res.ok) throw new Error(`catalog read failed: HTTP ${res.status}`)
    const page = await res.json()
    rows.push(...page)
    if (page.length < 1000) return rows
  }
}

/** Runs `work` over `items`, a few at a time. */
async function each(items, work, parallel = 40) {
  const queue = [...items]
  await Promise.all(
    Array.from({ length: parallel }, async () => {
      while (queue.length) await work(queue.shift())
    })
  )
}

const fileUrl = (key) => `${cdn}/${key.replace(/^\//, "")}`

const all = await catalogRows()
const batch = since
  ? all.filter((row) => Date.parse(row.created_at) >= Date.parse(since))
  : all
console.log(
  `${batch.length} of ${all.length} wallpapers${since ? `, added since ${since}` : ""}\n`
)

let failed = false
function report(title, lines, { blocking }) {
  if (blocking && lines.length) failed = true
  console.log(
    `${lines.length === 0 ? "ok  " : blocking ? "FAIL" : "note"}  ${title}: ${lines.length}`
  )
  for (const line of lines.slice(0, details)) console.log(`        ${line}`)
  if (lines.length > details)
    console.log(`        … ${lines.length - details} more (--details=0)`)
}

const label = (row) => `${row.name} (${row.id})`
const blocking = []
const notes = []
let uncleared = 0
for (const row of batch) {
  for (const problem of rowProblems(row)) {
    const isRights = problem.text.startsWith("rights")
    if (isRights) uncleared += 1
    if (isRights && !since) continue
    ;(problem.blocking ? blocking : notes).push(
      `${label(row)}: ${problem.text}`
    )
  }
}
report("Details that must be fixed", blocking, { blocking: true })
report("Details worth adding", notes, { blocking: false })

const names = (group) => group.map(label).join(" = ")
report("Same name", repeatedNames(batch, all).map(names), {
  blocking: Boolean(since),
})
const batchIds = new Set(batch.map((row) => row.id))
report(
  "Same video file",
  repeats(all, (row) => row.video_key)
    .filter((group) => group.some((row) => batchIds.has(row.id)))
    .map(names),
  { blocking: true }
)

// Fingerprints are kept between runs: a poster never changes under its key.
const cacheFile = join(root, "node_modules/.cache/catalog-posters.json")
const known = existsSync(cacheFile)
  ? JSON.parse(readFileSync(cacheFile, "utf8"))
  : {}
const missing = []
const unread = []

async function checkFile(row, key) {
  const res = await fetch(fileUrl(key), { method: "HEAD" }).catch(() => null)
  if (!res?.ok)
    missing.push(`${label(row)}: ${key} ${res?.status ?? "no answer"}`)
}

async function readPoster(row) {
  try {
    const res = await fetch(fileUrl(row.thumb_key))
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const grey = await sharp(Buffer.from(await res.arrayBuffer()))
      .greyscale()
      .resize(17, 16, { fit: "fill" })
      .raw()
      .toBuffer()
    known[row.thumb_key] = differenceHash(grey).toString(16)
  } catch (error) {
    unread.push(`${label(row)}: ${row.thumb_key} ${error.message}`)
  }
}

const newPosters = withPosters
  ? all.filter((row) => row.thumb_key && !known[row.thumb_key])
  : []
await each(
  [
    ...batch.flatMap((row) =>
      [row.video_key, row.thumb_key]
        .filter(Boolean)
        .map((key) => () => checkFile(row, key))
    ),
    ...newPosters.map((row) => () => readPoster(row)),
  ],
  (job) => job()
)
report("Missing files", missing, { blocking: true })

if (withPosters) {
  mkdirSync(dirname(cacheFile), { recursive: true })
  writeFileSync(cacheFile, JSON.stringify(known))
  const byId = new Map(all.map((row) => [row.id, row]))
  const hashes = new Map(
    all
      .filter((row) => known[row.thumb_key])
      .map((row) => [row.id, BigInt(`0x${known[row.thumb_key]}`)])
  )
  report("Posters that couldn't be read", unread, { blocking: false })
  report(
    "Pictures that look the same",
    similarPosters(batch, hashes).map(
      ({ a, b, distance }) =>
        `${label(byId.get(a))} ~ ${label(byId.get(b))}, ${distance} of 256 bits apart`
    ),
    { blocking: Boolean(since) }
  )
}

const indexable = batch.filter((row) => isIndexableWallpaper(row)).length
console.log(
  `\n${indexable} would be indexed, ${batch.length - indexable} held back by the site's own rules.`
)
console.log(
  `${batch.length - uncleared} have attested rights, ${uncleared} don't.`
)
process.exit(failed ? 1 : 0)
