"use client"

import { UserIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useRef, useState } from "react"

import type { PricingReview } from "@/lib/macwall-pricing-copy"
import { cn } from "@/lib/utils"

/** Let people read at their own pace. The track also supports native swipes. */
export function Feedback({ reviews }: { reviews: readonly PricingReview[] }) {
  const track = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  const show = (index: number) => {
    const el = track.current
    if (el) el.scrollTo({ left: index * el.clientWidth })
  }

  return (
    <div role="region" aria-roledescription="carousel" aria-label="MacWall feedback" className="mx-auto max-w-copy">
      <div
        ref={track}
        tabIndex={0}
        aria-live="polite"
        onScroll={({ currentTarget }) => {
          const { scrollLeft, clientWidth } = currentTarget
          if (clientWidth) setActive(Math.round(scrollLeft / clientWidth))
        }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
          event.preventDefault()
          show(active + (event.key === "ArrowRight" ? 1 : -1))
        }}
        className="scrollbar-none flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action motion-reduce:scroll-auto"
      >
        {reviews.map(({ name, quote, context }, index) => (
          <figure
            key={name}
            aria-hidden={index !== active}
            className="flex w-full shrink-0 snap-center flex-col items-center justify-end px-1 text-center"
          >
            <blockquote className="py-2 text-[22px] leading-[1.25] font-semibold tracking-[-0.016em] text-balance md:text-[34px] md:tracking-[-0.022em]">
              “{quote}”
            </blockquote>
            <figcaption className="mt-3 flex flex-wrap items-center justify-center gap-2 text-fine text-night-soft sm:text-[14px]">
              <span aria-hidden className="grid size-8 place-items-center overflow-hidden rounded-full bg-linear-to-b from-night-soft to-night-faint text-night-ink">
                <HugeiconsIcon icon={UserIcon} size={28} strokeWidth={1.5} className="translate-y-1 fill-current" />
              </span>
              <span className="font-semibold text-night-ink">{name}</span>
              <span aria-hidden>·</span>
              <span>{context}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="flex justify-center">
        {reviews.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            aria-label={`Show feedback from ${name}`}
            aria-pressed={index === active}
            onClick={() => show(index)}
            className="grid h-11 w-6 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-action"
          >
            <span className={cn(
              "h-1.5 rounded-full transition-[width,background-color] duration-200 ease-apple motion-reduce:transition-none",
              index === active ? "w-4 bg-night-ink" : "w-1.5 bg-night-faint"
            )} />
          </button>
        ))}
      </div>
    </div>
  )
}
