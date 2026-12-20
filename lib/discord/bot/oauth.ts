import "server-only"

import { discordApplicationId } from "@/lib/discord/bot/config"
import { memberPath } from "@/lib/discord/bot/app-verify"
import { DiscordApiError, discordApi } from "@/lib/discord/bot/rest"

const API = "https://discord.com/api/v10"

/** Developer Portal › OAuth2 › Client Secret. Empty: the check is off. */
export function discordClientSecret(): string | null {
  return process.env.DISCORD_CLIENT_SECRET?.trim() || null
}

/** Signs the state; the same key the member codes use. */
export function verifyStateSecret(): string | null {
  return (
    process.env.DISCORD_MEMBER_CODE_SECRET?.trim() ||
    process.env.CRON_SECRET?.trim() ||
    null
  )
}

function clientAuth(secret: string): string {
  return `Basic ${Buffer.from(`${discordApplicationId()}:${secret}`).toString("base64")}`
}

/**
 * Whose Discord account allowed us, from the one-time `code`. The token is
 * used for that single question, then given back; nothing of it is kept.
 */
export async function discordUserFromCode(
  code: string,
  redirectUri: string
): Promise<string> {
  const secret = discordClientSecret()
  if (!secret) throw new Error("DISCORD_CLIENT_SECRET missing")
  const headers = {
    Authorization: clientAuth(secret),
    "Content-Type": "application/x-www-form-urlencoded",
  }
  const exchange = await fetch(`${API}/oauth2/token`, {
    method: "POST",
    headers,
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    }),
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  })
  if (!exchange.ok) throw new Error(`token exchange → ${exchange.status}`)
  const { access_token: token } = (await exchange.json()) as {
    access_token?: string
  }
  if (!token) throw new Error("token exchange: no token")
  try {
    const me = await fetch(`${API}/users/@me`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    })
    if (!me.ok) throw new Error(`users/@me → ${me.status}`)
    const { id } = (await me.json()) as { id?: string }
    if (!id || !/^\d{5,25}$/.test(id)) throw new Error("users/@me: no id")
    return id
  } finally {
    await fetch(`${API}/oauth2/token/revoke`, {
      method: "POST",
      headers,
      body: new URLSearchParams({ token }),
      signal: AbortSignal.timeout(5_000),
    }).catch(() => undefined)
  }
}

/** True when the account is in the MacWall server now (asked as the bot). */
export async function isGuildMember(discordUserId: string): Promise<boolean> {
  try {
    const member = await discordApi<{ user?: { bot?: boolean } }>(
      memberPath(discordUserId)
    )
    return !member.user?.bot
  } catch (error) {
    if (error instanceof DiscordApiError && error.status === 404) return false
    throw error
  }
}
