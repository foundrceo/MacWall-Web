import { NextResponse } from "next/server"

import { isLikelyBotUserAgent } from "@/lib/http/bot-user-agent"
import { readBoundedJson, RequestBodyError } from "@/lib/http/bounded-json"
import { consumePublicQuota } from "@/lib/http/public-quota"
import {
  clientIpFromRequest,
  createInMemoryRateLimiter,
} from "@/lib/http/rate-limit"
import { getPublicWallpaperById } from "@/lib/public-catalog/fetch"
import { isWallpaperId, parseWallpaperReport } from "@/lib/support/shared"
import { saveWebsiteReport } from "@/lib/wallpapers/reports"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const checkIpLimit = createInMemoryRateLimiter({
  max: 5,
  windowMs: 60 * 60_000,
})

/**
 * "Report wallpaper" on a detail page. It lands on the admin's Reports page,
 * next to the ones from the Mac app.
 */
export async function POST(request: Request) {
  if (isLikelyBotUserAgent(request.headers.get("user-agent"))) {
    return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 })
  }
  if (checkIpLimit(clientIpFromRequest(request)).limited) {
    return NextResponse.json(
      { ok: false, error: "rate_limited" },
      { status: 429 }
    )
  }

  let body: Record<string, unknown>
  try {
    body = await readBoundedJson(request, 4096)
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof RequestBodyError ? error.message : "invalid_json",
      },
      { status: error instanceof RequestBodyError ? error.status : 400 }
    )
  }

  // A filled honeypot is a bot: answer as if it worked.
  if (typeof body.website === "string" && body.website.trim()) {
    return NextResponse.json({ ok: true })
  }

  const wallpaperId =
    typeof body.wallpaperId === "string" ? body.wallpaperId.trim() : ""
  if (!isWallpaperId(wallpaperId)) {
    return NextResponse.json(
      { ok: false, error: "invalid_wallpaper" },
      { status: 400 }
    )
  }
  const parsed = parseWallpaperReport(body)
  if (!parsed.ok) {
    return NextResponse.json(
      { ok: false, error: parsed.error },
      { status: 400 }
    )
  }

  try {
    if (
      !(await consumePublicQuota(request, "wallpaper_report_ip", 10, 86400))
    ) {
      return NextResponse.json(
        { ok: false, error: "rate_limited" },
        { status: 429 }
      )
    }
  } catch {
    return NextResponse.json(
      { ok: false, error: "unavailable" },
      { status: 503 }
    )
  }

  const wallpaper = await getPublicWallpaperById(wallpaperId).catch(() => null)
  if (!wallpaper) {
    return NextResponse.json(
      { ok: false, error: "invalid_wallpaper" },
      { status: 404 }
    )
  }

  try {
    await saveWebsiteReport(wallpaper.id, parsed.report)
  } catch (error) {
    console.error(
      "[wallpaper-report]",
      error instanceof Error ? error.message : "failed"
    )
    return NextResponse.json({ ok: false, error: "failed" }, { status: 502 })
  }

  return NextResponse.json({ ok: true })
}
