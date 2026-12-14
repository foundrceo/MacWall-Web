import { getR2PublicBaseUrl } from "@/lib/env/catalog-storage"
import { catalogPublicThumbUrlFromKey } from "@/lib/macwall-catalog-urls"
import { wallpaperShareUrl } from "@/lib/public-catalog/urls"

const AVATAR_URL = "https://macwall.app/MacWall.png"
const ALL_WALLPAPERS_URL = "https://macwall.app/wallpapers"
const UPLOAD_URL = "https://macwall.app/upload"
/** The Wallpaper Drops role color, so the cards match the ping. */
const CARD_COLOR = 0xaa00ff

/** Discord's "Components V2" message flag: the layout is all components. */
export const IS_COMPONENTS_V2 = 1 << 15
/** Discord's limit on components in one message, nested ones counted. */
export const MAX_COMPONENTS = 40
/**
 * A row is 4 components (section, text, thumbnail, separator); the card,
 * headline, closing divider, button row and its 2 buttons are 6 more.
 */
export const CARDS_PER_MESSAGE = 8
/** One drop shows at most this many rows; the rest are one link away. */
export const MAX_CARDS_PER_DROP = 16

/** The columns of a newly listed wallpaper the post needs. */
export type NewWallpaper = {
  id: string
  name: string
  category: string
  thumb_key: string
  author_display_name: string | null
  resolution?: string | null
  duration_seconds?: number | null
  file_size_bytes?: number | null
  created_at: string
}

type LinkButton = {
  type: 2
  style: 5
  label: string
  url: string
  emoji: { name: string }
}
type TextDisplay = { type: 10; content: string }
type Thumbnail = { type: 11; media: { url: string } }
export type WallpaperRow = {
  type: 9
  components: [TextDisplay]
  accessory: Thumbnail
}
type Separator = { type: 14; divider: boolean; spacing: 1 | 2 }
type ActionRow = { type: 1; components: LinkButton[] }
export type DropCard = {
  type: 17
  accent_color: number
  components: (TextDisplay | WallpaperRow | Separator | ActionRow)[]
}

export type WallpaperWebhookPayload = {
  username: string
  avatar_url: string
  flags: number
  components: [DropCard]
  allowed_mentions: { parse: []; roles?: string[] }
}

/** A Discord snowflake, so a bad env value never turns into a ping. */
function roleIdOrNull(roleId: string | null | undefined): string | null {
  const id = roleId?.trim() ?? ""
  return /^\d{17,20}$/.test(id) ? id : null
}

