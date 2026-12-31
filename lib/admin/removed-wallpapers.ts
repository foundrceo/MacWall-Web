import "server-only"

import { revalidatePath } from "next/cache"

import { wallpaperDetailPath } from "@/lib/public-catalog/urls"
import { getSupabaseAdmin } from "@/lib/supabase/admin"

/** How long after a removal its pages are expired again: about 3 runs. */
export const REMOVAL_RETRY_MS = 15 * 60 * 1000
/**
 * Wallpapers handled in one run. Each costs three Workers KV writes, and the
 * free plan has a daily cap: about 15 for a removal and its repeats together.
 */
export const REMOVAL_RETRY_BATCH = 20
/** Log rows read in one run, so a flood of them can't make a run grow. */
export const REMOVAL_LOG_LIMIT = 500

type RemovedWallpaper = { id: string; name: string; category: string }

/**
 * Asks for the saved copies of one removed wallpaper's page to be expired: the
 * page and its Markdown twin (both forms, it sits behind a rewrite).
 *
 * It can't tell whether that worked: worker/kv-data-cache.ts hides a failed KV
 * write and vinext only logs a failed Cloudflare purge. It also knows only the
 * current address, not one from before a rename or a change of category.
 */
export function expireWallpaperPages(wallpaper: RemovedWallpaper): void {
  const path = wallpaperDetailPath(wallpaper)
  for (const page of [path, `${path}.md`, `/md${path}`]) revalidatePath(page)
}

/**
 * Distinct ids to handle in this run: all of them, or a random `size` when
 * there are more. Random needs no saved state and favours nobody for long, but
 * one can still be missed. Each was already expired once when it was removed.
 */
export function removalBatch(
  ids: readonly string[],
  size: number = REMOVAL_RETRY_BATCH,
  random: () => number = Math.random
): string[] {
  const pool = [...new Set(ids)]
  if (pool.length <= size) return pool
  for (let i = 0; i < size; i += 1) {
    const j = i + Math.floor(random() * (pool.length - i))
    ;[pool[i], pool[j]] = [pool[j]!, pool[i]!]
  }
  return pool.slice(0, size)
}

/** Ids removed since `since`, repeats included, from the removal log. */
export async function removalLogIds(
  since: Date
): Promise<{ ids: string[]; more: boolean }> {
  const { data, error } = await getSupabaseAdmin()
    .from("wallpaper_rights_reviews")
    .select("wallpaper_id")
    .eq("to_status", "rejected")
    .eq("listed", false)
    .gte("created_at", since.toISOString())
    .order("created_at", { ascending: false })
    .limit(REMOVAL_LOG_LIMIT + 1)
  if (error) throw new Error(error.message)
  const ids = (data ?? []).map((row) => row.wallpaper_id as string)
  return {
    ids: ids.slice(0, REMOVAL_LOG_LIMIT),
    more: ids.length > REMOVAL_LOG_LIMIT,
  }
}

/** Of these, the ones still removed. Listed again: its page is wanted. */
export async function stillRemoved(
  ids: readonly string[]
): Promise<RemovedWallpaper[]> {
  if (ids.length === 0) return []
  const { data, error } = await getSupabaseAdmin()
    .from("wallpapers")
    .select("id,name,category")
    .in("id", [...ids])
    .eq("is_publicly_listed", false)
  if (error) throw new Error(error.message)
  return (data ?? []) as RemovedWallpaper[]
}
