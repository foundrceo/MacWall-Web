import {
  DISCORD_GUILD_ID,
  discordApplicationId,
} from "@/lib/discord/bot/config"

/**
 * "I've joined" in the Mac app: the app opens `/api/discord/verify` in the
 * system's sign-in window, Discord asks the person to allow `identify` (who
 * they are, not which servers they are in), the bot looks that one account up
 * in the MacWall server, and the answer goes back to the app on its own URL
 * scheme, with the member's code.
 */

export const VERIFY_CALLBACK_PATH = "/api/discord/verify/callback"
export const VERIFY_COOKIE = "mw_discord_verify"
/** Long enough to sign in to Discord first. */
export const VERIFY_TTL_MS = 15 * 60 * 1000

/** The shipping app and the owner's Debug build; nothing else gets a code. */
const APP_SCHEMES = ["macwall", "macwall-dev"] as const
export type AppScheme = (typeof APP_SCHEMES)[number]

export function appScheme(raw: string | null): AppScheme | null {
  return APP_SCHEMES.find((scheme) => scheme === raw) ?? null
}

/** The app's own random value, handed back so it knows the answer is its. */
export function isRequestId(raw: string | null): raw is string {
  return !!raw && /^[A-Za-z0-9-]{16,64}$/.test(raw)
}

export type VerifyState = {
  scheme: AppScheme
  request: string
  /** Also in a cookie: the answer counts only in the window that asked. */
  nonce: string
  expiresAt: number
}

const encoder = new TextEncoder()

async function hmac(text: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  )
  const digest = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(`discord-verify:${text}`)
  )
  return Buffer.from(digest).toString("base64url")
}

function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let difference = 0
  for (let i = 0; i < a.length; i += 1)
    difference |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return difference === 0
}

export async function signState(
  state: VerifyState,
  secret: string
): Promise<string> {
  const body = Buffer.from(JSON.stringify(state)).toString("base64url")
  return `${body}.${await hmac(body, secret)}`
}

/** The state we signed, still fresh; null for anything else. */
export async function readState(
  raw: string | null,
  secret: string,
  now: number
): Promise<VerifyState | null> {
  const [body, signature, extra] = (raw ?? "").split(".")
  if (!body || !signature || extra !== undefined) return null
  if (!sameText(signature, await hmac(body, secret))) return null
  try {
    const value = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8")
    ) as Partial<VerifyState>
    const scheme = appScheme(value.scheme ?? null)
    if (
      !scheme ||
      !isRequestId(value.request ?? null) ||
      typeof value.nonce !== "string" ||
      typeof value.expiresAt !== "number" ||
      now >= value.expiresAt
    ) {
      return null
    }
    return {
      scheme,
      request: value.request!,
      nonce: value.nonce,
      expiresAt: value.expiresAt,
    }
  } catch {
    return null
  }
}

/** The address registered with Discord, whatever host answered; a local run
 * uses its own. */
export function verifyOrigin(url: URL): string {
  return url.hostname === "localhost" ? url.origin : "https://macwall.app"
}

export function callbackUrl(origin: string): string {
  return `${origin}${VERIFY_CALLBACK_PATH}`
}

export function authorizeUrl(origin: string, state: string): string {
  const url = new URL("https://discord.com/oauth2/authorize")
  url.searchParams.set("client_id", discordApplicationId())
  url.searchParams.set("redirect_uri", callbackUrl(origin))
  url.searchParams.set("response_type", "code")
  url.searchParams.set("scope", "identify")
  url.searchParams.set("state", state)
  // Someone who allowed it before isn't asked again.
  url.searchParams.set("prompt", "none")
  return url.toString()
}

export type VerifyResult =
  | { result: "member"; code: string; expiresAt: number }
  | { result: "not_member" }
  | { result: "wait"; retryAt: number }
  | { result: "cancelled" }
  | { result: "error" }

/** The link that takes the answer back to the app (times in seconds). */
export function appResultUrl(
  scheme: AppScheme,
  request: string,
  answer: VerifyResult
): string {
  const query = new URLSearchParams({ result: answer.result, request })
  if (answer.result === "member") {
    query.set("code", answer.code)
    query.set("expires", String(Math.floor(answer.expiresAt / 1000)))
  }
  if (answer.result === "wait")
    query.set("retry", String(Math.floor(answer.retryAt / 1000)))
  return `${scheme}://discord-member?${query.toString()}`
}

export function memberPath(discordUserId: string): string {
  return `/guilds/${DISCORD_GUILD_ID}/members/${encodeURIComponent(discordUserId)}`
}
