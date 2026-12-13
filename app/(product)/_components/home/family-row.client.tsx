"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"

import { ChevronLeftIcon, ChevronRightIcon } from "@/components/product/icons"

/**
 * A horizontal row of cards that scrolls inside itself (touch, trackpad,
 * keyboard) with Apple's round previous/next buttons under it: 44px on
 * phones (a full touch target, and the only sign there is more to see), 36px
 * from md up.
 * The slides are rendered on the server and passed in as children.
 */
export function FamilyRow({
  label,
  controls = true,
  children,
}: {
  /** Names the row for assistive tech, e.g. "Your library, your way". */
  label: string
  /**
   * The previous/next buttons under the row. Off for the incentive cards
   * (owner, 2026-12-13: people just scroll the row).
   */
  controls?: boolean
  children: ReactNode
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const update = useCallback(() => {
    const el = scroller.current
    if (!el) return
    setAtStart(el.scrollLeft <= 4)
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4)
  }, [])

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const frame = requestAnimationFrame(update)
    el.addEventListener("scroll", update, { passive: true })
    const resize = new ResizeObserver(update)
    resize.observe(el)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener("scroll", update)
      resize.disconnect()
    }
  }, [update])

  /**
   * Moves one card at a time. Cards differ in width (the first is wide), so
   * the step is the distance to the next or previous card's leading edge,
   * not a fixed card width (which would skip the narrow cards).
   */
  const page = (direction: 1 | -1) => {
    const el = scroller.current
    if (!el) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const snapLine =
      el.getBoundingClientRect().left +
      (Number.parseFloat(getComputedStyle(el).paddingLeft) || 0)
    const offsets = Array.from(
      el.querySelectorAll<HTMLElement>("[data-slide]"),
      (slide) => slide.getBoundingClientRect().left - snapLine
    )
    const step =
      direction === 1
        ? offsets.find((offset) => offset > 4)
        : [...offsets].reverse().find((offset) => offset < -4)
    if (step === undefined) return
    el.scrollBy({ left: step, behavior: reduce ? "auto" : "smooth" })
  }

  const button =
    "flex size-11 items-center justify-center rounded-full bg-paper-sunk text-ink-soft transition-colors duration-200 ease-apple hover:bg-line hover:text-ink-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none md:size-9"

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      <div
        ref={scroller}
        tabIndex={0}
        role="group"
        aria-label={`${label}, scroll for more`}
        className="scrollbar-none flex snap-x snap-mandatory scroll-px-[max(6.25%,calc((100%_-_1260px)/2))] gap-5 overflow-x-auto overscroll-x-contain px-[max(6.25%,calc((100%_-_1260px)/2))] pb-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action motion-safe:scroll-smooth"
      >
        {children}
      </div>
      {controls ? (
        <div className="mx-auto mt-6 flex w-[87.5%] max-w-wide justify-end gap-3">
          <button
            type="button"
            className={button}
            onClick={() => page(-1)}
            disabled={atStart}
            aria-label={`Previous: ${label}`}
          >
            <ChevronLeftIcon className="size-5 md:size-4" />
          </button>
          <button
            type="button"
            className={button}
            onClick={() => page(1)}
            disabled={atEnd}
            aria-label={`Next: ${label}`}
          >
            <ChevronRightIcon className="size-5 md:size-4" />
          </button>
        </div>
      ) : null}
    </div>
  )
}
