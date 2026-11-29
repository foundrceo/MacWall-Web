import { NextResponse } from "next/server"

import { requireAdminApi } from "@/lib/admin/auth"
import { submissionMediaUrls } from "@/lib/wallpapers/submissions"

export const runtime = "nodejs"

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdminApi()
  if (denied) return denied
  const { id } = await context.params
  try {
    const media = await submissionMediaUrls(id)
    if (!media)
      return NextResponse.json({ error: "not_found" }, { status: 404 })
    return NextResponse.json(media)
  } catch (error) {
    console.error("[wallpaper-review] media", error)
    return NextResponse.json({ error: "media_sign_failed" }, { status: 500 })
  }
}
