import { NextResponse } from "next/server"

import { readBoundedJson, RequestBodyError } from "@/lib/http/bounded-json"
import {
  consumePublicQuota,
  consumePublicSubjectQuota,
} from "@/lib/http/public-quota"
import {
  clientIpFromRequest,
  createInMemoryRateLimiter,
} from "@/lib/http/rate-limit"
import { completeSubmission } from "@/lib/wallpapers/submissions"
import {
  isWebsiteVideoExtension,
  normalizeEmail,
} from "@/lib/wallpapers/submit-rules"

export const runtime = "nodejs"
export const maxDuration = 60

const checkRateLimit = createInMemoryRateLimiter({ max: 8, windowMs: 60_000 })

export async function POST(request: Request) {
  const ip = clientIpFromRequest(request)
  const rate = checkRateLimit(`complete:${ip}`)
  if (rate.limited) {
    return NextResponse.json(
      { error: "rate_limited" },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    )
  }

  let body: Record<string, unknown>
  try {
    body = await readBoundedJson(request, 16_384)
  } catch (error) {
    const status = error instanceof RequestBodyError ? error.status : 400
    const message =
      error instanceof RequestBodyError ? error.message : "invalid_json"
    return NextResponse.json({ error: message }, { status })
  }

  const email = normalizeEmail(typeof body.email === "string" ? body.email : "")
  try {
    const [ipOk, emailOk] = await Promise.all([
      consumePublicQuota(request, "website-wallpaper-complete", 8),
      email
        ? consumePublicSubjectQuota(email, "website-wallpaper-email", 4, 86400)
        : Promise.resolve(true),
    ])
    if (!ipOk || !emailOk) {
      return NextResponse.json(
        { error: "rate_limited" },
        { status: 429, headers: { "Retry-After": "3600" } }
      )
    }
  } catch {
    return NextResponse.json({ error: "quota_unavailable" }, { status: 503 })
  }

  const ext = typeof body.ext === "string" ? body.ext : ""
  if (!isWebsiteVideoExtension(ext)) {
    return NextResponse.json({ error: "invalid_video" }, { status: 400 })
  }
  const tags = Array.isArray(body.tags)
    ? body.tags.filter((tag): tag is string => typeof tag === "string")
    : typeof body.tags === "string"
      ? [body.tags]
      : []

  const result = await completeSubmission({
    id: typeof body.id === "string" ? body.id : "",
    claimToken: typeof body.claimToken === "string" ? body.claimToken : "",
    ext,
    title: typeof body.title === "string" ? body.title : "",
    category: typeof body.category === "string" ? body.category : "",
    tags,
    creatorName: typeof body.creatorName === "string" ? body.creatorName : null,
    creditUrl: typeof body.creditUrl === "string" ? body.creditUrl : null,
    email,
    rightsAccepted: body.rightsAccepted === true,
  })
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, fieldErrors: result.fieldErrors },
      { status: result.status }
    )
  }
  return NextResponse.json({ id: result.id, status: result.status })
}
