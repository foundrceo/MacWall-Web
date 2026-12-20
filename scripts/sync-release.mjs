#!/usr/bin/env node
/**
 * Writes lib/release/current-release.json from the live updater feed on every
 * build: the version, ship date and headline that pages and structured data
 * state. A feed that can't be read, or is older, changes nothing and never
 * fails the build. The home, download and changelog pages read the live feed
 * themselves (lib/release/current-release.ts), so they follow a release
 * without a deploy.
 */
import { readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import {
  compareVersions,
  highlightsFromNotes,
  releaseHeadline,
} from "../lib/release/headline.ts"

const FEED = "https://macwall.app/api/installers/releases/version.json"
const path = join(
  dirname(fileURLToPath(import.meta.url)),
  "../lib/release/current-release.json"
)
const current = JSON.parse(readFileSync(path, "utf8"))

try {
  const response = await fetch(FEED, { signal: AbortSignal.timeout(8000) })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const feed = await response.json()
  const version = String(feed.version ?? "").trim()
  if (!/^\d+(\.\d+){1,2}$/.test(version)) throw new Error("no version")
  if (compareVersions(version, current.version) < 0) {
    console.log(`release: keeping ${current.version} (feed says ${version})`)
  } else {
    const shipped = Date.parse(feed.date ?? "")
    const next = {
      version,
      dateIso: Number.isFinite(shipped)
        ? new Date(shipped).toISOString().slice(0, 10)
        : version === current.version
          ? current.dateIso
          : new Date().toISOString().slice(0, 10),
      headline:
        releaseHeadline(highlightsFromNotes(String(feed.notes ?? ""))) ??
        (version === current.version ? current.headline : null),
    }
    writeFileSync(path, `${JSON.stringify(next, null, 2)}\n`)
    console.log(`release: MacWall ${next.version} (${next.dateIso})`)
  }
} catch (error) {
  console.warn(
    `release: feed not read (${error instanceof Error ? error.message : error}), keeping ${current.version}`
  )
}
