import { after, NextResponse } from "next/server"

import {
  DISCORD_GUILD_ID,
  MEMBER_CODE_BUTTON_ID,
  MEMBER_CODE_COMMAND,
  discordApplicationId,
  discordPublicKey,
} from "@/lib/discord/bot/config"
import { giveMemberCode } from "@/lib/discord/bot/give-code"
import { EPHEMERAL, memberCodeReply } from "@/lib/discord/bot/messages"
import { discordApi } from "@/lib/discord/bot/rest"
import { verifyDiscordSignature } from "@/lib/discord/bot/verify"
import { appKv } from "@/lib/env/worker-bindings"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 30

const PING = 1
const APPLICATION_COMMAND = 2
const MESSAGE_COMPONENT = 3
const PONG = 1
const DEFERRED_CHANNEL_MESSAGE = 5
const CHANNEL_MESSAGE = 4

type Interaction = {
  type: number
  application_id?: string
  token: string
  guild_id?: string
  data?: { name?: string; custom_id?: string }
  member?: { user?: { id: string; bot?: boolean } }
  user?: { id: string; bot?: boolean }
}

function privateReply(content: string) {
  return NextResponse.json({
    type: CHANNEL_MESSAGE,
    data: { content, flags: EPHEMERAL, allowed_mentions: { parse: [] } },
  })
}

/**
 * The MacWall bot's Interactions Endpoint (Developer Portal › General
 * Information): Discord POSTs every button press and slash command here,
 * signed. "Get my code" / `/discount` answer at once with a private
 * "thinking…", then issue the code, DM it, and fill in the private reply.
 */
export async function POST(request: Request) {
  const body = await request.text()
  const valid = await verifyDiscordSignature({
    publicKeyHex: discordPublicKey(),
    signatureHex: request.headers.get("x-signature-ed25519"),
    timestamp: request.headers.get("x-signature-timestamp"),
    body,
  })
  if (!valid) {
    return new NextResponse("invalid request signature", { status: 401 })
  }

  let interaction: Interaction
  try {
    interaction = JSON.parse(body) as Interaction
  } catch {
    return new NextResponse("bad request", { status: 400 })
  }

  if (interaction.type === PING) return NextResponse.json({ type: PONG })

  const wantsCode =
    (interaction.type === APPLICATION_COMMAND &&
      interaction.data?.name === MEMBER_CODE_COMMAND) ||
    (interaction.type === MESSAGE_COMPONENT &&
      interaction.data?.custom_id === MEMBER_CODE_BUTTON_ID)
  if (!wantsCode) return privateReply("That isn't something I can do yet.")

  const user = interaction.member?.user ?? interaction.user
  if (!user || user.bot) return privateReply("That isn't something I can do yet.")
  // Codes are for members of the MacWall server only.
  if (interaction.guild_id !== DISCORD_GUILD_ID) {
    return privateReply(
      "Member codes are given inside the MacWall server: https://discord.gg/EbYkKAhWsG"
    )
  }

  const kv = await appKv()
  if (!kv) {
    console.error("[discord/interactions] KV unavailable")
    return privateReply("Something went wrong on our side. Please try again in a minute.")
  }

  after(async () => {
    let reply
    try {
      reply = memberCodeReply(await giveMemberCode(kv, user.id, "request"))
    } catch (error) {
      console.error(
        "[discord/interactions] member code failed:",
        error instanceof Error ? error.message : error
      )
      reply = memberCodeReply({ status: "error" })
    }
    try {
      await discordApi(
        `/webhooks/${interaction.application_id ?? discordApplicationId()}/${interaction.token}/messages/@original`,
        { method: "PATCH", body: reply, auth: false }
      )
    } catch (error) {
      console.error(
        "[discord/interactions] reply failed:",
        error instanceof Error ? error.message : error
      )
    }
  })

  return NextResponse.json({
    type: DEFERRED_CHANNEL_MESSAGE,
    data: { flags: EPHEMERAL },
  })
}
