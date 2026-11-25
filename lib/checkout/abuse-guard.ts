import "server-only"

import {
  consumePublicQuota,
  consumePublicSubjectQuota,
} from "@/lib/http/public-quota"
import { clientIpFromRequest } from "@/lib/http/rate-limit"

/**
 * Card-testing brakes for /api/checkout/create-session. Bots mint Checkout
 * Sessions and run stolen cards through them (11-09: 26 sessions, ~10 cards
 * each). Both brakes are off until the owner turns them on, so deploying
 * this changes nothing by itself:
 *
 * - CHECKOUT_RATE_LIMIT=on: shared per-IP and per-visitor caps on new
 *   sessions (CHECKOUT_SESSIONS_PER_HOUR, default 20; CHECKOUT_SESSIONS_PER_DAY
 *   per IP, default 60). Hover prefetches count, and mobile carriers share
 *   IPs, so keep these well above one buyer's use.
 * - TURNSTILE_SITE_KEY + TURNSTILE_SECRET_KEY: past CHECKOUT_TURNSTILE_AFTER
 *   sessions an hour from one IP (default 2), the buyer passes a Cloudflare
 *   Turnstile check before another session is made.
 *
 * A quota or Turnstile outage never blocks a real buyer: both fail open.
 */
export type CheckoutGuardConfig = {
  rateLimit: boolean
  perHour: number
  perDay: number
  turnstile: { siteKey: string; secretKey: string; after: number } | null
}

export type CheckoutGuardResult =
  | { ok: true }
  | { ok: false; status: 429; error: string }
  | {
      ok: false
      status: 428
      error: string
      challenge: "turnstile"
      siteKey: string
    }

export const CHECKOUT_RATE_LIMITED_ERROR =
  "Too many checkout attempts. Please try again later."
export const CHECKOUT_CHALLENGE_ERROR =
  "Please confirm you're not a robot, then try again."

function boundedInt(
  raw: string | undefined,
  fallback: number,
  min: number,
  max: number
): number {
  const n = Number.parseInt(raw?.trim() ?? "", 10)
  return Number.isInteger(n) && n >= min && n <= max ? n : fallback
}

export function checkoutGuardConfig(
  env: Record<string, string | undefined>
): CheckoutGuardConfig {
  const siteKey = env.TURNSTILE_SITE_KEY?.trim() || ""
  const secretKey = env.TURNSTILE_SECRET_KEY?.trim() || ""
  return {
    rateLimit: /^(1|on|true|yes)$/i.test(env.CHECKOUT_RATE_LIMIT?.trim() ?? ""),
    perHour: boundedInt(env.CHECKOUT_SESSIONS_PER_HOUR, 20, 1, 1000),
    perDay: boundedInt(env.CHECKOUT_SESSIONS_PER_DAY, 60, 1, 10000),
    turnstile:
      siteKey && secretKey
        ? {
            siteKey,
            secretKey,
            after: boundedInt(env.CHECKOUT_TURNSTILE_AFTER, 2, 0, 1000),
          }
        : null,
  }
}

type QuotaCheck = (
  subject: string,
  operation: string,
  limit: number,
  seconds: 3600 | 86400
) => Promise<boolean>

type TokenCheck = (
  secretKey: string,
  token: string,
  ip: string
) => Promise<boolean>

/**
 * The decision itself, with the quota store and Turnstile passed in so it
 * can be tested without either.
 */
export async function decideCheckoutGuard(args: {
  config: CheckoutGuardConfig
  ip: string
  visitorId: string | null
  turnstileToken: string | null
  consume: QuotaCheck
  verifyToken: TokenCheck
}): Promise<CheckoutGuardResult> {
  const { config, ip, visitorId, turnstileToken, consume, verifyToken } = args
  const allowed = async (
    subject: string,
    operation: string,
    limit: number,
    seconds: 3600 | 86400
  ) => {
    try {
      return await consume(subject, operation, limit, seconds)
    } catch (error) {
      console.error(
        "[checkout-guard] quota_unavailable",
        error instanceof Error ? error.message : "error"
      )
      return true
    }
  }

  if (config.rateLimit) {
    const checks: Array<[string, string, number, 3600 | 86400]> = [
      [ip, "checkout_session_ip_hour", config.perHour, 3600],
      [ip, "checkout_session_ip_day", config.perDay, 86400],
    ]
    if (visitorId) {
      checks.push([
        `visitor:${visitorId}`,
        "checkout_session_visitor_hour",
        config.perHour,
        3600,
      ])
    }
    for (const [subject, operation, limit, seconds] of checks) {
      if (!(await allowed(subject, operation, limit, seconds))) {
        return { ok: false, status: 429, error: CHECKOUT_RATE_LIMITED_ERROR }
      }
    }
  }

  const turnstile = config.turnstile
  if (!turnstile) return { ok: true }
  if (
    turnstile.after > 0 &&
    (await allowed(
      ip,
      "checkout_session_ip_unchallenged",
      turnstile.after,
      3600
    ))
  ) {
    return { ok: true }
  }
  if (turnstileToken) {
    try {
      if (await verifyToken(turnstile.secretKey, turnstileToken, ip)) {
        return { ok: true }
      }
    } catch (error) {
      console.error(
        "[checkout-guard] turnstile_unavailable",
        error instanceof Error ? error.message : "error"
      )
      return { ok: true }
    }
  }
  return {
    ok: false,
    status: 428,
    error: CHECKOUT_CHALLENGE_ERROR,
    challenge: "turnstile",
    siteKey: turnstile.siteKey,
  }
}

const TURNSTILE_VERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify"

/** True for a fresh, valid token; throws when Cloudflare can't be reached. */
export async function verifyTurnstileToken(
  secretKey: string,
  token: string,
  ip: string
): Promise<boolean> {
  if (token.length > 2048) return false
  const body = new URLSearchParams({ secret: secretKey, response: token })
  if (ip && ip !== "unknown") body.set("remoteip", ip)
  const response = await fetch(TURNSTILE_VERIFY_URL, {
    method: "POST",
    body,
    signal: AbortSignal.timeout(5000),
  })
  if (!response.ok) throw new Error(`turnstile_${response.status}`)
  const data = (await response.json()) as { success?: boolean }
  return data.success === true
}

export async function guardCheckoutRequest(args: {
  request: Request
  visitorId: string | null
  turnstileToken: string | null
}): Promise<CheckoutGuardResult> {
  const config = checkoutGuardConfig(process.env)
  if (!config.rateLimit && !config.turnstile) return { ok: true }
  const ip = clientIpFromRequest(args.request)
  return decideCheckoutGuard({
    config,
    ip,
    visitorId: args.visitorId?.trim().slice(0, 64) || null,
    turnstileToken: args.turnstileToken?.trim() || null,
    consume: (subject, operation, limit, seconds) =>
      subject === ip
        ? consumePublicQuota(args.request, operation, limit, seconds)
        : consumePublicSubjectQuota(subject, operation, limit, seconds),
    verifyToken: verifyTurnstileToken,
  })
}
