import { getR2PublicBaseUrl } from "@/lib/env/catalog-storage"
import { catalogPublicThumbUrlFromKey } from "@/lib/macwall-catalog-urls"
import { wallpaperShareUrl } from "@/lib/public-catalog/urls"

const AVATAR_URL = "https://macwall.app/MacWall.png"
const ALL_WALLPAPERS_URL = "https://macwall.app/wallpapers"
const UPLOAD_URL = "https://macwall.app/upload"
/** The Wallpaper Drops role color, so the cards match the ping. */
const CARD_ACCENT = 0xaa00ff

/** Discord's "Components V2" message flag: the layout is all components. */
export const IS_COMPONENTS_V2 = 1 << 15
/**
 * Discord allows 40 components per message, nested ones included. A card is
 * 5 (container, gallery, section, text, button), the headline 1 and the
 * footer 5, so 6 cards fit.
 */
export const CARDS_PER_MESSAGE = 6
export const MAX_COMPONENTS = 40
/** One drop shows at most this many cards; the rest are one link away. */
export const MAX_CARDS_PER_DROP = 18

/** The columns of a newly listed wallpaper the post needs. */
export type NewWallpaper = {
  id: string
  name: string
  category: string
  thumb_key: string
  author_display_name: string | null
  created_at: string
}

type LinkButton = {
  type: 2
  style: 5
  label: string
  url: string
  emoji?: { name: string }
}
type TextDisplay = { type: 10; content: string }
type Section = { type: 9; components: TextDisplay[]; accessory: LinkButton }
type MediaGallery = {
  type: 12
  items: { media: { url: string }; description?: string }[]
}
type Separator = { type: 14; divider: boolean; spacing: 1 | 2 }
type ActionRow = { type: 1; components: LinkButton[] }
export type Container = {
  type: 17
  accent_color: number
  components: (MediaGallery | Section | TextDisplay)[]
}
export type MessageComponent =
  | TextDisplay
  | Container
  | Separator
  | ActionRow

export type WallpaperWebhookPayload = {
  username: string
  avatar_url: string
  flags: number
  components: MessageComponent[]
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

function linkButton(label: string, url: string, emoji?: string): LinkButton {
  return {
    type: 2,
    style: 5,
    label,
    url,
    ...(emoji ? { emoji: { name: emoji } } : {}),
  }
}

/**
 * One wallpaper as a card: the poster full width, then its name over
 * category and creator, with a "Get wallpaper" button that opens its page.
 */
export function wallpaperCard(wallpaper: NewWallpaper): Container {
  const name = plain(wallpaper.name).slice(0, 120) || "New wallpaper"
  const facts = [plain(wallpaper.category) || "Wallpaper"]
  const author = plain(wallpaper.author_display_name ?? "")
  if (author) facts.push(`by ${author}`)
  return {
    type: 17,
    accent_color: CARD_ACCENT,
    components: [
      {
        type: 12,
        // No alt text: Discord badges it "ALT" on the image, and the name
        // sits right under it.
        items: [{ media: { url: wallpaperImageUrl(wallpaper.thumb_key) } }],
      },
      {
        type: 9,
        components: [
          { type: 10, content: `### ${name}\n-# ${facts.join("  ·  ")}` },
        ],
        accessory: linkButton("Get wallpaper", wallpaperShareUrl(wallpaper)),
      },
    ],
  }
}

function headline(count: number, roleId: string | null): TextDisplay {
  const title =
    count === 1 ? "## 🎨 New wallpaper" : `## 🎨 ${count} new wallpapers`
  return {
    type: 10,
    content: [
      ...(roleId ? [`<@&${roleId}>`] : []),
      title,
      "Live now in MacWall. Tap **Get wallpaper** to open one.",
    ].join("\n"),
  }
}

function footer(hidden: number): MessageComponent[] {
  const lines = [
    ...(hidden > 0 ? [`**+${hidden} more** in this drop on macwall.app`] : []),
    "-# Made a wallpaper? Upload it and get credited on every card.",
  ]
  return [
    { type: 14, divider: true, spacing: 1 },
    { type: 10, content: lines.join("\n") },
    {
      type: 1,
      components: [
        linkButton("Browse all", ALL_WALLPAPERS_URL, "🖼️"),
        linkButton("Upload yours", UPLOAD_URL, "⬆️"),
      ],
    },
  ]
}

/** Every component in a message, nested ones included (Discord's count). */
export function countComponents(components: readonly unknown[]): number {
  let total = 0
  for (const component of components) {
    total += 1
    const value = component as {
      components?: unknown[]
      accessory?: unknown
    }
    if (Array.isArray(value.components))
      total += countComponents(value.components)
    if (value.accessory) total += 1
  }
  return total
}

/**
 * The messages for one drop, oldest wallpaper first: the first opens with
 * the headline (and the Wallpaper Drops ping), then up to 6 cards a message;
 * the last ends with Browse all / Upload yours. A drop bigger than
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
      flags: IS_COMPONENTS_V2,
      components: shown.slice(i, i + CARDS_PER_MESSAGE).map(wallpaperCard),
      allowed_mentions: { parse: [] },
    })
  }
  const first = payloads[0]!
  first.components.unshift(headline(wallpapers.length, roleId))
  if (roleId) first.allowed_mentions = { parse: [], roles: [roleId] }
  payloads[payloads.length - 1]!.components.push(...footer(hidden))
  return payloads
}

/**
 * A webhook only lays out components when asked to; link buttons are the
 * kind a plain (not app-owned) webhook may send.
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
