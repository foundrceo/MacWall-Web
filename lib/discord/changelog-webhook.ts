import {
  sortChangelogSections,
  type ChangelogRelease,
  type ChangelogSectionKind,
} from "@/lib/changelog/types"

/** Discord's limit for a message's content. */
export const DISCORD_CONTENT_MAX = 2000

const CHANGELOG_URL = "https://macwall.app/changelog"
const AVATAR_URL = "https://macwall.app/MacWall.png"
/** One bullet stays short enough to read at a glance in a channel. */
const BULLET_MAX = 180

/** The same headers the team uses when it posts an update by hand. */
const SECTION_HEADERS: Record<ChangelogSectionKind, string> = {
  highlights: "✨ Highlights",
  features: "🆕 New",
  improvements: "💎 Improvements",
  fixes: "🛠️ Fixes",
}

const FOOTER = [
  "",
  "**Update:** MacWall menu bar › Check for Updates",
  `**Full notes:** <${CHANGELOG_URL}>`,
].join("\n")

export type DiscordWebhookPayload = {
  username: string
  avatar_url: string
  content: string
  allowed_mentions: { parse: []; roles?: string[] }
}

/** A Discord snowflake, so a bad env value never turns into a ping. */
function roleIdOrNull(roleId: string | null | undefined): string | null {
  const id = roleId?.trim() ?? ""
  return /^\d{17,20}$/.test(id) ? id : null
}

/**
 * One release-note item as a short bullet: its first sentence, cut at a word
 * if that is still long. The full text lives on the changelog page.
 */
export function shortBullet(item: string): string {
  const text = item.replace(/\s+/g, " ").trim()
  const firstSentence = text.split(/(?<=[.!?])\s+(?=[A-Z“"(])/)[0] ?? text
  if (firstSentence.length <= BULLET_MAX) return `- ${firstSentence}`
  const cut = firstSentence.slice(0, BULLET_MAX - 1)
  const atWord = cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:]+$/, "")
  return `- ${atWord}…`
}

/**
 * The post itself, written like the team's own announcements: a title, the
 * sections with emoji headers and short bullets, then how to update. Bullets
 * that don't fit Discord's 2000 characters become a "more in the full notes"
 * line; highlights come first, so they are the last to be cut.
 */
export function buildChangelogContent(
  release: ChangelogRelease,
  options: { roleId?: string | null } = {}
): string {
  const roleId = roleIdOrNull(options.roleId)
  const head = [
    ...(roleId ? [`<@&${roleId}>`] : []),
    `# MacWall ${release.version} is here`,
  ]

  type Block = { header: string; bullets: string[] }
  const blocks: Block[] = sortChangelogSections(release.sections)
    .map((section) => ({
      header: `### ${SECTION_HEADERS[section.kind]}`,
      bullets: section.items
        .filter((item) => item.trim().length > 0)
        .map(shortBullet),
    }))
    .filter((block) => block.bullets.length > 0)

  const total = blocks.reduce((sum, block) => sum + block.bullets.length, 0)
  const lines = [...head]
  let shown = 0

  const fits = (extra: string[], remaining: number) => {
    const more =
      remaining > 0 ? [`-# …and ${remaining} more in the full notes`] : []
    return (
      [...lines, ...extra, ...more, FOOTER].join("\n").length <=
      DISCORD_CONTENT_MAX
    )
  }

  for (const block of blocks) {
    const [first, ...rest] = block.bullets
    if (!first || !fits([block.header, first], total - shown - 1)) break
    lines.push(block.header, first)
    shown += 1
    for (const bullet of rest) {
      if (!fits([bullet], total - shown - 1)) break
      lines.push(bullet)
      shown += 1
    }
  }

  const remaining = total - shown
  if (remaining > 0) lines.push(`-# …and ${remaining} more in the full notes`)
  lines.push(FOOTER)
  return lines.join("\n")
}

/** Release → Discord webhook body. Pings nobody unless a role id is given. */
export function buildChangelogWebhookPayload(
  release: ChangelogRelease,
  options: { roleId?: string | null } = {}
): DiscordWebhookPayload {
  const roleId = roleIdOrNull(options.roleId)
  return {
    username: "MacWall",
    avatar_url: AVATAR_URL,
    content: buildChangelogContent(release, { roleId }),
    allowed_mentions: roleId ? { parse: [], roles: [roleId] } : { parse: [] },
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
