import { NextResponse } from "next/server"

import { DISCORD_GUILD_ID, discordBotToken } from "@/lib/discord/bot/config"
import { giveMemberCode } from "@/lib/discord/bot/give-code"
import { DiscordApiError, discordApi } from "@/lib/discord/bot/rest"
import {
  WELCOME_MARKER_KEY,
  membersToWelcome,
  nextWelcomeMarker,
  parseWelcomeMarker,
  type GuildMember,
} from "@/lib/discord/bot/welcome"
import { appKv } from "@/lib/env/worker-bindings"
import { secretsEqual } from "@/lib/http/secrets"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

/** Every member, 1,000 a page (needs the Server Members intent). */
async function listMembers(): Promise<GuildMember[]> {
  const all: GuildMember[] = []
  let after = "0"
  for (let page = 0; page < 20; page += 1) {
    const batch = await discordApi<(GuildMember & { user: { id: string } })[]>(
      `/guilds/${DISCORD_GUILD_ID}/members?limit=1000&after=${after}`
    )
    all.push(...batch)
    if (batch.length < 1000) break
    after = batch[batch.length - 1]!.user.id
  }
  return all
}

/**
 * Cron (every 5 minutes, on the trigger checkout-recovery already uses) →
 * DM each new MacWall server member a welcome with their personal 10% code.
 * One Discord request when nobody joined. The first run only records "now"
 * (no DMs to existing members). No-op until DISCORD_BOT_TOKEN is set.
 */
export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim()
  const auth = request.headers.get("authorization")?.trim()
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : ""
  if (!cronSecret || !token || !secretsEqual(token, cronSecret)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 })
  }
  if (!discordBotToken()) {
    return NextResponse.json({ ok: true, skipped: "no_bot_token" })
  }
  const kv = await appKv()
  if (!kv) {
    return NextResponse.json({ ok: false, error: "no_kv" }, { status: 500 })
  }

  const marker = parseWelcomeMarker(await kv.get(WELCOME_MARKER_KEY))
  if (!marker) {
    const seeded = { since: new Date().toISOString(), ids: [] }
    await kv.put(WELCOME_MARKER_KEY, JSON.stringify(seeded))
    return NextResponse.json({ ok: true, seeded })
  }

  let members: GuildMember[]
  try {
    members = await listMembers()
  } catch (error) {
    console.error(
      "[cron/discord-welcome] members:",
      error instanceof Error ? error.message : error
    )
    return NextResponse.json({ ok: false, error: "members_failed" }, { status: 502 })
  }

  const fresh = membersToWelcome(members, marker)
  if (fresh.length === 0) return NextResponse.json({ ok: true, welcomed: 0 })

  const done: typeof fresh = []
  const results: Record<string, string> = {}
  for (const member of fresh) {
    try {
      const outcome = await giveMemberCode(kv, member.id, "welcome")
      results[member.id] = outcome.status
    } catch (error) {
      console.error(
        "[cron/discord-welcome] give code:",
        error instanceof Error ? error.message : error
      )
      // A Discord 4xx (deleted account, blocked bot…) won't fix itself: skip
      // this member. Anything else (5xx, rate limit, Stripe, network): stop,
      // and try this member and the rest again next run.
      const permanent =
        error instanceof DiscordApiError &&
        error.status >= 400 &&
        error.status < 500 &&
        error.status !== 429
      if (!permanent) break
      results[member.id] = "skipped"
    }
    done.push(member)
  }

  if (done.length > 0) {
    await kv.put(WELCOME_MARKER_KEY, JSON.stringify(nextWelcomeMarker(marker, done)))
  }
  console.log(`[cron/discord-welcome] welcomed ${done.length}`)
  return NextResponse.json({ ok: true, welcomed: done.length, results })
}
