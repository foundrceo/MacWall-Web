import { NextResponse } from "next/server"

import {
  websiteUploadStorageMode,
  writeLocalUpload,
} from "@/lib/wallpapers/submissions"

export const runtime = "nodejs"
export const maxDuration = 60

/** Development disk uploads. Production browsers PUT straight to Storage. */
export async function PUT(request: Request) {
  if (websiteUploadStorageMode() !== "local") {
    return NextResponse.json({ error: "not_found" }, { status: 404 })
  }
  const token = new URL(request.url).searchParams.get("token") ?? ""
  const result = await writeLocalUpload(
    token,
    request.body,
    request.headers.get("content-type")
  )
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status })
  }
  return NextResponse.json({ ok: true, bytes: result.bytes })
}
