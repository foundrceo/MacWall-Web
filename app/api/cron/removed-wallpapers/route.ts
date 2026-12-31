import { NextResponse } from "next/server"

import {
  expireWallpaperPages,
  removalBatch,
  removalLogIds,
  REMOVAL_LOG_LIMIT,
  REMOVAL_RETRY_MS,
  stillRemoved,
} from "@/lib/admin/removed-wallpapers"
import { secretsEqual } from "@/lib/http/secrets"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

/**
 * Cron (every 5 minutes) → ask again for the pages of recently removed
 * wallpapers to be expired. The removal already did, but a Cloudflare location
 * can read the old catalog for a while after, or be rebuilding the page at
 * that moment, and would then keep the old page for 7 days.
 *
 * Best effort: it makes that less likely to last, and promises no time. A
 * missed run is made up by the next one inside the window. Runs may overlap;
 * expiring a page twice is harmless. It only reads the database, and sends one
 * combined purge a run (Cloudflare allows 5 a minute). Auth is CRON_SECRET.
 */
export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim()
  const auth = request.headers.get("authorization")?.trim()
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : ""
  if (!cronSecret || !token || !secretsEqual(token, cronSecret)) {
    return NextResponse.json(
      { ok: false, error: "unauthorized" },
      { status: 401 }
    )
  }

  try {
    const { ids, more } = await removalLogIds(
      new Date(Date.now() - REMOVAL_RETRY_MS)
    )
    if (more) {
      console.error(
        `[cron/removed-wallpapers] over ${REMOVAL_LOG_LIMIT} removals logged: the oldest are not repeated`
      )
    }
    const batch = removalBatch(ids)
    const waiting = new Set(ids).size - batch.length
    if (waiting > 0) {
      console.warn(`[cron/removed-wallpapers] ${waiting} left to chance`)
    }
    const wallpapers = await stillRemoved(batch)

    let failed = 0
    for (const wallpaper of wallpapers) {
      try {
        expireWallpaperPages(wallpaper)
      } catch (error) {
        failed += 1
        console.error("[cron/removed-wallpapers]", wallpaper.id, error)
      }
    }
    return NextResponse.json(
      { ok: failed === 0, requested: wallpapers.length - failed, failed },
      { status: failed === 0 ? 200 : 502 }
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : "lookup_failed"
    console.error("[cron/removed-wallpapers]", message)
    return NextResponse.json({ ok: false, error: message }, { status: 502 })
  }
}
