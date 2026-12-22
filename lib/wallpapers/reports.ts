import "server-only"

import { randomUUID } from "node:crypto"

import { getSupabaseAdmin } from "@/lib/supabase/admin"
import type { WallpaperReport } from "@/lib/support/shared"

/** The website's "Report wallpaper". Nothing ties a report to a visitor. */
export async function saveWebsiteReport(
  wallpaperId: string,
  report: WallpaperReport
): Promise<void> {
  const { error } = await getSupabaseAdmin()
    .from("wallpaper_reports")
    .insert({
      kind: "wallpaper",
      item_id: wallpaperId,
      reason: report.reason,
      details: report.details || null,
      source: "website",
      reporter: `web:${randomUUID()}`,
      email: report.email,
    })
  if (error) throw new Error(error.message)
}
