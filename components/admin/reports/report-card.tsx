"use client"

/** One reported wallpaper: its picture, why, in whose words, and what to do. */

import { ImageOff } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { Badge, Panel } from "@/components/admin/ui"
import { Button } from "@/components/ui/button"
import { formatRelativeTime } from "@/lib/admin/format"
import type { AdminReport, ReportResolution } from "@/lib/admin/reports"
import { WALLPAPER_REPORT_REASONS } from "@/lib/support/shared"

const NOTES_SHOWN = 3

function reasonLabel(id: string) {
  return WALLPAPER_REPORT_REASONS.find((reason) => reason.id === id)?.label ?? id
}

/** The two that can't wait. */
function isUrgent(id: string) {
  return id === "inappropriate" || id === "copyright"
}

export function ReportCard({
  report,
  saving,
  onResolve,
}: Readonly<{
  report: AdminReport
  saving: boolean
  onResolve: (resolution: ReportResolution | null) => void
}>) {
  const [showAll, setShowAll] = useState(false)
  const { item, resolution } = report
  const notes = showAll ? report.notes : report.notes.slice(0, NOTES_SHOWN)

  return (
    <Panel className="flex flex-col gap-4 p-4 sm:flex-row">
      <div className="flex aspect-video w-full shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-paper-sunk text-ink-faint sm:w-52 sm:self-start">
        {item ? (
          // eslint-disable-next-line @next/next/no-img-element -- CDN thumbnail, already sized
          <img
            src={item.imageUrl}
            alt=""
            loading="lazy"
            className="size-full object-cover"
          />
        ) : (
          <ImageOff aria-hidden className="size-5" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h2 className="truncate text-[15px] font-semibold tracking-[-0.016em] text-ink-strong">
          {item?.name ?? report.itemId}
        </h2>
        <p className="mt-0.5 text-[12px] text-ink-soft">
          {[
            item
              ? report.kind === "still"
                ? "Still"
                : item.category
              : "Not in MacWall anymore",
            `${report.people} ${report.people === 1 ? "person" : "people"}`,
            formatRelativeTime(report.latestAt),
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {report.reasons.map((reason) => (
            <Badge key={reason.id} tone={isUrgent(reason.id) ? "red" : "amber"}>
              {reasonLabel(reason.id)}
              {reason.count > 1 ? ` × ${reason.count}` : ""}
            </Badge>
          ))}
          {resolution ? (
            <Badge tone={resolution === "fixed" ? "green" : "neutral"}>
              {resolution === "fixed" ? "Fixed" : "Nothing wrong"}
            </Badge>
          ) : null}
        </div>

        {notes.length > 0 ? (
          <ul className="mt-3 grid gap-2">
            {notes.map((note, index) => (
              <li
                key={`${note.at}-${index}`}
                className="rounded-[10px] bg-paper-alt px-3 py-2"
              >
                {note.details ? (
                  <p className="text-[13px] break-words whitespace-pre-wrap text-ink-strong">
                    {note.details}
                  </p>
                ) : null}
                <p className="text-[12px] text-ink-soft">
                  {[
                    reasonLabel(note.reason),
                    note.source === "app"
                      ? `App${note.appVersion ? ` ${note.appVersion}` : ""}`
                      : "Website",
                    formatRelativeTime(note.at),
                  ].join(" · ")}
                  {note.email ? (
                    <>
                      {" · "}
                      <a
                        href={`mailto:${note.email}`}
                        className="text-link hover:underline"
                      >
                        {note.email}
                      </a>
                    </>
                  ) : null}
                </p>
              </li>
            ))}
          </ul>
        ) : null}
        {report.notes.length > NOTES_SHOWN ? (
          <button
            type="button"
            className="mt-2 text-[12px] font-medium text-link hover:underline"
            onClick={() => setShowAll((shown) => !shown)}
          >
            {showAll ? "Show fewer" : `Show all ${report.notes.length}`}
          </button>
        ) : null}
      </div>

      <div className="flex shrink-0 flex-wrap items-start gap-2 sm:w-32 sm:flex-col sm:items-stretch">
        {resolution ? (
          <Button
            variant="outline"
            size="sm"
            disabled={saving}
            onClick={() => onResolve(null)}
          >
            Open again
          </Button>
        ) : (
          <>
            <Button
              size="sm"
              disabled={saving}
              onClick={() => onResolve("fixed")}
            >
              Fixed
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={saving}
              onClick={() => onResolve("dismissed")}
            >
              Nothing wrong
            </Button>
          </>
        )}
        {item && report.kind === "wallpaper" ? (
          <Button variant="outline" size="sm" asChild>
            <Link
              href={`/admin/wallpapers?q=${encodeURIComponent(report.itemId)}`}
            >
              Edit
            </Link>
          </Button>
        ) : null}
      </div>
    </Panel>
  )
}