/** Markdown in a name or credit must not restyle the card. */
function plain(text: string): string {
  return text.replace(/([\\*_~`|>#[\]()])/g, "\\$1").replace(/\s+/g, " ").trim()
}

/**
 * The poster at 1280×720 as JPEG: the wallpaper's own 16:9 shape, sharp
 * when Discord opens it, light enough to load at once. Non-CDN posters
 * (local dev) pass through.
 */
export function wallpaperImageUrl(thumbKey: string): string {
  const thumb = catalogPublicThumbUrlFromKey(thumbKey)
  const base = getR2PublicBaseUrl()
  if (!thumb.startsWith(`${base}/`) || !base.startsWith("https://")) return thumb
  return `${base}/cdn-cgi/image/width=1280,height=720,fit=cover,quality=85,format=jpeg,onerror=redirect${thumb.slice(base.length)}`
}

/** "3840x2160" or "3840×2160" → "4K", "1080p"…; null when unreadable. */
export function qualityLabel(resolution: string | null | undefined): string | null {
  const match = resolution?.match(/(\d{3,5})\s*[x×]\s*(\d{3,5})/i)
  if (!match) return null
  const long = Math.max(Number(match[1]), Number(match[2]))
  if (long >= 7680) return "8K"
  if (long >= 5120) return "5K"
  if (long >= 3840) return "4K"
  if (long >= 2560) return "1440p"
  if (long >= 1920) return "1080p"
  return "HD"
}

/** 12.7 → "13s loop", 170 → "2m 50s loop". */
export function loopLength(seconds: number | null | undefined): string | null {
  if (!seconds || !Number.isFinite(seconds) || seconds <= 0) return null
  const total = Math.max(1, Math.round(seconds))
  const minutes = Math.floor(total / 60)
  const rest = total % 60
  if (minutes === 0) return `${rest}s loop`
  return rest ? `${minutes}m ${rest}s loop` : `${minutes}m loop`
}

/**
 * One wallpaper as a list row: its name in bold (opens its page), one line
 * of what it is, the creator, and a small poster on the right.
 */
export function wallpaperRow(wallpaper: NewWallpaper): WallpaperRow {
  const url = wallpaperShareUrl(wallpaper)
  const name = plain(wallpaper.name).slice(0, 120) || "New wallpaper"
  const facts = [
    plain(wallpaper.category) || "Wallpaper",
    qualityLabel(wallpaper.resolution),
    loopLength(wallpaper.duration_seconds),
  ].filter(Boolean)
  const author = plain(wallpaper.author_display_name ?? "")
  const lines = [`**[${name}](${url})**`, facts.join(" · ")]
  if (author) lines.push(`-# by ${author}`)
  return {
    type: 9,
    components: [{ type: 10, content: lines.join("\n") }],
    accessory: {
      type: 11,
      media: { url: wallpaperImageUrl(wallpaper.thumb_key) },
    },
  }
}

function linkButton(label: string, url: string, emoji: string): LinkButton {
  return { type: 2, style: 5, label, url, emoji: { name: emoji } }
}

/** Every component in a message, nested ones included (Discord's count). */
export function countComponents(components: readonly unknown[]): number {
  let total = 0
  for (const component of components) {
    total += 1
    const value = component as { components?: unknown[]; accessory?: unknown }
    if (Array.isArray(value.components))
      total += countComponents(value.components)
    if (value.accessory) total += 1
  }
  return total
}

/**
 * The messages for one drop, oldest wallpaper first. Each is one card: the
 * first opens with the headline (and the Wallpaper Drops ping), then a row
 * per wallpaper (8 a card), and the last closes with Browse all / Upload
 * yours. A drop bigger than MAX_CARDS_PER_DROP lists the first ones and
 * points to the rest.
 */
export function buildWallpaperDropPayloads(
  wallpapers: readonly NewWallpaper[],
  options: { roleId?: string | null } = {}
): WallpaperWebhookPayload[] {
  if (wallpapers.length === 0) return []
  const roleId = roleIdOrNull(options.roleId)
  const shown = wallpapers.slice(0, MAX_CARDS_PER_DROP)
  const hidden = wallpapers.length - shown.length
  const chunks: NewWallpaper[][] = []
  for (let i = 0; i < shown.length; i += CARDS_PER_MESSAGE)
    chunks.push(shown.slice(i, i + CARDS_PER_MESSAGE))

  return chunks.map((chunk, index) => {
    const isFirst = index === 0
    const isLast = index === chunks.length - 1
    const card: DropCard = { type: 17, accent_color: CARD_COLOR, components: [] }
    if (isFirst) {
      card.components.push({
        type: 10,
        content: [
          ...(roleId ? [`<@&${roleId}>`] : []),
          wallpapers.length === 1
            ? "## 🎨 New wallpaper"
            : `## 🎨 ${wallpapers.length} new wallpapers`,
          "-# Live now in MacWall · tap a name to open it",
        ].join("\n"),
      })
      card.components.push({ type: 14, divider: true, spacing: 1 })
    }
    chunk.forEach((wallpaper, i) => {
      card.components.push(wallpaperRow(wallpaper))
      if (i < chunk.length - 1 || isLast)
        card.components.push({ type: 14, divider: true, spacing: 1 })
    })
    if (isLast) {
      if (hidden > 0)
        card.components.push({
          type: 10,
          content: `**+${hidden} more** in this drop on macwall.app`,
        })
      card.components.push({
        type: 1,
        components: [
          linkButton("Browse all", ALL_WALLPAPERS_URL, "🖼️"),
          linkButton("Upload yours", UPLOAD_URL, "⬆️"),
        ],
      })
    }
    return {
      username: "MacWall",
      avatar_url: AVATAR_URL,
      flags: IS_COMPONENTS_V2,
      components: [card],
      allowed_mentions:
        isFirst && roleId ? { parse: [], roles: [roleId] } : { parse: [] },
    }
  })
}

/**
 * A webhook only sends components (the link buttons) when asked to; link
 * buttons are the kind a plain (not app-owned) webhook may send.
 */
export function webhookUrlWithComponents(webhookUrl: string): string {
  const url = new URL(webhookUrl)
  url.searchParams.set("with_components", "true")
  return url.toString()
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
