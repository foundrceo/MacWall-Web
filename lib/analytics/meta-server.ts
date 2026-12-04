import "server-only"

import { createHash } from "node:crypto"

import { resolveMetaPixelId } from "@/lib/analytics/meta-config"

export function resolveMetaCapiAccessToken(): string | undefined {
  const token = process.env.META_CAPI_ACCESS_TOKEN?.trim()
  return token && token.length > 0 ? token : undefined
}

export function resolveMetaCapiTestEventCode(): string | undefined {
  const code = process.env.META_CAPI_TEST_EVENT_CODE?.trim()
  return code && code.length > 0 ? code : undefined
}

/** Same Graph version as the Stripe webhook's Purchase sender. */
const META_GRAPH_VERSION = "v21.0"

/**
 * Lead is server-sent from `/api/send-to-mac` (with a matching browser copy).
 * Purchase stays in the Stripe webhook, which owns the paid checkout.
 */
export type MetaServerEvent = "Lead"

export type MetaServerEventInput = {
  event: MetaServerEvent
  /** Shared with the browser pixel's copy so Meta keeps one. */
  eventId: string
  eventSourceUrl: string
  email?: string | null
  fbc?: string | null
  fbp?: string | null
  ip?: string | null
  userAgent?: string | null
}

function hashMetaEmail(email: string): string {
  return createHash("sha256")
    .update(email.trim().toLowerCase(), "utf8")
    .digest("hex")
}

/** Builds the Conversions API body. Exported for tests. */
export function metaServerEventBody(
  input: MetaServerEventInput,
  nowMs: number,
  testEventCode?: string
): Record<string, unknown> {
  const userData: Record<string, unknown> = {}
  if (input.email) userData.em = [hashMetaEmail(input.email)]
  if (input.fbc) userData.fbc = input.fbc
  if (input.fbp) userData.fbp = input.fbp
  if (input.ip && input.ip !== "unknown") userData.client_ip_address = input.ip
  if (input.userAgent) userData.client_user_agent = input.userAgent

  const body: Record<string, unknown> = {
    data: [
      {
        event_name: input.event,
        event_time: Math.floor(nowMs / 1000),
        event_id: input.eventId,
        action_source: "website",
        event_source_url: input.eventSourceUrl,
        user_data: userData,
        // A Send to my Mac signup has no price, so it carries no value.
        custom_data: { content_name: "Send to my Mac" },
      },
    ],
  }
  if (testEventCode) body.test_event_code = testEventCode
  return body
}

/**
 * One Conversions API event. Never throws: an ad-network outage must not
 * break the request that triggered it.
 */
export async function sendMetaServerEvent(
  input: MetaServerEventInput
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const accessToken = resolveMetaCapiAccessToken()
  const pixelId = resolveMetaPixelId()
  if (!accessToken || !pixelId) return { ok: true, skipped: true }

  const body = metaServerEventBody(
    input,
    Date.now(),
    resolveMetaCapiTestEventCode()
  )

  try {
    const response = await fetch(
      `https://graph.facebook.com/${META_GRAPH_VERSION}/${pixelId}/events?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(8_000),
        body: JSON.stringify(body),
      }
    )
    if (!response.ok) {
      const payload = await response.text().catch(() => "")
      return {
        ok: false,
        error: `HTTP ${response.status} ${payload.slice(0, 200)}`,
      }
    }
    return { ok: true }
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Meta Conversions API failed",
    }
  }
}
