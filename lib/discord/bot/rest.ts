import { discordBotToken } from "@/lib/discord/bot/config"

const API = "https://discord.com/api/v10"

/** Interaction webhook paths carry a live token; never log it. */
export function redactPath(path: string): string {
  return path.split("?")[0]!.replace(/(\/webhooks\/\d+\/)[^/]+/, "$1[token]")
}

export class DiscordApiError extends Error {
  readonly status: number
  /** Discord's JSON error code (e.g. 50007 "Cannot send messages to this user"). */
  readonly code: number | null

  constructor(status: number, code: number | null, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

/**
 * One call to Discord's REST API as the bot (or, with `auth: false`, with no
 * token, as interaction webhooks are). A 429 is retried once after Discord's
 * `retry_after`, if that is short.
 */
export async function discordApi<T = unknown>(
  path: string,
  init: { method?: string; body?: unknown; auth?: boolean } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    "User-Agent": "DiscordBot (https://macwall.app, 1.0) MacWallBot",
  }
  if (init.auth !== false) {
    const token = discordBotToken()
    if (!token) throw new DiscordApiError(0, null, "DISCORD_BOT_TOKEN missing")
    headers.Authorization = `Bot ${token}`
  }
  if (init.body !== undefined) headers["Content-Type"] = "application/json"

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const response = await fetch(`${API}${path}`, {
      method: init.method ?? "GET",
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    })
    if (response.status === 429 && attempt === 0) {
      const data = (await response.json().catch(() => ({}))) as {
        retry_after?: number
      }
      const wait = Math.min(Math.max(data.retry_after ?? 1, 0.1), 5)
      await new Promise((resolve) => setTimeout(resolve, wait * 1000))
      continue
    }
    if (response.status === 204) return undefined as T
    const text = await response.text()
    if (!response.ok) {
      let code: number | null = null
      try {
        code = (JSON.parse(text) as { code?: number }).code ?? null
      } catch {
        // not JSON
      }
      throw new DiscordApiError(
        response.status,
        code,
        `Discord ${init.method ?? "GET"} ${redactPath(path)} → ${response.status}: ${text.slice(0, 300)}`
      )
    }
    return (text ? JSON.parse(text) : undefined) as T
  }
  throw new DiscordApiError(429, null, "Discord rate limit")
}
