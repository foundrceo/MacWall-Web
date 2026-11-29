import { NextResponse } from "next/server"

import { requireAdminApi } from "@/lib/admin/auth"
import { listWebsiteSubmissions } from "@/lib/wallpapers/submissions"

export const runtime = "nodejs"

export async function GET(request: Request) {
  const denied = await requireAdminApi()
  if (denied) return denied
  const status = new URL(request.url).searchParams.get("status") ?? "pending"
  const filter =
    status === "approved" || status === "rejected" || status === "all"
      ? status
      : "pending"
  try {
    const rows = await listWebsiteSubmissions(filter)
    return NextResponse.json({ rows })
  } catch (error) {
    console.error("[wallpaper-review] list", error)
    return NextResponse.json({ error: "list_failed" }, { status: 500 })
  }
}
