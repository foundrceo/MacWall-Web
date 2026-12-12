"use client"

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react"

import { cn } from "@/lib/utils"

/**
 * Scroll-linked progress for a story, CSS first.
 *
 * Pinned (the default) is the signature "sticky film": a tall track the
 * page scrolls through while a stage of one window's height stays pinned,
 * and `--stage-progress` runs 0 → 1 across it (0 when the track's top meets
 * the top of the window, 1 when its bottom meets the bottom). Unpinned
 * (`pin={false}`) is a block that scrolls normally and runs 0 → 1 from the
 * moment its top enters at the bottom of the window until its bottom leaves
 * at the top: for a lid that closes or a film that grows as it passes.
 *
 * Children read the value in calc(), through `stageRange`, `stageWindow`
 * and `stageMix` (components/product/stage-progress.ts), and should only
 * move opacity and transforms.
 *
 * Browsers with scroll-driven animations (Chrome, Edge, Safari 26) run it
 * from the stylesheet with no script at all (the `scroll-stage-*` utilities
 * in styles/product-theme.css). Others get the same number from one passive
 * scroll listener, throttled to one write per frame, and only while the
 * stage is near the window.
 *
 * Reduced motion: nothing pins and nothing moves. The track shrinks to the
 * stage's own height and the progress rests at `rest` (default 1, the
 * finished picture), so compose the final frame to read on its own.
 *
 * Props:
 *   pin          true (default) | false
 *   length       pinned only: the track's height in windows (default 3).
 *                The stage moves for length − 1 windows
 *   lengthPhone  the same under 768px (default 65% of `length`, at least 1.5);
 *                phones get a shorter story, as on the reference pages
 *   rest         the progress shown under reduced motion (default 1)
 *   as           the track's element: "div" (default) or "section"
 *   className    on the track (the outer element)
 *   stageClassName  on the pinned stage (the window-high box)
 *   children     the stage's content
 *   ...aria-label / aria-labelledby / id pass through to the outer element
 */

export type ScrollStageProps = {
  pin?: boolean
  length?: number
  lengthPhone?: number
  rest?: number
  as?: "div" | "section"
  className?: string
  stageClassName?: string
  children: ReactNode
  id?: string
  "aria-label"?: string
  "aria-labelledby"?: string
}

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)"

export function ScrollStage({
  pin = true,
  length = 3,
  lengthPhone,
  rest = 1,
  as: Tag = "div",
  className,
  stageClassName,
  children,
  ...aria
}: ScrollStageProps) {
  const trackRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  /* The fallback for browsers without scroll-driven animations. */
  useEffect(() => {
    const track = trackRef.current
    const stage = stageRef.current
    if (!track || !stage) return
    if (typeof CSS !== "undefined" && CSS.supports("animation-timeline: view()")) {
      return
    }

    const reduce = window.matchMedia(REDUCE_QUERY)
    let frame = 0
    let listening = false

    const write = () => {
      frame = 0
      if (reduce.matches) {
        stage.style.setProperty("--stage-progress", String(rest))
        return
      }
      const box = track.getBoundingClientRect()
      const windowH = window.innerHeight
      const progress = pin
        ? -box.top / Math.max(box.height - windowH, 1)
        : (windowH - box.top) / Math.max(box.height + windowH, 1)
      stage.style.setProperty(
        "--stage-progress",
        Math.min(1, Math.max(0, progress)).toFixed(4)
      )
    }
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(write)
    }
    const listen = (on: boolean) => {
      if (on === listening) return
      listening = on
      const method = on ? "addEventListener" : "removeEventListener"
      window[method]("scroll", schedule, { passive: true } as AddEventListenerOptions)
      window[method]("resize", schedule)
      if (on) schedule()
    }

    const near =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            (entries) => listen(entries.some((entry) => entry.isIntersecting)),
            { rootMargin: "25% 0px" }
          )
    if (near) near.observe(track)
    else listen(true)

    reduce.addEventListener("change", schedule)
    write()
    return () => {
      near?.disconnect()
      listen(false)
      reduce.removeEventListener("change", schedule)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [pin, rest])

  const vars = {
    "--stage-rest": rest,
    "--stage-len": length,
    "--stage-len-sm": lengthPhone ?? Math.max(1.5, round(length * 0.65)),
  } as CSSProperties

  if (!pin) {
    return (
      <Tag
        ref={(node: HTMLElement | null) => {
          trackRef.current = node
          stageRef.current = node as HTMLDivElement | null
        }}
        className={cn("scroll-cover-progress relative", className, stageClassName)}
        style={vars}
        {...aria}
      >
        {children}
      </Tag>
    )
  }

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        trackRef.current = node
      }}
      className={cn(
        "scroll-stage-track relative h-[calc(var(--stage-len-sm)*100svh)] md:h-[calc(var(--stage-len)*100svh)] motion-reduce:h-auto!",
        className
      )}
      style={vars}
      {...aria}
    >
      <div
        ref={stageRef}
        className={cn(
          "scroll-stage-progress sticky top-0 h-svh overflow-clip",
          stageClassName
        )}
      >
        {children}
      </div>
    </Tag>
  )
}

function round(value: number) {
  return Math.round(value * 100) / 100
}
