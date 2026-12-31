import "server-only"

import {
  catalogMarketingGalleryPosterUrlFromKey,
  catalogPublicVideoUrlFromKey,
} from "@/lib/macwall-catalog-urls"
import { getSupabaseAdmin } from "@/lib/supabase/admin"
import { WALLPAPER_CATEGORIES } from "@/lib/wallpaper-categories"

export type WallpaperSort =
  | "likes_desc"
  | "likes_asc"
  | "name_asc"
  | "name_desc"
  | "created_desc"
  | "created_asc"

export type AdminWallpaper = {
  id: string
  name: string
  category: string
  tags: string[]
  resolution: string
  durationSeconds: number
  fileSizeBytes: number
  videoKey: string
  thumbKey: string
  thumbUrl: string
  videoUrl: string
  isPro: boolean
  isFeatured: boolean
  isCuratedPick: boolean
  likeCount: number
  createdAt: string
  updatedAt: string
  /** False once removed: hidden from the public catalog, kept here. */
  isListed: boolean
}

export type AdminWallpaperUpdate = {
  name?: string
  category?: string
  tags?: string[]
  isPro?: boolean
  isFeatured?: boolean
  isCuratedPick?: boolean
}

type WallpaperRow = {
  id: string
  name: string
  category: string
  tags: string[] | null
  resolution: string
  duration_seconds: number
  file_size_bytes: number
  video_key: string
  thumb_key: string
  is_pro: boolean
  is_featured: boolean
  is_curated_pick: boolean
  like_count: number
  created_at: string
  updated_at: string
  is_publicly_listed: boolean
}

function mapWallpaper(row: WallpaperRow): AdminWallpaper {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    tags: row.tags ?? [],
    resolution: row.resolution,
    durationSeconds: row.duration_seconds,
    fileSizeBytes: row.file_size_bytes,
    videoKey: row.video_key,
    thumbKey: row.thumb_key,
    thumbUrl: catalogMarketingGalleryPosterUrlFromKey(row.thumb_key),
    videoUrl: catalogPublicVideoUrlFromKey(row.video_key),
    isPro: row.is_pro,
    isFeatured: row.is_featured,
    isCuratedPick: row.is_curated_pick,
    likeCount: row.like_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    isListed: row.is_publicly_listed,
  }
}

const SELECT_COLUMNS =
  "id,name,category,tags,resolution,duration_seconds,file_size_bytes,video_key,thumb_key,is_pro,is_featured,is_curated_pick,like_count,created_at,updated_at,is_publicly_listed"

function sortColumn(sort: WallpaperSort): {
  column: string
  ascending: boolean
} {
  switch (sort) {
    case "likes_asc":
      return { column: "like_count", ascending: true }
    case "name_asc":
      return { column: "name", ascending: true }
    case "name_desc":
      return { column: "name", ascending: false }
    case "created_asc":
      return { column: "created_at", ascending: true }
    case "created_desc":
      return { column: "created_at", ascending: false }
    case "likes_desc":
    default:
      return { column: "like_count", ascending: false }
  }
}

export async function listAdminWallpapers(options: {
  q?: string
  category?: string
  sort?: WallpaperSort
  page?: number
  limit?: number
}): Promise<{
  wallpapers: AdminWallpaper[]
  total: number
  page: number
  limit: number
}> {
  const page = Math.max(1, options.page ?? 1)
  const limit = Math.min(100, Math.max(1, options.limit ?? 40))
  const offset = (page - 1) * limit
  const sort = options.sort ?? "likes_desc"
  const { column, ascending } = sortColumn(sort)

  const supabase = getSupabaseAdmin()
  let query = supabase
    .from("wallpapers")
    .select(SELECT_COLUMNS, { count: "exact" })

  const q = options.q?.trim()
  if (q) {
    // Escape LIKE wildcards + backslashes, then strip PostgREST `or()` separators
    // (`,`/`(`/`)`) so a crafted query can't break the filter syntax.
    const escaped = q
      .replace(/\\/g, "\\\\")
      .replace(/[%_]/g, "\\$&")
      .replace(/[,()]/g, "")
      .slice(0, 120)
    if (escaped) {
      query = query.or(`name.ilike.%${escaped}%,id.ilike.%${escaped}%`)
    } else {
      // Degenerate query (only separators): match nothing, not everything.
      query = query.eq("id", "__no_match__")
    }
  }

  if (options.category?.trim()) {
    query = query.eq("category", options.category.trim())
  }

  const { data, error, count } = await query
    .order(column, { ascending })
    .order("id", { ascending: true })
    .range(offset, offset + limit - 1)

  if (error) throw new Error(error.message)

  return {
    wallpapers: (data as WallpaperRow[]).map(mapWallpaper),
    total: count ?? 0,
    page,
    limit,
  }
}

