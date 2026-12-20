import "server-only"

import { cache } from "react"

import { getChangelogPageData } from "@/lib/changelog/get-changelog-releases"
import snapshot from "@/lib/release/current-release.json"
import { compareVersions, releaseHeadline } from "@/lib/release/headline"

export type CurrentRelease = {
  version: string
  dateIso: string
  dateLabel: string
  /** What is new, in a line, from the release's own highlights. */
  headline: string | null
}

export function releaseDateLabel(dateIso: string): string {
  return new Date(dateIso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  })
}

/**
 * The MacWall people can download right now: the live updater's version, so a
 * shipped release shows on the site by itself. `current-release.json` (the
 * version at the last site build, `scripts/sync-release.mjs`) stands in when
 * the feed can't be read, and an older feed never wins over it.
 */
export const getCurrentRelease = cache(async (): Promise<CurrentRelease> => {
  const built: CurrentRelease = {
    version: snapshot.version,
    dateIso: snapshot.dateIso,
    dateLabel: releaseDateLabel(snapshot.dateIso),
    headline: snapshot.headline,
  }
  try {
    const data = await getChangelogPageData()
    const version = data.updaterVersion
    if (!version || compareVersions(version, built.version) < 0) return built
    const release = data.releases.find((entry) => entry.version === version)
    if (!release) return built
    const highlights =
      release.sections.find((section) => section.kind === "highlights")
        ?.items ?? []
    return {
      version,
      dateIso: release.date,
      dateLabel: releaseDateLabel(release.date),
      headline:
        releaseHeadline(highlights) ??
        (version === built.version ? built.headline : null),
    }
  } catch {
    return built
  }
})
