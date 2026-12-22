import { NextResponse } from "next/server"

import { requireAdminApi } from "@/lib/admin/auth"
import { listAdminReports, setReportsResolved } from "@/lib/admin/reports"
import { readBoundedJson, RequestBodyError } from "@/lib/http/bounded-json"

export const runtime = "nodejs"

export async function GET(request: Request) {
  const denied = await requireAdminApi()
  if (denied) return denied
  const done = new URL(request.url).searchParams.get("status") === "done"
  try {
    return NextResponse.json({
      reports: await listAdminReports(done ? "done" : "open"),
    })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load reports"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  const denied = await requireAdminApi()
  if (denied) return denied
  let body: Record<string, unknown>
  try {
    body = await readBoundedJson(request, 4096)
  } catch (error) {
    const known = error instanceof RequestBodyError
    return NextResponse.json(
      { error: known ? error.message : "invalid_json" },
      { status: known ? error.status : 400 }
    )
  }
  const { kind, itemId, resolution, seenUntil } = body
  if (
    (kind !== "wallpaper" && kind !== "still") ||
    typeof itemId !== "string" ||
    !itemId ||
    (resolution !== "fixed" &&
      resolution !== "dismissed" &&
      resolution !== null) ||
    typeof seenUntil !== "string" ||
    Number.isNaN(Date.parse(seenUntil))
  ) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 })
  }
  try {
    await setReportsResolved({ kind, itemId, resolution, seenUntil })
    return NextResponse.json({ ok: true })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to save the report"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
