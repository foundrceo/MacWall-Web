"use client"

import {
  Children,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react"

import { cn } from "@/lib/utils"

import { ChevronLeftIcon, ChevronRightIcon } from "./icons"

/**
 * Apple's card gallery: a row of cards that starts on the 1260px column's
 * left edge, runs off the right edge of the window and scrolls inside itself
 * (touch, trackpad, keyboard), snapping card by card, with round grey
 * previous/next buttons bottom-right on the same column. Cards are server
 * components passed as children; each child becomes one slide.
 *
 * Place it directly in a Section (not inside a Container): it does its own
 * column alignment.
 *
 * Props:
 *   label      names the carousel for assistive tech, e.g. "Display features"
 *   children   the cards (one child per slide; give each its own width,
 *              e.g. w-[min(78vw,340px)] lg:w-[372px])
 *   tone       "light" (default) | "dark": arrow and focus colours for the band
 *   gap        "md" (20px, default) | "lg" (24px)
 *   slideLabels optional per-slide names, read as "2 of 5: <name>"
 *   controls   optional node shown before the arrows, e.g. a
 *              FilmGroupButton when the cards hold films
 *   className  extra classes on the outer region
 *
 * Keyboard: the scroller is focusable; ←/→ move one card, Home/End jump.
 */
export function CardGallery({
  label,
  children,
  tone = "light",
  gap = "md",
  slideLabels,
  controls,
  className,
}: {
  label: string
  children: ReactNode
  tone?: "light" | "dark"
  gap?: "md" | "lg"
  slideLabels?: readonly string[]
  controls?: ReactNode
  className?: string
}) {
  const slides = Children.toArray(children)
  const scroller = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const update = () => {
      const start = el.scrollLeft <= 4
      const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
      setEdges((prev) =>
        prev.start === start && prev.end === end ? prev : { start, end }
      )
    }
    const frame = requestAnimationFrame(update)
    el.addEventListener("scroll", update, { passive: true })
    const resize = new ResizeObserver(update)
    resize.observe(el)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener("scroll", update)
      resize.disconnect()
    }
  }, [])

  const scrollToX = (left: number) => {
    const el = scroller.current
    if (!el) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    el.scrollTo({ left, behavior: reduce ? "auto" : "smooth" })
  }

  const page = (direction: 1 | -1) => {
    const el = scroller.current
    if (!el) return
    // Step one card at a time, by each card's own position, so rows that mix
    // a big card with narrow ones never skip a card.
    const nodes = Array.from(el.querySelectorAll<HTMLElement>("[data-slide]"))
    if (nodes.length === 0) return
    const origin = nodes[0].offsetLeft
    const stops = nodes.map((node) => node.offsetLeft - origin)
    const x = el.scrollLeft
    const target =
      direction === 1
        ? (stops.find((stop) => stop > x + 4) ?? el.scrollWidth)
        : (stops.findLast((stop) => stop < x - 4) ?? 0)
    scrollToX(target)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return
    if (event.key === "ArrowRight") page(1)
    else if (event.key === "ArrowLeft") page(-1)
    else if (event.key === "Home") scrollToX(0)
    else if (event.key === "End") scrollToX(scroller.current?.scrollWidth ?? 0)
    else return
    event.preventDefault()
  }

  const button = cn(
    "flex size-9 items-center justify-center rounded-full transition-colors duration-200 ease-apple focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none",
    tone === "dark"
      ? "bg-night-line text-night-soft hover:bg-white/25 hover:text-night-ink focus-visible:outline-link-night"
      : "bg-paper-sunk text-ink-soft hover:bg-line hover:text-ink-strong"
  )

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className={className}
    >
      <div
        ref={scroller}
        tabIndex={0}
        role="group"
        aria-label={`${label}: scroll for more`}
        onKeyDown={onKeyDown}
        className={cn(
          "relative flex snap-x snap-mandatory scroll-px-[max(6.25%,calc((100%_-_1260px)/2))] overflow-x-auto overscroll-x-contain px-[max(6.25%,calc((100%_-_1260px)/2))] pb-2 scrollbar-none focus-visible:outline-2 focus-visible:-outline-offset-2 motion-safe:scroll-smooth",
          gap === "lg" ? "gap-6" : "gap-5",
          tone === "dark"
            ? "focus-visible:outline-link-night"
            : "focus-visible:outline-action"
        )}
      >
        {slides.map((slide, index) => (
          <div
            key={index}
            data-slide
            role="group"
            aria-roledescription="slide"
            aria-label={
              slideLabels?.[index]
                ? `${index + 1} of ${slides.length}: ${slideLabels[index]}`
                : `${index + 1} of ${slides.length}`
            }
            className="shrink-0 snap-start"
          >
            {slide}
          </div>
        ))}
      </div>
      <div className="mx-auto mt-6 flex w-[87.5%] max-w-wide justify-end gap-3">
        {controls ? <div className="mr-3 flex">{controls}</div> : null}
        <button
          type="button"
          className={button}
          onClick={() => page(-1)}
          disabled={edges.start}
          aria-label={`Previous: ${label}`}
        >
          <ChevronLeftIcon className="size-4" />
        </button>
        <button
          type="button"
          className={button}
          onClick={() => page(1)}
          disabled={edges.end}
          aria-label={`Next: ${label}`}
        >
          <ChevronRightIcon className="size-4" />
        </button>
      </div>
    </div>
  )
}
