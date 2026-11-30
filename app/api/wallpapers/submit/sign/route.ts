import { NextResponse } from "next/server"

import { verifyTurnstileToken } from "@/lib/checkout/abuse-guard"
import { readBoundedJson, RequestBodyError } from "@/lib/http/bounded-json"
import { consumePublicQuota } from "@/lib/http/public-quota"
import {
  clientIpFromRequest,
  createInMemoryRateLimiter,
} from "@/lib/http/rate-limit"
import { createSubmissionUpload } from "@/lib/wallpapers/submissions"
import {
  WEBSITE_MAX_POSTER_BYTES,
  WEBSITE_MAX_VIDEO_BYTES,
  validateVideoFile,
  videoExtensionFromName,
} from "@/lib/wallpapers/submit-rules"

export const runtime = "nodejs"
export const maxDuration = 30

const checkRateLimit = createInMemoryRateLimiter({ max: 8, windowMs: 60_000 })

function turnstileConfig(): { siteKey: string; secretKey: string } | null {
  const siteKey = process.env.TURNSTILE_SITE_KEY?.trim() || ""
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim() || ""
  if (!siteKey || !secretKey) return null
  return { siteKey, secretKey }
}

export async function POST(request: Request) {
  const ip = clientIpFromRequest(request)
  const rate = checkRateLimit(`sign:${ip}`)
  if (rate.limited) {
    return NextResponse.json(
      { error: "rate_limited" },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    )
  }

  try {
    if (!(await consumePublicQuota(request, "website-wallpaper-sign", 8))) {
      return NextResponse.json(
        { error: "rate_limited" },
        { status: 429, headers: { "Retry-After": "3600" } }
      )
    }
  } catch {
    return NextResponse.json({ error: "quota_unavailable" }, { status: 503 })
  }

  let body: Record<string, unknown>
  try {
    body = await readBoundedJson(request, 4096)
  } catch (error) {
    const status = error instanceof RequestBodyError ? error.status : 400
    const message =
      error instanceof RequestBodyError ? error.message : "invalid_json"
    return NextResponse.json({ error: message }, { status })
  }

  const turnstile = turnstileConfig()
  if (turnstile) {
    const token =
      typeof body.turnstileToken === "string" ? body.turnstileToken : ""
    if (!token) {
      return NextResponse.json(
        { error: "turnstile_required", siteKey: turnstile.siteKey },
        { status: 428 }
      )
    }
    try {
      if (!(await verifyTurnstileToken(turnstile.secretKey, token, ip))) {
        return NextResponse.json({ error: "turnstile_failed" }, { status: 403 })
      }
    } catch {
      return NextResponse.json(
        { error: "turnstile_unavailable" },
        { status: 503 }
      )
    }
  }

  const fileName = typeof body.fileName === "string" ? body.fileName : ""
  const ext = videoExtensionFromName(fileName)
  const videoBytes = Number(body.fileSize)
  const posterBytes = Number(body.posterSize)
  const fileErrors = validateVideoFile({ ext, sizeBytes: videoBytes })
  if (fileErrors.length || !ext) {
    return NextResponse.json(
      { error: "invalid_video", fieldErrors: fileErrors },
      { status: 400 }
    )
  }
  if (
    !Number.isFinite(posterBytes) ||
    posterBytes <= 0 ||
    posterBytes > WEBSITE_MAX_POSTER_BYTES
  ) {
    return NextResponse.json({ error: "poster_missing" }, { status: 400 })
  }
  if (videoBytes > WEBSITE_MAX_VIDEO_BYTES) {
    return NextResponse.json({ error: "file_too_large" }, { status: 413 })
  }

  try {
    const upload = await createSubmissionUpload({
      ext,
      videoBytes,
      posterBytes,
    })
    return NextResponse.json(upload)
  } catch (error) {
    console.error("[wallpaper-submit] sign", error)
    const message = error instanceof Error ? error.message : ""
    const code =
      message === "presign_failed" || message === "supabase_not_configured"
        ? message
        : "presign_failed"
    return NextResponse.json({ error: code }, { status: 503 })
  }
}
