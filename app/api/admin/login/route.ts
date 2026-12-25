import { NextResponse } from "next/server"

import {
  createAdminSessionToken,
  adminSessionCookieOptions,
  ADMIN_SESSION_COOKIE,
} from "@/lib/admin/session"
import { verifyAdminPassword } from "@/lib/admin/auth"
import { readBoundedJson } from "@/lib/http/bounded-json"
import { consumePublicQuota } from "@/lib/http/public-quota"
import {
  clientIpFromRequest,
  createInMemoryRateLimiter,
} from "@/lib/http/rate-limit"

export const runtime = "nodejs"

/** Throttle password guessing per IP (10 attempts / 5 min). */
const checkRateLimit = createInMemoryRateLimiter({
  max: 10,
  windowMs: 5 * 60_000,
})

export async function POST(request: Request) {
  try {
    const rateLimit = checkRateLimit(clientIpFromRequest(request))
    if (rateLimit.limited) {
      return NextResponse.json(
        { error: "Too many attempts" },
        {
          status: 429,
          headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
        }
      )
    }

    // Shared across Worker instances; a quota outage never locks the owner out.
    const allowed = await consumePublicQuota(
      request,
      "admin_login_ip",
      20,
      3600
    ).catch(() => true)
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many attempts" },
        { status: 429, headers: { "Retry-After": "3600" } }
      )
    }

    const body = await readBoundedJson<{ password?: string }>(request, 4096)
    const password = body.password?.trim() ?? ""

    if (!password || !verifyAdminPassword(password)) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      )
    }

    const response = NextResponse.json({ ok: true })
    response.cookies.set(
      ADMIN_SESSION_COOKIE,
      await createAdminSessionToken(),
      adminSessionCookieOptions()
    )
    return response
  } catch {
    return NextResponse.json(
      { error: "Admin login unavailable" },
      { status: 503 }
    )
  }
}
