#!/usr/bin/env node
/**
 * Writes lib/social-proof/downloads.json from the live site on every build:
 * the downloads number that descriptions, llms.txt and the press page state.
 * A number that can't be read, or is lower, changes nothing and never fails
 * the build. The home, pricing and license popup read the live count
 * themselves (lib/social-proof/downloads.ts), so they move on without a deploy.
 */
import { readFileSync, writeFileSync } from "node:fs"

const FEED = "https://macwall.app/api/social-proof"
const path = new URL("../lib/social-proof/downloads.json", import.meta.url)
const current = JSON.parse(readFileSync(path, "utf8"))

try {
  const response = await fetch(FEED, { signal: AbortSignal.timeout(8000) })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const line = String((await response.json()).downloadsLine ?? "")
  const total = Number(line.match(/^([\d,]+)\+ downloads$/)?.[1].replaceAll(",", ""))
  if (!total) throw new Error("no number")
  if (total <= current.total) {
    console.log(`downloads: keeping ${current.total} (site says ${total})`)
  } else {
    const next = { total, asOf: new Date().toISOString().slice(0, 10) }
    writeFileSync(path, `${JSON.stringify(next, null, 2)}\n`)
    console.log(`downloads: ${total}`)
  }
} catch (error) {
  console.warn(
    `downloads: not read (${error instanceof Error ? error.message : error}), keeping ${current.total}`
  )
}
