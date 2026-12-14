import { getR2PublicBaseUrl } from "@/lib/env/catalog-storage"
import { catalogPublicThumbUrlFromKey } from "@/lib/macwall-catalog-urls"
import { wallpaperShareUrl } from "@/lib/public-catalog/urls"

const AVATAR_URL = "https://macwall.app/MacWall.png"
const ALL_WALLPAPERS_URL = "https://macwall.app/wallpapers"
const UPLOAD_URL = "https://macwall.app/upload"
/** The Wallpaper Drops role color, so the cards match the ping. */
const CARD_COLOR = 0xaa00ff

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
  resolution?: string | null
  duration_seconds?: number | null
  file_size_bytes?: number | null
  created_at: string
}

type EmbedField = { name: string; value: string; inline: true }
export type WallpaperCard = {
  title: string
  url: string
  color: number
  fields: EmbedField[]
  image: { url: string }
  footer: { text: string; icon_url: string }
  timestamp: string
}
type LinkButton = {
  type: 2
  style: 5
  label: string
  url: string
  emoji: { name: string }
}
type ActionRow = { type: 1; components: LinkButton[] }

export type WallpaperWebhookPayload = {
  username: string
  avatar_url: string
  content?: string
  embeds: WallpaperCard[]
  components?: ActionRow[]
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
 * The poster at 1280×720 as JPEG: the wallpaper's own 16:9 shape, sharp at
 * the width Discord draws a card, light enough to load at once. Non-CDN
 * posters (local dev) pass through.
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

/** 12.7 → "0:13", 170 → "2:50". */
export function loopLength(seconds: number | null | undefined): string | null {
  if (!seconds || !Number.isFinite(seconds) || seconds <= 0) return null
  const total = Math.round(seconds)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`
}

/** 19133950 → "18 MB". */
export function fileSize(bytes: number | null | undefined): string | null {
  if (!bytes || !Number.isFinite(bytes) || bytes <= 0) return null
  const mb = bytes / (1024 * 1024)
  return mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${Math.max(1, Math.round(mb))} MB`
}

function field(name: string, value: string): EmbedField {
  return { name, value, inline: true }
}

/**
 * One wallpaper as a compact card: its name (linking to its page) over a
 * 3-column grid of what it is, then the poster.
 */
export function wallpaperCard(wallpaper: NewWallpaper): WallpaperCard {
  const url = wallpaperShareUrl(wallpaper)
  const fields = [
    field("🏷️ Category", plain(wallpaper.category) || "Wallpaper"),
    field("👤 Creator", plain(wallpaper.author_display_name ?? "") || "MacWall"),
  ]
  const quality = qualityLabel(wallpaper.resolution)
  if (quality) fields.push(field("📐 Quality", quality))
  const loop = loopLength(wallpaper.duration_seconds)
  if (loop) fields.push(field("⏱️ Loop", loop))
  const size = fileSize(wallpaper.file_size_bytes)
  if (size) fields.push(field("💾 Size", size))
  fields.push(field("🔗 Link", `[Open on web](${url})`))
  return {
    title: plain(wallpaper.name).slice(0, 256) || "New wallpaper",
    url,
    color: CARD_COLOR,
    fields,
    image: { url: wallpaperImageUrl(wallpaper.thumb_key) },
    footer: { text: "MacWall · New wallpaper", icon_url: AVATAR_URL },
    timestamp: new Date(wallpaper.created_at).toISOString(),
  }
}

function linkButton(label: string, url: string, emoji: string): LinkButton {
  return { type: 2, style: 5, label, url, emoji: { name: emoji } }
}

/**
 * The messages for one drop, oldest wallpaper first: the first opens with
 * the headline (and the Wallpaper Drops ping), then up to 10 cards a message;
 * the last ends with Browse all / Upload yours buttons. A drop bigger than
 * MAX_CARDS_PER_DROP shows the first ones and points to the rest.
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
      embeds: shown.slice(i, i + CARDS_PER_MESSAGE).map(wallpaperCard),
      allowed_mentions: { parse: [] },
    })
  }

  const first = payloads[0]!
  first.content = [
    ...(roleId ? [`<@&${roleId}>`] : []),
    wallpapers.length === 1
      ? "## 🎨 New wallpaper"
      : `## 🎨 ${wallpapers.length} new wallpapers`,
    "Live now in MacWall.",
  ].join("\n")
  if (roleId) first.allowed_mentions = { parse: [], roles: [roleId] }

  const last = payloads[payloads.length - 1]!
  if (hidden > 0) {
    last.content = [
      ...(last === first ? [first.content] : []),
      `**+${hidden} more** in this drop on macwall.app`,
    ].join("\n")
  }
  last.components = [
    {
      type: 1,
      components: [
        linkButton("Browse all", ALL_WALLPAPERS_URL, "🖼️"),
        linkButton("Upload yours", UPLOAD_URL, "⬆️"),
      ],
    },
  ]
  return payloads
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
