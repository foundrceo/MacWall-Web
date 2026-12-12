"use client"

/** Everything that happened to one upload, oldest first, as a timeline. */

import { Skeleton, toneSolid } from "@/components/admin/ui"
import { cn } from "@/lib/utils"

import type { ModerationLogState } from "./review-data"
import { DetailSection } from "./review-section"
import { EVENT_META, formatDateTime } from "./review-types"

export function ReviewModerationLog({
  state,
  onRetry,
}: Readonly<{ state: ModerationLogState; onRetry: () => void }>) {
  return (
    <DetailSection title="Moderation log">
      {state.status === "loading" ? (
        <div aria-hidden className="space-y-3">
          <Skeleton className="h-3.5 w-4/5" />
          <Skeleton className="h-3.5 w-3/5" />
        </div>
      ) : state.status === "error" ? (
        <p className="text-[13px] text-ink-soft">
          The log couldn&apos;t be loaded.{" "}
          <button
            type="button"
            onClick={onRetry}
            className="rounded-[4px] font-medium text-link outline-none hover:underline hover:underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
          >
            Try again
          </button>
        </p>
      ) : state.events.length === 0 ? (
        <p className="text-[13px] text-ink-soft">
          No activity recorded for this upload.
        </p>
      ) : (
        <ol>
          {state.events.map((event, index) => {
            const meta = EVENT_META[event.action]
            const last = index === state.events.length - 1
            return (
              <li key={event.id} className="relative pb-4 pl-5 last:pb-0">
                {last ? null : (
                  <span
                    aria-hidden
                    className="absolute top-3 bottom-0 left-[3px] w-px bg-line-soft"
                  />
                )}
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-[6px] left-0 size-[7px] rounded-full",
                    toneSolid[meta?.tone ?? "neutral"]
                  )}
                />
                <p className="text-[13px] font-medium text-ink-strong">
                  {meta?.label ?? event.action}
                </p>
                <p className="mt-0.5 text-[12px] text-ink-soft">
                  {event.actor}
                  <span aria-hidden className="mx-1.5 text-ink-faint">
                    ·
                  </span>
                  <time dateTime={event.createdAt}>
                    {formatDateTime(event.createdAt)}
                  </time>
                </p>
                {event.notes ? (
                  <p className="mt-1.5 rounded-[8px] bg-paper-alt px-2.5 py-2 text-[13px] break-words whitespace-pre-wrap text-ink-strong">
                    {event.notes}
                  </p>
                ) : null}
              </li>
            )
          })}
        </ol>
      )}
    </DetailSection>
  )
}
