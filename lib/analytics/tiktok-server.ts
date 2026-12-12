import "server-only"

import { resolveTikTokPixelId } from "@/lib/analytics/tiktok-config"
import {
  hashTikTokEmail,
  hashTikTokExternalId,
  hashTikTokPhone,
} from "@/lib/analytics/tiktok-hash"
import {
  macwallProProperties,
  type TikTokTrackEvent,
} from "@/lib/analytics/tiktok-shared"

function resolveTikTokEventsApiAccessToken(): string | undefined {
  const token = process.env.TIKTOK_EVENTS_API_ACCESS_TOKEN?.trim()
  return token && token.length > 0 ? token : undefined
}

function resolveTikTokTestEventCode(): string | undefined {
  const code = process.env.TIKTOK_EVENTS_API_TEST_EVENT_CODE?.trim()
  return code && code.length > 0 ? code : undefined
}

const TIKTOK_TIMEOUT_MS = 8_000

/** TikTok Events API 2.0 endpoint. */
const TIKTOK_EVENTS_API_URL =
  "https://business-api.tiktok.com/open_api/v1.3/event/track/"

/**
 * CompleteRegistration is server-only: `/api/send-to-mac` fires it after the
 * email really sends, so it isn't in the browser relay's allowlist.
 */
export type TikTokServerEvent = TikTokTrackEvent | "CompleteRegistration"

export type TikTokServerEventInput = {
  event: TikTokServerEvent
  eventId: string
  url: string
  ip?: string | null
  userAgent?: string | null
  referrer?: string | null
  sessionId?: string | null
  email?: string | null
  phone?: string | null
  ttclid?: string | null
  ttp?: string | null
  searchString?: string | null
}

type TikTokTrackResponse = {
  code?: number
  message?: string
  request_id?: string
}

export async function sendTikTokServerEvent(
  input: TikTokServerEventInput
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const accessToken = resolveTikTokEventsApiAccessToken()
  const pixelCode = resolveTikTokPixelId()

  if (!accessToken || !pixelCode) {
    return { ok: true, skipped: true }
  }

  // Local dev shares the live pixel and token from .env, so every localhost
  // page view would land in the real ad account. Only send from dev when a
  // TikTok test event code routes it to Test Events.
  if (process.env.NODE_ENV !== "production" && !resolveTikTokTestEventCode()) {
    return { ok: true, skipped: true }
  }

  // Events 2.0 nests all matching signals (PII, click id, cookie, ip/ua) under `user`.
  const user: Record<string, string> = {}
  if (input.email) user.email = hashTikTokEmail(input.email)
  if (input.phone) user.phone_number = hashTikTokPhone(input.phone)
  if (input.sessionId) user.external_id = hashTikTokExternalId(input.sessionId)
  if (input.ttp) user.ttp = input.ttp
  if (input.ttclid) user.ttclid = input.ttclid
  if (input.ip) user.ip = input.ip
  if (input.userAgent) user.user_agent = input.userAgent

  // A Send to my Mac signup has no price, so it carries no value.
  const properties =
    input.event === "CompleteRegistration"
      ? {}
      : {
          ...macwallProProperties(),
          ...(input.searchString
            ? { query: input.searchString.slice(0, 256) }
            : {}),
        }

  const eventData: Record<string, unknown> = {
    event: input.event,
    event_time: Math.floor(Date.now() / 1000),
    event_id: input.eventId,
    user: Object.keys(user).length > 0 ? user : undefined,
    properties,
    page: {
      url: input.url,
      referrer: input.referrer ?? undefined,
    },
  }

  const body: Record<string, unknown> = {
    event_source: "web",
    event_source_id: pixelCode,
    data: [eventData],
  }

  const testEventCode = resolveTikTokTestEventCode()
  if (testEventCode) {
    body.test_event_code = testEventCode
  }

  try {
    const response = await fetch(TIKTOK_EVENTS_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Access-Token": accessToken,
      },
      // Same cap as Meta's: a slow TikTok must not hold the request open.
      signal: AbortSignal.timeout(TIKTOK_TIMEOUT_MS),
      body: JSON.stringify(body),
    })

    const payload = (await response
      .json()
      .catch(() => ({}))) as TikTokTrackResponse

    if (!response.ok || (payload.code != null && payload.code !== 0)) {
      return {
        ok: false,
        error: payload.message ?? `HTTP ${response.status}`,
      }
    }

    return { ok: true }
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "TikTok Events API request failed",
    }
  }
}
