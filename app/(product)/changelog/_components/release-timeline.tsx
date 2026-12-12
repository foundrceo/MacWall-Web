import { Tile } from "@/components/product/tile"
import {
  CHANGELOG_SECTION_LABELS,
  formatChangelogVersion,
  sortChangelogSections,
  type ChangelogRelease,
} from "@/lib/changelog/types"
import { cn } from "@/lib/utils"

/**
 * Apple "What's new" timeline: one row per release, newest first. The left
 * rail carries the version, its date and a Mac or Web badge on a hairline
 * spine; the release notes sit in a tile on the right (under the rail on
 * phones). Same data and headings as before: h2 per release, h3 per kind.
 */

function formatReleaseDate(iso: string): string {
  const parsed = Date.parse(iso)
  if (!Number.isFinite(parsed)) return ""

  return new Date(parsed).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  })
}

function PlatformBadge({ web }: { web: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full px-2.5 text-fine leading-none font-semibold whitespace-nowrap",
        web ? "bg-action/10 text-link" : "bg-ink-strong text-white"
      )}
    >
      {web ? "Website" : "Mac app"}
    </span>
  )
}

function ReleaseRow({
  release,
  latest,
}: {
  release: ChangelogRelease
  latest: boolean
}) {
  const label = formatChangelogVersion(release.version, release.build)
  const web = label === "Web"
  const dateLabel = formatReleaseDate(release.date)
  const sections = sortChangelogSections(release.sections)
  const headingId = `release-${release.id}`

  return (
    <li className="relative">
      <article
        aria-labelledby={headingId}
        className="grid grid-cols-1 gap-4 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-10"
      >
        <div className="relative md:pt-7 md:pr-6">
          {/* Spine dot, on the rail's hairline (md and up). */}
          <span
            aria-hidden
            className={cn(
              "absolute top-[2.15rem] -right-[5px] hidden size-[9px] rounded-full ring-4 ring-paper-alt md:block",
              latest ? "bg-action" : "bg-ink-faint"
            )}
          />
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 md:flex-col md:items-start">
            <PlatformBadge web={web} />
            <h2
              id={headingId}
              className="text-[28px] leading-[1.143] font-semibold tracking-[0.007em] tabular-nums md:text-[32px] md:leading-[1.125] md:tracking-[0.004em]"
            >
              {label}
            </h2>
          </div>
          {dateLabel ? (
            <time
              dateTime={release.date}
              className="mt-1 block text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft"
            >
              {dateLabel}
            </time>
          ) : null}
        </div>

        <Tile tone="paper" padding="md" className="gap-7">
          {sections.map((section) => (
            <section
              key={section.kind}
              aria-label={CHANGELOG_SECTION_LABELS[section.kind]}
            >
              <h3 className="text-[17px] leading-[1.24] font-semibold tracking-[-0.022em] text-ink-strong">
                {CHANGELOG_SECTION_LABELS[section.kind]}
              </h3>
              <ul className="mt-3 space-y-2.5">
                {section.items.map((item) => (
                  <li
                    key={item}
                    className="grid grid-cols-[0.375rem_minmax(0,1fr)] items-start gap-x-3 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft"
                  >
                    <span
                      aria-hidden
                      className="mt-[0.66em] size-1.5 rounded-full bg-ink-faint"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </Tile>
      </article>
    </li>
  )
}

export function ReleaseTimeline({
  releases,
}: {
  releases: readonly ChangelogRelease[]
}) {
  if (releases.length === 0) {
    return (
      <Tile tone="paper" padding="lg" className="items-center text-center">
        <p className="text-[21px] leading-[1.19] font-semibold tracking-[0.011em]">
          No releases to show right now.
        </p>
        <p className="mt-2 text-[17px] leading-[1.47] tracking-[-0.022em] text-ink-soft">
          The release feed couldn&apos;t be read. Try again in a little while.
        </p>
      </Tile>
    )
  }

  return (
    <ol
      aria-label="Releases, newest first"
      className="relative space-y-10 md:space-y-14 md:before:absolute md:before:top-8 md:before:bottom-8 md:before:left-[12rem] md:before:w-px md:before:bg-line"
    >
      {releases.map((release, index) => (
        <ReleaseRow key={release.id} release={release} latest={index === 0} />
      ))}
    </ol>
  )
}
