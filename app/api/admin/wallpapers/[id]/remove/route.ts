import { NextResponse } from "next/server"

import { isSameOriginRequest, requireAdminApi } from "@/lib/admin/auth"
import { expireWallpaperPages } from "@/lib/admin/removed-wallpapers"
import { revalidateMarketingCatalog } from "@/lib/admin/uploads"
import { getAdminWallpaper, removeAdminWallpaper } from "@/lib/admin/wallpapers"

type RouteContext = { params: Promise<{ id: string }> }

/**
 * Hides one wallpaper from the catalog the site and the app read, and logs the
 * reason. It does not reach everything: saved lists refresh in their own time,
 * and the video and picture files stay at their direct addresses.
 */
export async function POST(request: Request, context: RouteContext) {
  const denied = await requireAdminApi()
  if (denied) return denied
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  try {
    const { id } = await context.params
    const body = (await request.json().catch(() => ({}))) as {
      reason?: unknown
    }
    const reason = typeof body.reason === "string" ? body.reason.trim() : ""
    if (!reason) {
      return NextResponse.json(
        { error: "Write the reason for hiding it first." },
        { status: 400 }
      )
    }
    const wallpaper = await getAdminWallpaper(id)
    if (!wallpaper) {
      return NextResponse.json(
        { error: "This wallpaper no longer exists. Refresh the list." },
        { status: 404 }
      )
    }
    if (!wallpaper.isListed) {
      return NextResponse.json(
        { error: "This wallpaper is already hidden. Refresh the list." },
        { status: 409 }
      )
    }

    await removeAdminWallpaper(id, reason)
    // Removed by now: a failed refresh must not read as a failed removal.
    // The data goes first, or a visit in between could save the old page again.
    // A location still reading the old catalog can do that anyway, so the
    // removed-wallpapers cron repeats this for a while.
    // True means the refresh was asked for, not that every copy is gone.
    const refreshRequested = await revalidateMarketingCatalog()
      .then(() => expireWallpaperPages(wallpaper))
      .then(
        () => true,
        (error: unknown) => {
          console.error("[admin] refresh after removal failed", error)
          return false
        }
      )
    return NextResponse.json({ ok: true, refreshRequested })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to hide wallpaper"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
