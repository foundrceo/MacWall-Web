import { NextResponse } from "next/server"

import { requireAdminApi } from "@/lib/admin/auth"
import { readBoundedJson, RequestBodyError } from "@/lib/http/bounded-json"
import { approveWebsiteSubmission } from "@/lib/wallpapers/submissions"

export const runtime = "nodejs"
export const maxDuration = 60

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdminApi()
  if (denied) return denied
  const { id } = await context.params
  let body: Record<string, unknown> = {}
  if (request.headers.get("content-length") !== "0") {
    try {
      body = await readBoundedJson(request, 8192)
    } catch (error) {
      if (
        error instanceof RequestBodyError &&
        error.message !== "invalid_json"
      ) {
        return NextResponse.json(
          { error: error.message },
          { status: error.status }
        )
      }
    }
  }
  const tags = Array.isArray(body.tags)
    ? body.tags.filter((tag): tag is string => typeof tag === "string")
    : undefined
  const result = await approveWebsiteSubmission({
    id,
    title: typeof body.title === "string" ? body.title : undefined,
    category: typeof body.category === "string" ? body.category : undefined,
    tags,
  })
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, fieldErrors: result.fieldErrors },
      { status: result.status }
    )
  }
  return NextResponse.json({
    ok: true,
    wallpaperId: result.wallpaperId,
    catalogPath: result.catalogPath,
  })
}
