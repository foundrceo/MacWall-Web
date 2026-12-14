import {
  sortChangelogSections,
  type ChangelogRelease,
  type ChangelogSectionKind,
} from "@/lib/changelog/types"

/** Discord's limit for an embed description. */
export const DISCORD_EMBED_DESCRIPTION_MAX = 4096

const CHANGELOG_URL = "https://macwall.app/changelog"
const AVATAR_URL = "https://macwall.app/MacWall.png"
const FOOTER_TEXT = "Update from the menu bar: MacWall › Check for Updates"
/** Apple system blue. */
const EMBED_COLOR = 0x0a84ff
const MORE_LINE = `…and more at ${CHANGELOG_URL}`

const SECTION_HEADERS: Record<ChangelogSectionKind, string> = {
  highlights: "Highlights",
  features: "New",
  improvements: "Improved",
  fixes: "Fixed",
}

export type DiscordWebhookPayload = {
  username: string
  avatar_url: string
  content?: string
  allowed_mentions: { parse: []; roles?: string[] }
  embeds: [
    {
      title: string
      url: string
      description: string
      timestamp: string
      color: number
      footer: { text: string }
    },
  ]
}

/** A Discord snowflake, so a bad env value never turns into a ping. */
function roleIdOrNull(roleId: string | null | undefined): string | null {
  const id = roleId?.trim() ?? ""
  return /^\d{17,20}$/.test(id) ? id : null
}

/** One line of plain text per item, never longer than the embed itself. */
function bulletLine(item: string): string {
  const text = item.replace(/\s+/g, " ").trim()
  const line = `• ${text}`
  return line.length > DISCORD_EMBED_DESCRIPTION_MAX
    ? `${line.slice(0, DISCORD_EMBED_DESCRIPTION_MAX - 1)}…`
    : line
}

/**
 * The release's sections as short bold headers with bullet lines, cut at a
 * whole line to fit Discord's 4096-character embed description.
 */
export function buildChangelogDescription(release: ChangelogRelease): string {
  const lines: string[] = []
  for (const section of sortChangelogSections(release.sections)) {
    const items = section.items.filter((item) => item.trim().length > 0)
    if (items.length === 0) continue
    if (lines.length > 0) lines.push("")
    lines.push(`**${SECTION_HEADERS[section.kind]}**`)
    for (const item of items) lines.push(bulletLine(item))
  }

  const full = lines.join("\n")
  if (full.length <= DISCORD_EMBED_DESCRIPTION_MAX) return full

  const budget = DISCORD_EMBED_DESCRIPTION_MAX - MORE_LINE.length - 2
  let kept = ""
  for (const line of lines) {
    const next = kept ? `${kept}\n${line}` : line
    if (next.length > budget) break
    kept = next
  }
  return `${kept.trimEnd()}\n\n${MORE_LINE}`
}

/** Release → Discord webhook body. Pings nobody unless a role id is given. */
export function buildChangelogWebhookPayload(
  release: ChangelogRelease,
  options: { roleId?: string | null } = {}
): DiscordWebhookPayload {
  const roleId = roleIdOrNull(options.roleId)
  const timestamp = Number.isFinite(Date.parse(release.date))
    ? new Date(release.date).toISOString()
    : new Date().toISOString()

  return {
    username: "MacWall",
    avatar_url: AVATAR_URL,
    ...(roleId ? { content: `<@&${roleId}>` } : {}),
    allowed_mentions: roleId ? { parse: [], roles: [roleId] } : { parse: [] },
    embeds: [
      {
        title: `MacWall ${release.version}`,
        url: CHANGELOG_URL,
        description: buildChangelogDescription(release),
        timestamp,
        color: EMBED_COLOR,
        footer: { text: FOOTER_TEXT },
      },
    ],
  }
}

/** True when version `a` is newer than `b` (numeric dot parts). */
export function isNewerVersion(a: string, b: string): boolean {
  const partsA = a.split(".").map((part) => Number.parseInt(part, 10) || 0)
  const partsB = b.split(".").map((part) => Number.parseInt(part, 10) || 0)
  for (let i = 0; i < Math.max(partsA.length, partsB.length); i += 1) {
    const diff = (partsA[i] ?? 0) - (partsB[i] ?? 0)
    if (diff !== 0) return diff > 0
  }
  return false
}
