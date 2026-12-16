import {
  formatChangelogVersion,
  type ChangelogSectionKind,
} from "@/lib/changelog/types"
import { macwall } from "@/lib/macwall-site"

/** First public MacWall semver shown on the changelog. */
export const CHANGELOG_FIRST_PUBLIC_VERSION = "1.3"

export type ChangelogPageCopy = {
  lead: string
  omittedNote: string
  autoUpdateNote: string
  syncedLabel: string | null
}

/** The page's intro: what it is, for people using MacWall. */
export const CHANGELOG_PAGE_LEAD =
  "What's new in every MacWall release, newest first."

export function buildChangelogPageCopy(input: {
  latestVersion: string | null
  syncedAt: string | null
}): ChangelogPageCopy {
  const latestLabel = input.latestVersion
    ? formatChangelogVersion(input.latestVersion)
    : null

  const omittedNote = `Older releases before v${CHANGELOG_FIRST_PUBLIC_VERSION} predate the public MacWall launch and are intentionally omitted.`

  const autoUpdateNote = latestLabel
    ? `Auto-update is on by default. Already running ${macwall.name}? You're up to date on ${latestLabel}.`
    : `Auto-update is on by default. Already running ${macwall.name}? You're up to date.`

  // No "synced" line: how the page is made is not for people reading it.
  const syncedLabel = null

  return {
    lead: CHANGELOG_PAGE_LEAD,
    omittedNote,
    autoUpdateNote,
    syncedLabel,
  }
}

/** SEO metadata description — static fallback for crawlers. */
export const CHANGELOG_SEO_DESCRIPTION =
  "See what's new in MacWall for Mac. Browse features, improvements and fixes by release date and version number, starting with the latest update."

export function isChangelogSectionKind(
  value: string
): value is ChangelogSectionKind {
  switch (value as ChangelogSectionKind) {
    case "highlights":
    case "features":
    case "improvements":
    case "fixes":
      return true
    default:
      return false
  }
}
