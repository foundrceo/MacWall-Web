"use client"

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react"

import { cn } from "@/lib/utils"

/**
 * Text that a band of colours sweeps through once, from the bottom centre
 * outwards, then rests on its own fill. Ported from the 21st.dev
 * "Gradient Wave Text" the owner sent (2026-12-13), rebuilt for the kit:
 *
 * - It renders one `<span>`, so it can sit inside a heading without
 *   changing the heading's text (the hero's h1 stays "Live wallpaper. Made
 *   for Mac.").
 * - The resting fill is `rest` (any CSS background image, built from
 *   tokens), painted under the wave; the wave's own edges are transparent,
 *   so before and after the sweep the text looks exactly as it did.
 * - Colours are tokens (`colors`, CSS colours or `var(--color-…)`), never hex.
 * - It plays once per page view, from first paint plus `delay` seconds.
 *   Reduced motion skips it: the text simply rests.
 * - Only `--gi` (a number) changes per frame, for about four seconds.
 */

/**
 * Blues only, the same family as the text (owner, 2026-12-13: no rainbow):
 * a deeper blue, a white glint in the middle, then back to cyan.
 */
const DEFAULT_COLORS = [
  "var(--color-link-night)",
  "var(--color-action)",
  "var(--color-night-ink)",
  "var(--color-brand)",
  "var(--color-link-night)",
] as const

/** The wave leaves past the text's far corners here. */
const END = 200

export function WaveText({
  children,
  className,
  rest = "linear-gradient(var(--color-ink-strong), var(--color-ink-strong))",
  colors = DEFAULT_COLORS,
  bandGap = 4,
  speed = 1,
  delay = 0.4,
}: {
  children: ReactNode
  className?: string
  /** The fill before and after the wave, a CSS image such as
   * "linear-gradient(to right, var(--color-brand), var(--color-link-night))". */
  rest?: string
  colors?: readonly string[]
  /** Percent of the radius between two colour bands. */
  bandGap?: number
  /** 1 moves the wave about one unit per 60Hz frame (about 3.75 s in all). */
  speed?: number
  /** Seconds before the wave starts. */
  delay?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)
  // Start with the whole band below the text, so nothing shows before the wave.
  const start = -(colors.length + 2) * bandGap

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      node.style.setProperty("--gi", String(END))
      return
    }
    let frame = 0
    let last = 0
    let at = start
    const startAt = performance.now() + delay * 1000
    const tick = (now: number) => {
      if (now < startAt) {
        frame = requestAnimationFrame(tick)
        return
      }
      const dt = last ? Math.min(64, now - last) : 16.6667
      last = now
      at += (dt * speed) / 16.6667
      if (at >= END) {
        node.style.setProperty("--gi", String(END))
        return
      }
      node.style.setProperty("--gi", at.toFixed(2))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [delay, speed, start])

  // Transparent at both ends, the colours between: outside the band the
  // resting fill underneath shows through.
  const stops = [
    "transparent calc(var(--gi) * 1%)",
    ...colors.map(
      (color, index) => `${color} calc((var(--gi) + ${(index + 2) * bandGap}) * 1%)`
    ),
    `transparent calc((var(--gi) + ${(colors.length + 2) * bandGap}) * 1%)`,
  ].join(", ")

  return (
    <span
      ref={ref}
      className={cn(
        "bg-clip-text text-transparent [-webkit-text-fill-color:transparent]",
        className
      )}
      style={
        {
          "--gi": start,
          // The wave on top, the resting fill under it.
          backgroundImage: `radial-gradient(circle at 50% bottom, ${stops}), ${rest}`,
        } as CSSProperties
      }
    >
      {children}
    </span>
  )
}
