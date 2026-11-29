import { NextResponse } from "next/server"

import { requireAdminApi } from "@/lib/admin/auth"
import { readBoundedJson, RequestBodyError } from "@/lib/http/bounded-json"
import { rejectWebsiteSubmission } from "@/lib/wallpapers/submissions"

export const runtime = "nodejs"

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdminApi()
  if (denied) return denied
  const { id } = await context.params
  let body: Record<string, unknown>
  try {
    body = await readBoundedJson(request, 8192)
  } catch (error) {
    const status = error instanceof RequestBodyError ? error.status : 400
    const message =
      error instanceof RequestBodyError ? error.message : "invalid_json"
    return NextResponse.json({ error: message }, { status })
  }
  const notes = typeof body.reviewNotes === "string" ? body.reviewNotes : ""
  const result = await rejectWebsiteSubmission(id, notes)
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status })
  }
  return NextResponse.json({ ok: true })
}
