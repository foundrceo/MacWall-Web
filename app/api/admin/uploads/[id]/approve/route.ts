import { NextResponse } from "next/server"

import { requireAdminApi } from "@/lib/admin/auth"
import {
  ApprovalChecksError,
  approveCommunityUpload,
  revalidateMarketingCatalog,
} from "@/lib/admin/uploads"

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function POST(request: Request, context: RouteContext) {
  const denied = await requireAdminApi()
  if (denied) return denied

  try {
    const { id } = await context.params
    let reviewNotes: string | undefined
    let confirmWarnings = false
    try {
      const body = (await request.json()) as {
        reviewNotes?: string
        confirmWarnings?: boolean
      }
      reviewNotes = body.reviewNotes
      confirmWarnings = body.confirmWarnings === true
    } catch {
      // Empty body is fine; notes are optional.
    }
    const result = await approveCommunityUpload(
      id,
      null,
      reviewNotes,
      confirmWarnings
    )
    await revalidateMarketingCatalog()
    return NextResponse.json({ ok: true, result })
  } catch (error) {
    if (error instanceof ApprovalChecksError) {
      return NextResponse.json(
        { error: error.message, warnings: error.warnings },
        { status: 409 }
      )
    }
    const message =
      error instanceof Error ? error.message : "Failed to approve upload"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
