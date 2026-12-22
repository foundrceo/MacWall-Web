import "server-only"

import {
  groupReports,
  type ReportGroup,
  type ReportRow,
} from "@/lib/admin/report-groups"
import {
  catalogImageUrlAtWidth,
  catalogMarketingGalleryPosterUrlFromKey,
} from "@/lib/macwall-catalog-urls"
import { listPublicStaticWallpapers } from "@/lib/static-wallpapers/list"
import { getSupabaseAdmin } from "@/lib/supabase/admin"

export type ReportStatus = "open" | "done"
export type ReportResolution = "fixed" | "dismissed"

export type AdminReport = ReportGroup & {
  /** null: it isn't in MacWall anymore. */
  item: { name: string; category: string | null; imageUrl: string } | null
}

const COLUMNS =
  "kind,item_id,reason,details,source,reporter,email,app_version,updated_at,resolution"
/** Newest reports read at once (PostgREST's own cap). */
const MAX_ROWS = 1000

type Item = NonNullable<AdminReport["item"]>

async function wallpaperItems(ids: string[]): Promise<Map<string, Item>> {
  const items = new Map<string, Item>()
  // In parts, so the ids always fit in one request's address.
  for (let start = 0; start < ids.length; start += 100) {
    const { data, error } = await getSupabaseAdmin()
      .from("wallpapers")
      .select("id,name,category,thumb_key")
      .in("id", ids.slice(start, start + 100))
    if (error) throw new Error(error.message)
    for (const row of data) {
      items.set(row.id, {
        name: row.name,
        category: row.category,
        imageUrl: catalogMarketingGalleryPosterUrlFromKey(row.thumb_key),
      })
    }
  }
  return items
}

async function stillItems(): Promise<Map<string, Item>> {
  const stills = await listPublicStaticWallpapers()
  return new Map(
    stills.map((still) => [
      still.id,
      {
        name: still.name,
        category: null,
        imageUrl: catalogImageUrlAtWidth(still.imageUrl, 640),
      },
    ])
  )
}

export async function listAdminReports(
  status: ReportStatus
): Promise<AdminReport[]> {
  const query = getSupabaseAdmin().from("wallpaper_reports").select(COLUMNS)
  const { data, error } = await (
    status === "open"
      ? query.is("resolved_at", null)
      : query.not("resolved_at", "is", null)
  )
    .order("updated_at", { ascending: false })
    .limit(MAX_ROWS)
  if (error) throw new Error(error.message)

  const groups = groupReports(data as ReportRow[])
  const idsOf = (kind: ReportRow["kind"]) =>
    groups.filter((group) => group.kind === kind).map((group) => group.itemId)
  const [wallpapers, stills] = await Promise.all([
    wallpaperItems(idsOf("wallpaper")),
    idsOf("still").length > 0 ? stillItems() : new Map<string, Item>(),
  ])
  return groups.map((group) => ({
    ...group,
    item:
      (group.kind === "still" ? stills : wallpapers).get(group.itemId) ?? null,
  }))
}

/**
 * Marks what was on screen as dealt with, or opens it again (null). A report
 * that came in after `seenUntil` stays open: nobody has read it.
 */
export async function setReportsResolved(input: {
  kind: ReportRow["kind"]
  itemId: string
  resolution: ReportResolution | null
  seenUntil: string
}): Promise<void> {
  const update = getSupabaseAdmin()
    .from("wallpaper_reports")
    .update({
      resolution: input.resolution,
      resolved_at: input.resolution ? new Date().toISOString() : null,
    })
    .eq("kind", input.kind)
    .eq("item_id", input.itemId)
    .lte("updated_at", input.seenUntil)
  const { error } = await (input.resolution
    ? update.is("resolved_at", null)
    : update.not("resolved_at", "is", null))
  if (error) throw new Error(error.message)
}
