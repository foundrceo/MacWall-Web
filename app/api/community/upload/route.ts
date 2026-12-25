import { NextResponse } from "next/server"
import { readBoundedJson, RequestBodyError } from "@/lib/http/bounded-json"
import { consumePublicQuota } from "@/lib/http/public-quota"

import { communityUploadAlreadySubmitted } from "@/lib/community/community-multipart"
import {
  COMMUNITY_VIDEO_CONTENT_TYPES,
  validateVideoExtension,
  videoContentTypeForExtension,
} from "@/lib/community/submit-validation"
import {
  clientIpFromRequest,
  createInMemoryRateLimiter,
} from "@/lib/http/rate-limit"
import { r2PresignPutUrl } from "@/lib/storage/r2"

export const runtime = "nodejs"
export const maxDuration = 30

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

/** Short-lived: the client uploads right after asking for it. */
const PRESIGN_EXPIRY_SECONDS = 15 * 60

const RATE_LIMIT_WINDOW_MS = 60_000
/** Allow a short Add Wallpaper batch of single-PUT uploads. */
const RATE_LIMIT_MAX = 30
const checkRateLimit = createInMemoryRateLimiter({
  max: RATE_LIMIT_MAX,
  windowMs: RATE_LIMIT_WINDOW_MS,
})

type PresignRequest = {
  uploadId?: unknown
  videoExtension?: unknown
  videoContentType?: unknown
}

function bad(status: number, error: string) {
  return NextResponse.json({ error }, { status })
}

/** Presigned R2 PUT URLs for community upload video + thumbnail. */
export async function POST(request: Request) {
  const ip = clientIpFromRequest(request)
  const rateLimit = checkRateLimit(ip)
  if (rateLimit.limited) {
    return NextResponse.json(
      { error: "rate_limited" },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      }
    )
  }

  try {
    if (!await consumePublicQuota(request, "community-upload", 60)) {
      return NextResponse.json({ error: "rate_limited" }, { status: 429, headers: { "Retry-After": "3600" } })
    }
  } catch {
    return NextResponse.json({ error: "quota_unavailable" }, { status: 503 })
  }

  let body: PresignRequest
  try {
    body = (await readBoundedJson(request, 4096)) as PresignRequest
  } catch (error) {
    return bad(error instanceof RequestBodyError ? error.status : 400, error instanceof RequestBodyError ? error.message : "invalid_json")
  }

  const uploadId =
    typeof body.uploadId === "string" ? body.uploadId.trim().toLowerCase() : ""
  if (!UUID_RE.test(uploadId)) {
    return bad(400, "invalid_upload_id")
  }

  const extResult = validateVideoExtension(
    typeof body.videoExtension === "string" ? body.videoExtension : ""
  )
  if (!extResult.ok) {
    return bad(400, "invalid_video_extension")
  }
  const ext = extResult.ext

  const rawContentType =
    typeof body.videoContentType === "string" && body.videoContentType.trim()
      ? body.videoContentType.trim()
      : videoContentTypeForExtension("", ext)
  const videoContentType = videoContentTypeForExtension(rawContentType, ext)
  if (!COMMUNITY_VIDEO_CONTENT_TYPES.has(videoContentType)) {
    return bad(400, "invalid_video_content_type")
  }

  const videoKey = `community-pending/${uploadId}/video.${ext}`
  const thumbKey = `community-pending/${uploadId}/thumb.jpg`

  try {
    if (await communityUploadAlreadySubmitted(uploadId)) {
      return bad(409, "already_submitted")
    }
    // Content-Type is signed, so the client PUT must send the same one. No other
    // headers are signed.
    const [videoUploadUrl, thumbUploadUrl] = await Promise.all([
      r2PresignPutUrl(videoKey, PRESIGN_EXPIRY_SECONDS, {
        contentType: videoContentType,
      }),
      r2PresignPutUrl(thumbKey, PRESIGN_EXPIRY_SECONDS, {
        contentType: "image/jpeg",
      }),
    ])

    return NextResponse.json({
      mode: "r2" as const,
      videoKey,
      thumbKey,
      videoUploadUrl,
      thumbUploadUrl,
      videoContentType,
      thumbContentType: "image/jpeg",
      expiresAt: new Date(
        Date.now() + PRESIGN_EXPIRY_SECONDS * 1000
      ).toISOString(),
    })
  } catch {
    return bad(500, "presign_failed")
  }
}
