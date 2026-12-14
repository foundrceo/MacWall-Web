import { NextResponse } from "next/server"

import {
  buildWallpaperDropPayloads,
  nextPostedMarker,
  parsePostedMarker,
  wallpapersReadyToPost,
  webhookUrlWithComponents,
  type NewWallpaper,
} from "@/lib/discord/wallpaper-webhook"
import { appKv } from "@/lib/env/worker-bindings"
import { secretsEqual } from "@/lib/http/secrets"
import {
  MERGED_DUPLICATE_WALLPAPER_IDS,
  REMOVED_WALLPAPER_ID_RULES,
} from "@/lib/public-catalog/redirects"
import { getSupabaseAdmin } from "@/lib/supabase/admin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

/** JSON `{ at, ids }`: the newest posted created_at and the ids posted at it. No TTL. */
const POSTED_MARKER_KEY = "macwall:discord:wallpapers:posted"
const READ_LIMIT = 200
const NEVER_POST = new Set([
  ...Object.keys(REMOVED_WALLPAPER_ID_RULES),
  ...Object.keys(MERGED_DUPLICATE_WALLPAPER_IDS),
])

async function postToDiscord(webhookUrl: string, body: unknown) {
  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
    cache: "no-store",
  })
  if (!response.ok) {
    const text = (await response.text().catch(() => "")).slice(0, 500)
    throw new Error(`Discord HTTP ${response.status}: ${text}`)
  }
}

/**
 * Cron (every 3 hours) → post every newly listed wallpaper to the Discord
 * #wallpaper-drops channel through DISCORD_WALLPAPERS_WEBHOOK_URL, as one clean
 * card per drop listing each wallpaper (name linking to its page, category,
 * quality, loop, creator, a small poster), pinging DISCORD_WALLPAPER_DROPS_ROLE_ID.
 * Covers every way a wallpaper goes live (admin bulk upload, approved app and
 * website submissions): all of them insert a listed `wallpapers` row. A bulk
 * upload is posted as one drop once it has finished landing. The first run
 * only records where the catalog is (no backfill). No-op until the webhook is
 * set. Auth is CRON_SECRET only.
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

  const webhookUrl = process.env.DISCORD_WALLPAPERS_WEBHOOK_URL?.trim()
  if (!webhookUrl) {
    return NextResponse.json({ ok: true, skipped: "no_webhook" })
  }

  const kv = await appKv()
  if (!kv) {
    console.error("[cron/discord-wallpapers] KV unavailable")
    return NextResponse.json({ ok: false, error: "no_kv" }, { status: 500 })
  }

  let marker
  try {
    marker = parsePostedMarker(await kv.get(POSTED_MARKER_KEY))
  } catch (error) {
    console.error(
      "[cron/discord-wallpapers] marker read failed:",
      error instanceof Error ? error.message : error
    )
    return NextResponse.json(
      { ok: false, error: "marker_read_failed" },
      { status: 502 }
    )
  }

  let query = getSupabaseAdmin()
    .from("wallpapers")
    .select(
      "id,name,category,thumb_key,author_display_name,resolution,duration_seconds,file_size_bytes,created_at"
    )
    .eq("is_publicly_listed", true)
  query = marker
    ? query.gte("created_at", marker.at).order("created_at", { ascending: true })
    : query.order("created_at", { ascending: false })
  const { data, error } = await query.limit(marker ? READ_LIMIT : 1)
  if (error) {
    console.error("[cron/discord-wallpapers] read failed:", error.message)
    return NextResponse.json(
      { ok: false, error: "read_failed" },
      { status: 502 }
    )
  }
  const rows = ((data ?? []) as NewWallpaper[]).filter(
    (row) => !NEVER_POST.has(row.id) && row.thumb_key?.trim()
  )

  if (!marker) {
    // First run: remember the newest wallpaper, post nothing.
    const seeded = nextPostedMarker(null, rows) ?? {
      at: new Date().toISOString(),
      ids: [],
    }
    await kv.put(POSTED_MARKER_KEY, JSON.stringify(seeded))
    return NextResponse.json({ ok: true, seeded })
  }

  const ready = wallpapersReadyToPost(rows, marker, Date.now())
  if (ready.length === 0) {
    return NextResponse.json({ ok: true, posted: 0 })
  }

  const payloads = buildWallpaperDropPayloads(ready, {
    roleId: process.env.DISCORD_WALLPAPER_DROPS_ROLE_ID,
  })
  let sent = 0
  let failure: string | null = null
  for (const payload of payloads) {
    try {
      await postToDiscord(webhookUrlWithComponents(webhookUrl), payload)
      sent += 1
    } catch (error) {
      failure = error instanceof Error ? error.message : "webhook_failed"
      break
    }
  }
  if (sent === 0) {
    console.error("[cron/discord-wallpapers] webhook failed:", failure)
    return NextResponse.json(
      { ok: false, error: failure ?? "webhook_failed" },
      { status: 502 }
    )
  }

  // Part of the drop is in the channel: never post it again, even if a later
  // message of it failed.
  try {
    await kv.put(
      POSTED_MARKER_KEY,
      JSON.stringify(nextPostedMarker(marker, ready))
    )
  } catch (error) {
    console.error(
      "[cron/discord-wallpapers] posted but marker not saved:",
      error instanceof Error ? error.message : error
    )
    return NextResponse.json(
      { ok: false, error: "marker_write_failed", posted: ready.length },
      { status: 500 }
    )
  }

  if (failure) {
    console.error(
      `[cron/discord-wallpapers] drop cut short after ${sent}/${payloads.length} messages:`,
      failure
    )
  }
  console.log(`[cron/discord-wallpapers] posted ${ready.length} wallpaper(s)`)
  return NextResponse.json({
    ok: !failure,
    posted: ready.map((row) => row.id),
    messages: sent,
  })
}
