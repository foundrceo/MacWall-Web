#!/usr/bin/env node
/**
 * Checks the public changelog's hand-kept Mac releases (before 3.0) on every
 * build: dates in order, and no line that names how MacWall works or sells
 * (prices, offers, checkout, website pages, internal names). Stamps
 * lib/changelog/entries.ts. 3.0 and later come from the app's own release
 * notes in R2; website changes are not part of the changelog.
 */
import { readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { dirname, join } from "node:path"

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, "..")

/** Keep in sync with lib/changelog/public-sanitize.ts (plus generator-only ops terms). */
const BLOCKED_PATTERN =
  /\b(14-day\s+money-back|regional\s+pric\w*|per-country|ppp\b|price\s+flash|purchasing.power|datafast|affonso|ahrefs|posthog|analytics|pixel|admin\s*portal|admin\s*panel|admin\b|open.?source|\.env\b|github\b|stripe\b|vercel\b|npm\s*audit|devlog|r2\b|supabase|middleware|proxy\b|diagnostics|sentry|webhook|api\s*key|secret|token|ticket|commit\b|pr\s*#|pull\s*request|ci\/cd|turbopack|webpack|eslint|typescript|refactor|harden|wip\b|todo\b|fixme|hack\b|whop|coupon|conversion\s+codes?|price_data|horizons|license\.md|readme|india|inr|regional\s+discount|charm\s+pricing|india50|india60|local\s+india|india\s+pricing|india\s+visitors|india\s+coupon|india\s+promo|pro\s+now\s+\$|pro\+\s+\$|drop\s+global\s+pro|og\s*apps|legal\s+owner|checkout|paywall|upsell|sale|offers?|\d+%\s*off|discount\w*|pricing|plans\s+page|marketing|seo|homepage|blog|affiliate\w*|refund|social\s+(proof|sharing|preview)|page\s+titles?|tagline|coverflow|chrome|handoff|tickets?|macwallextension|extension|attestation|codecs?|prefs)\b|₹|\$\d+\.\d{2}|sale\s+banner.*(?:india|inr|pricing)|(?:india|inr).*sale\s+banner/i

function isPublicSafe(text) {
  return !BLOCKED_PATTERN.test(text)
}

const curatedPath = join(root, "lib/changelog/curated-releases.ts")
const curatedSource = readFileSync(curatedPath, "utf8")

// Seed leak filter
const itemMatches = curatedSource.matchAll(/items:\s*\[([\s\S]*?)\]/g)
const blockedHits = []

for (const match of itemMatches) {
  const block = match[1]
  const strings = block.matchAll(/"((?:\\.|[^"\\])*)"/g)
  for (const [, text] of strings) {
    if (!isPublicSafe(text)) blockedHits.push(text)
  }
}

if (blockedHits.length > 0) {
  console.error("Blocked internal/sensitive strings in changelog seed:")
  for (const hit of blockedHits) console.error(`  - ${hit}`)
  process.exit(1)
}

const releaseBlocks = [
  ...curatedSource.matchAll(/version:\s*"([^"]+)"[\s\S]*?date:\s*"([^"]+)"/g),
]

function compareSemverAsc(a, b) {
  const partsA = a.split(".").map((part) => Number.parseInt(part, 10))
  const partsB = b.split(".").map((part) => Number.parseInt(part, 10))
  const length = Math.max(partsA.length, partsB.length)
  for (let index = 0; index < length; index += 1) {
    const diff = (partsA[index] ?? 0) - (partsB[index] ?? 0)
    if (diff !== 0) return diff
  }
  return 0
}

const seedReleases = releaseBlocks.map((match) => {
  const version = match[1]
  const date = match[2]
  const time = Date.parse(date)
  if (!Number.isFinite(time)) {
    console.error(`Invalid ISO date for v${version}: ${date}`)
    process.exit(1)
  }
  return { version, date, time }
})

if (seedReleases.length === 0) {
  console.error("No releases found in curated-releases.ts")
  process.exit(1)
}

const oldestFirst = [...seedReleases].sort((a, b) =>
  compareSemverAsc(a.version, b.version)
)

for (let index = 1; index < oldestFirst.length; index += 1) {
  const prev = oldestFirst[index - 1]
  const curr = oldestFirst[index]
  if (curr.time < prev.time) {
    console.error(
      `Changelog dates go backwards: v${prev.version} (${prev.date.slice(0, 10)}) → v${curr.version} (${curr.date.slice(0, 10)})`
    )
    process.exit(1)
  }
}

const generatedAt = new Date().toISOString()
const entriesFile = `/** Auto-stamped — do not edit. */
import {
  CHANGELOG_TOTAL_PUBLIC_ENTRIES,
  curatedChangelogReleases,
} from "@/lib/changelog/curated-releases"

export const CHANGELOG_GENERATED_AT = ${JSON.stringify(generatedAt)}

export const CHANGELOG_TOTAL_ENTRIES = CHANGELOG_TOTAL_PUBLIC_ENTRIES

export const changelogReleases = curatedChangelogReleases
`

writeFileSync(join(root, "lib/changelog/entries.ts"), entriesFile, "utf8")

console.log(`Changelog OK — ${seedReleases.length} hand-kept Mac releases, leak check clean.`)
