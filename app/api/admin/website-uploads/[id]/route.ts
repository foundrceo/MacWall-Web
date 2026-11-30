import { NextResponse } from "next/server"

import { requireAdminApi } from "@/lib/admin/auth"
import { readBoundedJson, RequestBodyError } from "@/lib/http/bounded-json"
import { editWebsiteSubmission } from "@/lib/wallpapers/submissions"

export const runtime = "nodejs"

export async function PATCH(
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
  const tags = Array.isArray(body.tags)
    ? body.tags.filter((tag): tag is string => typeof tag === "string")
    : []
  const result = await editWebsiteSubmission({
    id,
    title: typeof body.title === "string" ? body.title : "",
    category: typeof body.category === "string" ? body.category : "",
    tags,
  })
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, fieldErrors: result.fieldErrors },
      { status: result.status }
    )
  }
  return NextResponse.json({ ok: true })
}
