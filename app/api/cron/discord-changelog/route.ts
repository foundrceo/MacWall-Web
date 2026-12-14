import { NextResponse } from "next/server"

import { getChangelogPageData } from "@/lib/changelog/get-changelog-releases"
import {
  buildChangelogWebhookPayload,
  isNewerVersion,
} from "@/lib/discord/changelog-webhook"
import { appKv } from "@/lib/env/worker-bindings"
import { secretsEqual } from "@/lib/http/secrets"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

/** The last app version posted to Discord. No TTL: it must never expire. */
const POSTED_VERSION_KEY = "macwall:discord:changelog:posted-version"

/**
 * Cron (every 10 minutes) → post a new MacWall version to the Discord
 * #announcements channel through DISCORD_ANNOUNCEMENTS_WEBHOOK_URL. Uses the same
 * sanitized release data as /changelog, never the raw feed. The posted
 * version lives in KV and is written only after Discord accepts the post; on
 * the first run only the latest version goes out (no backfill). No-op until
 * the webhook is set. Auth is CRON_SECRET only.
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

  const webhookUrl = process.env.DISCORD_ANNOUNCEMENTS_WEBHOOK_URL?.trim()
  if (!webhookUrl) {
    return NextResponse.json({ ok: true, skipped: "no_webhook" })
  }

  const kv = await appKv()
  if (!kv) {
    // Without the marker every run would post again.
    console.error("[cron/discord-changelog] KV unavailable")
    return NextResponse.json({ ok: false, error: "no_kv" }, { status: 500 })
  }

  const data = await getChangelogPageData()
  // Only the live updater's version counts: if R2 can't be read, the list
  // falls back to old hand-kept releases, which must never be posted.
  const version = data.updaterVersion
  const release = version
    ? data.releases.find((entry) => entry.version === version)
    : undefined
  if (!version || !release) {
    console.warn("[cron/discord-changelog] skipped: live version unreadable")
    return NextResponse.json({ ok: true, skipped: "no_live_version" })
  }

  let posted: string | null
  try {
    posted = (await kv.get(POSTED_VERSION_KEY))?.trim() || null
  } catch (error) {
    console.error(
      "[cron/discord-changelog] marker read failed:",
      error instanceof Error ? error.message : error
    )
    return NextResponse.json(
      { ok: false, error: "marker_read_failed" },
      { status: 502 }
    )
  }
  if (posted && !isNewerVersion(version, posted)) {
    return NextResponse.json({ ok: true, skipped: "already_posted", version })
  }

  const payload = buildChangelogWebhookPayload(release, {
    roleId: process.env.DISCORD_UPDATES_ROLE_ID,
  })

  let response: Response
  try {
    response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
      cache: "no-store",
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "webhook_failed"
    console.error("[cron/discord-changelog] webhook failed:", message)
    return NextResponse.json({ ok: false, error: message }, { status: 502 })
  }
  if (!response.ok) {
    const body = (await response.text().catch(() => "")).slice(0, 500)
    console.error(
      `[cron/discord-changelog] Discord HTTP ${response.status}: ${body}`
    )
    return NextResponse.json(
      { ok: false, status: response.status, version },
      { status: 502 }
    )
  }

  try {
    await kv.put(POSTED_VERSION_KEY, version)
  } catch (error) {
    // The post went out; the next run may repeat it. Say so loudly.
    console.error(
      "[cron/discord-changelog] posted but marker not saved:",
      error instanceof Error ? error.message : error
    )
    return NextResponse.json(
      { ok: false, error: "marker_write_failed", version },
      { status: 500 }
    )
  }

  console.log(`[cron/discord-changelog] posted MacWall ${version}`)
  return NextResponse.json({ ok: true, posted: version, previous: posted })
}
