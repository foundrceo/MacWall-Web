import { NextResponse } from "next/server"

import { getCatalogSupabaseOrigin } from "@/lib/env/catalog-supabase"
import { readBoundedJson, RequestBodyError } from "@/lib/http/bounded-json"
import { consumePublicQuota } from "@/lib/http/public-quota"
import {
  clientIpFromRequest,
  createInMemoryRateLimiter,
} from "@/lib/http/rate-limit"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// Each request can send real email: tight per visitor. The license function
// also limits each address or receipt to 3 a day.
const checkIpLimit = createInMemoryRateLimiter({ max: 10, windowMs: 60 * 60_000 })

/**
 * "Lost your key?" on /contact. The license server looks the purchase up by
 * email or Stripe receipt number and emails the key to the address it was
 * bought with. The answer is the same either way, so the form can't be used to
 * find out who bought.
 */
export async function POST(request: Request) {
  const visitorIp = clientIpFromRequest(request)
  if (checkIpLimit(visitorIp).limited) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 })
  }

  let body: { query?: unknown }
  try {
    body = await readBoundedJson(request, 2048)
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof RequestBodyError ? error.message : "invalid_json" },
      { status: error instanceof RequestBodyError ? error.status : 400 }
    )
  }
  const query = typeof body.query === "string" ? body.query.trim() : ""
  if (!query || query.length > 254) {
    return NextResponse.json({ ok: false, error: "invalid_query" }, { status: 400 })
  }

  const origin = getCatalogSupabaseOrigin()
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!origin || !serviceKey) {
    return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 })
  }

  try {
    if (!(await consumePublicQuota(request, "send_key_web_ip", 10, 3600))) {
      return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 })
    }
  } catch {
    return NextResponse.json({ ok: false, error: "temporarily_unavailable" }, { status: 503 })
  }

  // The service key makes this a trusted call (the function verifies it, the
  // site's key being the legacy JWT). The visitor's IP goes along: the
  // function would otherwise see the Worker's address and put every visitor
  // in one per-IP bucket.
  const res = await fetch(`${origin}/functions/v1/macwall-license-verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${serviceKey}`,
      "x-macwall-client-ip": visitorIp,
    },
    signal: AbortSignal.timeout(15_000),
    body: JSON.stringify({ action: "send_key", query }),
  }).catch(() => null)
  if (!res) {
    return NextResponse.json({ ok: false, error: "send_failed" }, { status: 502 })
  }
  const result = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null
  if (res.status === 400) {
    return NextResponse.json({ ok: false, error: "invalid_query" }, { status: 400 })
  }
  if (!res.ok || result?.ok !== true) {
    return NextResponse.json(
      { ok: false, error: res.status === 429 ? "rate_limited" : "send_failed" },
      { status: res.status === 429 ? 429 : 502 }
    )
  }
  return NextResponse.json({ ok: true })
}