export async function getAdminWallpaper(
  wallpaperId: string
): Promise<AdminWallpaper | null> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("wallpapers")
    .select(SELECT_COLUMNS)
    .eq("id", wallpaperId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!data) return null
  return mapWallpaper(data as WallpaperRow)
}

export async function updateAdminWallpaper(
  wallpaperId: string,
  patch: AdminWallpaperUpdate
): Promise<AdminWallpaper> {
  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  }

  if (patch.name !== undefined) {
    const name = patch.name.trim()
    if (name.length < 2) throw new Error("Name must be at least 2 characters.")
    if (name.length > 140) throw new Error("Name must be 140 characters or fewer.")
    updates.name = name
  }

  if (patch.category !== undefined) {
    const category = patch.category.trim()
    if (!WALLPAPER_CATEGORIES.includes(category)) {
      throw new Error(`Invalid category: ${category}`)
    }
    updates.category = category
  }

  if (patch.tags !== undefined) {
    const tags = patch.tags
      .map((tag) => tag.trim().slice(0, 32))
      .filter(Boolean)
      .slice(0, 20)
    updates.tags = [...new Set(tags)]
  }

  if (patch.isPro !== undefined) updates.is_pro = patch.isPro
  if (patch.isFeatured !== undefined) updates.is_featured = patch.isFeatured
  if (patch.isCuratedPick !== undefined)
    updates.is_curated_pick = patch.isCuratedPick

  if (Object.keys(updates).length === 1) {
    throw new Error("No fields to update.")
  }

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("wallpapers")
    .update(updates)
    .eq("id", wallpaperId)
    .select(SELECT_COLUMNS)
    .single()

  if (error) throw new Error(error.message)
  return mapWallpaper(data as WallpaperRow)
}

/** Longest note kept with a removal. */
export const REMOVAL_REASON_MAX = 500

/**
 * Hides a wallpaper from the catalog the site and the app read, for example
 * when its rights holder asks. The database unlists it, marks its rights as
 * rejected (so it can't be listed again by accident) and logs who removed it
 * and why. The record stays, and so do the video and picture files.
 */
export async function removeAdminWallpaper(
  wallpaperId: string,
  reason: string
): Promise<void> {
  const notes = reason.trim().slice(0, REMOVAL_REASON_MAX)
  if (!notes) throw new Error("Write the reason for hiding it first.")
  const { error } = await getSupabaseAdmin().rpc("set_wallpaper_rights_status", {
    p_wallpaper_id: wallpaperId,
    p_rights_status: "rejected",
    p_listed: false,
    p_notes: notes,
    p_actor: "admin",
  })
  if (error) {
    throw new Error(
      error.message.includes("wallpaper_not_found")
        ? "This wallpaper no longer exists. Refresh the list."
        : error.message
    )
  }
}

export async function fetchWallpaperCategoryCounts(): Promise<
  Array<{ category: string; count: number }>
> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.rpc("admin_wallpaper_category_counts")

  if (!error && Array.isArray(data)) {
    return (data as Array<{ category: string; count: number }>)
      .map((row) => ({
        category: row.category,
        count: Number(row.count),
      }))
      .sort((a, b) => b.count - a.count)
  }

  const fallback = await supabase.from("wallpapers").select("category")
  if (fallback.error) throw new Error(fallback.error.message)

  const totals = new Map<string, number>()
  for (const row of fallback.data ?? []) {
    const category = (row as { category: string }).category
    totals.set(category, (totals.get(category) ?? 0) + 1)
  }

  return [...totals.entries()]
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
}

export async function fetchTopLikedWallpapers(
  limit = 8
): Promise<
  Array<{ id: string; name: string; category: string; likeCount: number }>
> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("wallpapers")
    .select("id,name,category,like_count")
    .order("like_count", { ascending: false })
    .limit(limit)

  if (error) throw new Error(error.message)

  return (data ?? []).map((row) => ({
    id: (row as { id: string }).id,
    name: (row as { name: string }).name,
    category: (row as { category: string }).category,
    likeCount: (row as { like_count: number }).like_count,
  }))
}
