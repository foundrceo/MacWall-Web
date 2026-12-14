import { NextResponse } from "next/server"

import {
  DISCORD_DISCOUNT_CHANNEL_NAME,
  DISCORD_GUILD_ID,
  MEMBER_CODE_COMMAND,
  discordApplicationId,
} from "@/lib/discord/bot/config"
import { memberCodePanel } from "@/lib/discord/bot/messages"
import { discordApi } from "@/lib/discord/bot/rest"
import { secretsEqual } from "@/lib/http/secrets"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/**
 * One-time bot setup, run by hand with the CRON_SECRET: registers the
 * `/discount` command in the MacWall server and, with `?panel=1`, posts the
 * "Get my code" panel in #member-discount.
 */
export async function POST(request: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim()
  const auth = request.headers.get("authorization")?.trim()
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : ""
  if (!cronSecret || !token || !secretsEqual(token, cronSecret)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 })
  }
  const appId = discordApplicationId()
  if (!appId) {
    return NextResponse.json({ ok: false, error: "no_application_id" }, { status: 500 })
  }

  try {
    const commands = await discordApi<{ id: string; name: string }[]>(
      `/applications/${appId}/guilds/${DISCORD_GUILD_ID}/commands`,
      {
        method: "PUT",
        body: [
          {
            name: MEMBER_CODE_COMMAND,
            type: 1,
            description: "Get your personal 10% off MacWall code (sent to your DMs)",
            contexts: [0],
          },
        ],
      }
    )

    let panel: { channelId: string; messageId: string } | null = null
    if (new URL(request.url).searchParams.get("panel") === "1") {
      const channels = await discordApi<{ id: string; name: string; type: number }[]>(
        `/guilds/${DISCORD_GUILD_ID}/channels`
      )
      const channel = channels.find(
        (c) => c.type === 0 && c.name === DISCORD_DISCOUNT_CHANNEL_NAME
      )
      if (!channel) {
        return NextResponse.json({ ok: false, error: "no_discount_channel" }, { status: 404 })
      }
      const message = await discordApi<{ id: string }>(
        `/channels/${channel.id}/messages`,
        { method: "POST", body: memberCodePanel() }
      )
      panel = { channelId: channel.id, messageId: message.id }
    }

    return NextResponse.json({
      ok: true,
      commands: commands.map((c) => c.name),
      panel,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "setup_failed"
    console.error("[discord/setup]", message)
    return NextResponse.json({ ok: false, error: message }, { status: 502 })
  }
}
