import { NextResponse } from "next/server"

import { requireAdminApi } from "@/lib/admin/auth"
import {
  readSubmissionFile,
  submissionMediaUrls,
  websiteUploadStorageMode,
} from "@/lib/wallpapers/submissions"

export const runtime = "nodejs"

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdminApi()
  if (denied) return denied
  const { id } = await context.params
  const kind =
    new URL(request.url).searchParams.get("kind") === "poster"
      ? "poster"
      : "video"
  if (websiteUploadStorageMode() !== "local") {
    const media = await submissionMediaUrls(id)
    const target = kind === "poster" ? media?.posterUrl : media?.videoUrl
    if (!target)
      return NextResponse.json({ error: "not_found" }, { status: 404 })
    return NextResponse.redirect(target)
  }
  const file = await readSubmissionFile(id, kind)
  if (!file) return NextResponse.json({ error: "not_found" }, { status: 404 })
  return new NextResponse(new Uint8Array(file.bytes), {
    headers: {
      "Content-Type": file.contentType,
      "Cache-Control": "private, no-store",
    },
  })
}
