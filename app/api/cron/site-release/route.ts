import { revalidatePath } from "next/cache"
import { NextResponse } from "next/server"

import { getChangelogPageData } from "@/lib/changelog/get-changelog-releases"
import { appKv } from "@/lib/env/worker-bindings"
import { secretsEqual } from "@/lib/http/secrets"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

/** The version the cached pages were last refreshed for. */
const SITE_VERSION_KEY = "macwall:site:release-version"

/** The pages that name the released version or list its notes. */
const RELEASE_PATHS = ["/", "/tiktok", "/download", "/changelog"] as const

/**
 * Cron (every 10 minutes) → when a new MacWall version is live, re-render the
 * pages that name it, so the ribbon and /download follow a release within
 * minutes instead of at their next hourly refresh. Most runs find nothing new
 * and write nothing. Auth is CRON_SECRET only.
 */
export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim()
  if (!cronSecret) {
    return NextResponse.json(
      { ok: false, error: "missing_cron_secret" },
      { status: 500 }
    )
  }
  const auth = request.headers.get("authorization")?.trim()
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : ""
  if (!token || !secretsEqual(token, cronSecret)) {
    return NextResponse.json(
      { ok: false, error: "unauthorized" },
      { status: 401 }
    )
  }

  const kv = await appKv()
  // Without the marker every run would re-render; the hourly refresh covers it.
  if (!kv) return NextResponse.json({ ok: true, skipped: "no_kv" })

  const { updaterVersion } = await getChangelogPageData()
  if (!updaterVersion) {
    return NextResponse.json({ ok: true, skipped: "no_live_version" })
  }

  try {
    const shown = (await kv.get(SITE_VERSION_KEY))?.trim() || null
    if (shown === updaterVersion) {
      return NextResponse.json({ ok: true, version: updaterVersion })
    }
    for (const path of RELEASE_PATHS) revalidatePath(path)
    await kv.put(SITE_VERSION_KEY, updaterVersion)
    console.log(`[cron/site-release] pages refreshed for ${updaterVersion}`)
    return NextResponse.json({
      ok: true,
      version: updaterVersion,
      previous: shown,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "refresh_failed"
    console.error("[cron/site-release]", message)
    return NextResponse.json({ ok: false, error: message }, { status: 502 })
  }
}
