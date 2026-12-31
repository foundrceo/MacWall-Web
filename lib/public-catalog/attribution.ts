import type { PublicWallpaper } from "@/lib/public-catalog/types"

type AttributionFields = Pick<
  PublicWallpaper,
  "authorDisplayName" | "originType"
>

/**
 * The author shown on public pages: the name on the wallpaper's record
 * (`author_display_name`), or null when none was recorded. Nothing stands in
 * for a missing name. MacWall is never the credit, whatever the record's
 * origin (owner decision, 2026-12-31), and who uploaded a wallpaper says
 * nothing about who made it.
 */
export function wallpaperNamedAuthor(
  wallpaper: Pick<PublicWallpaper, "authorDisplayName">
): string | null {
  return wallpaper.authorDisplayName?.trim() || null
}

/** Submitted by someone in the community (named or not). */
export function isCommunitySubmission(
  wallpaper: Pick<PublicWallpaper, "originType">
): boolean {
  return wallpaper.originType === "community_upload"
}

/**
 * Short source line for the details panel: the author when one is recorded,
 * "Community upload" for an unnamed submission (as a byline "Community" reads
 * like a person's name), null otherwise.
 */
export function wallpaperSourceLabel(
  wallpaper: AttributionFields
): string | null {
  const author = wallpaperNamedAuthor(wallpaper)
  if (author) return author
  return isCommunitySubmission(wallpaper) ? "Community upload" : null
}
