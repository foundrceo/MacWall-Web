import "server-only"

import {
  CRISPSTATS_COLLECTOR_ORIGIN,
  CRISPSTATS_SITE_KEY,
  normalizeCrispstatsVisitorId,
} from "@/lib/analytics/crispstats"
import { clientIpFromRequest } from "@/lib/http/rate-limit"

/** Longest a checkout waits for the id; Stripe's own call takes about as long. */
const LOOKUP_TIMEOUT_MS = 1200

/**
 * The CrispStats visitor behind a request, asked for by the server: the same
 * address and User-Agent the script's events arrive with give the same
 * anonymous daily id. For checkouts no page script can speak for (the App's
 * Buy button, email links) and for a browser that did not answer in time.
 *
 * `vid` is the browser's persistent id, when its page sent one: without it the
 * collector would name another visitor than the one its visits are filed under.
 *
 * It finds someone who was on the site the same day. The collector answers
 * for people it never saw as well, so an id here doesn't prove there was a visit. The address is sent to
 * the collector exactly as app/ne57in/[...path]/route.ts sends it for every
 * page view, and nothing is stored. Null on any trouble: the payment is then
 * recorded without a source, and checkout carries on.
 */
export async function lookUpCrispstatsVisitorId(
  request: Request,
  vid: string | null = null
): Promise<string | null> {
  const ip = clientIpFromRequest(request)
  const userAgent = request.headers.get("user-agent")
  if (ip === "unknown" || !userAgent) return null
  const headers: Record<string, string> = {
    "user-agent": userAgent,
    "x-forwarded-for": ip,
  }
  const secret = process.env.CRISPSTATS_PROXY_SECRET
  if (secret) headers["x-crispstats-proxy-secret"] = secret
  try {
    const response = await fetch(
      `${CRISPSTATS_COLLECTOR_ORIGIN}/p/id?k=${encodeURIComponent(CRISPSTATS_SITE_KEY)}${vid ? `&vid=${encodeURIComponent(vid)}` : ""}`,
      {
        headers,
        cache: "no-store",
        signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
      }
    )
    if (!response.ok) return null
    const data = (await response.json()) as { id?: unknown }
    return typeof data.id === "string"
      ? normalizeCrispstatsVisitorId(data.id)
      : null
  } catch {
    return null
  }
}
