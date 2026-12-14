import {
  catalogOpenGraphImageUrl,
  catalogPublicThumbUrlFromKey,
} from "@/lib/macwall-catalog-urls"
import { wallpaperShareUrl } from "@/lib/public-catalog/urls"

const AVATAR_URL = "https://macwall.app/MacWall.png"
const ALL_WALLPAPERS_URL = "https://macwall.app/wallpapers"
const UPLOAD_URL = "https://macwall.app/upload"
/** The Wallpaper Drops role color, so the cards match the ping. */
const EMBED_COLOR = 0xaa00ff
/** Discord allows 10 embeds per message. */
export const CARDS_PER_MESSAGE = 10
/** One drop shows at most this many cards; the rest are one link away. */
export const MAX_CARDS_PER_DROP = 20

/** The columns of a newly listed wallpaper the post needs. */
export type NewWallpaper = {
  id: string
  name: string
  category: string
  thumb_key: string
  author_display_name: string | null
  created_at: string
}

export type DiscordEmbed = {
  title: string
  url: string
  description: string
  color: number
  image: { url: string }
  timestamp: string
}

export type WallpaperWebhookPayload = {
  username: string
  avatar_url: string
  content?: string
  embeds: DiscordEmbed[]
  allowed_mentions: { parse: []; roles?: string[] }
}

/** A Discord snowflake, so a bad env value never turns into a ping. */
function roleIdOrNull(roleId: string | null | undefined): string | null {
  const id = roleId?.trim() ?? ""
  return /^\d{17,20}$/.test(id) ? id : null
}

/** The poster as a 1200×630 JPEG (what link previews use), else the raw JPG. */
export function wallpaperImageUrl(thumbKey: string): string {
  const thumb = catalogPublicThumbUrlFromKey(thumbKey)
  return catalogOpenGraphImageUrl(thumb) ?? thumb
}

/** One wallpaper as a card: big preview, its name linking to its page. */
export function wallpaperEmbed(wallpaper: NewWallpaper): DiscordEmbed {
  const url = wallpaperShareUrl(wallpaper)
  const facts = [`🏷️ ${wallpaper.category.trim() || "Wallpaper"}`]
  const author = wallpaper.author_display_name?.trim()
  if (author) facts.push(`🎨 by **${author}**`)
  return {
    title: wallpaper.name.trim().slice(0, 256) || "New wallpaper",
    url,
    description: `${facts.join("  ·  ")}\n[Get it on MacWall ↗](${url})`,
    color: EMBED_COLOR,
    image: { url: wallpaperImageUrl(wallpaper.thumb_key) },
    timestamp: new Date(wallpaper.created_at).toISOString(),
  }
}

function headline(count: number): string {
  return count === 1
    ? "# 🎨 New wallpaper just dropped"
    : `# 🎨 ${count} new wallpapers just dropped`
}

/**
 * The messages for one drop, oldest wallpaper first: the first message pings
 * Wallpaper Drops under a headline, then up to 10 cards per message. A drop
 * bigger than MAX_CARDS_PER_DROP shows the first ones and links the rest.
 */
export function buildWallpaperDropPayloads(
  wallpapers: readonly NewWallpaper[],
  options: { roleId?: string | null } = {}
): WallpaperWebhookPayload[] {
  if (wallpapers.length === 0) return []
  const roleId = roleIdOrNull(options.roleId)
  const shown = wallpapers.slice(0, MAX_CARDS_PER_DROP)
  const hidden = wallpapers.length - shown.length

  const payloads: WallpaperWebhookPayload[] = []
  for (let i = 0; i < shown.length; i += CARDS_PER_MESSAGE) {
    payloads.push({
      username: "MacWall",
      avatar_url: AVATAR_URL,
      embeds: shown.slice(i, i + CARDS_PER_MESSAGE).map(wallpaperEmbed),
      allowed_mentions: { parse: [] },
    })
  }

  const first = payloads[0]!
  first.content = [
    ...(roleId ? [`<@&${roleId}>`] : []),
    headline(wallpapers.length),
    "Live now in the MacWall app. Tap a name to open it.",
  ].join("\n")
  if (roleId) first.allowed_mentions = { parse: [], roles: [roleId] }

  const last = payloads[payloads.length - 1]!
  last.content = [
    ...(last === first ? [first.content] : []),
    ...(hidden > 0
      ? [`**+${hidden} more** → <${ALL_WALLPAPERS_URL}>`]
      : []),
    `-# Made one? Share it with everyone: <${UPLOAD_URL}>`,
  ].join("\n")

  return payloads
}

/** What has been posted: the newest created_at and every id posted at it. */
export type PostedMarker = { at: string; ids: string[] }

export function parsePostedMarker(raw: string | null): PostedMarker | null {
  if (!raw) return null
  try {
    const value = JSON.parse(raw) as Partial<PostedMarker>
    if (typeof value.at !== "string" || Number.isNaN(Date.parse(value.at)))
      return null
    const ids = Array.isArray(value.ids)
      ? value.ids.filter((id): id is string => typeof id === "string")
      : []
    return { at: value.at, ids }
  } catch {
    return null
  }
}

/**
 * The marker after posting `posted` (sorted oldest first) on top of
 * `previous`: rows that share the newest timestamp are all remembered, so a
 * `created_at >= at` read never posts them twice.
 */
export function nextPostedMarker(
  previous: PostedMarker | null,
  posted: readonly NewWallpaper[]
): PostedMarker | null {
  const newest = posted[posted.length - 1]
  if (!newest) return previous
  const at = newest.created_at
  const atMs = Date.parse(at)
  const ids = posted
    .filter((row) => Date.parse(row.created_at) === atMs)
    .map((row) => row.id)
  if (previous && Date.parse(previous.at) === atMs) ids.push(...previous.ids)
  return { at, ids: [...new Set(ids)] }
}

/**
 * Which of the rows read since the marker go out now. A bulk upload inserts
 * its rows over a few minutes, so nothing goes out while the newest row is
 * younger than `settleMs` (the drop is still landing) — unless the oldest has
 * waited `maxWaitMs`, then the settled ones go.
 */
export function wallpapersReadyToPost(
  rows: readonly NewWallpaper[],
  marker: PostedMarker | null,
  now: number,
  { settleMs = 3 * 60_000, maxWaitMs = 30 * 60_000 } = {}
): NewWallpaper[] {
  const seen = new Set(marker?.ids ?? [])
  const markerMs = marker ? Date.parse(marker.at) : -Infinity
  const pending = rows
    .filter((row) => !seen.has(row.id))
    .filter((row) => Date.parse(row.created_at) >= markerMs)
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))
  if (pending.length === 0) return []
  const newestMs = Date.parse(pending[pending.length - 1]!.created_at)
  if (now - newestMs >= settleMs) return pending
  const oldestMs = Date.parse(pending[0]!.created_at)
  if (now - oldestMs < maxWaitMs) return []
  return pending.filter((row) => now - Date.parse(row.created_at) >= settleMs)
}
