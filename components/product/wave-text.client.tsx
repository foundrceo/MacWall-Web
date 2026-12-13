"use client"

import { useEffect, useState, type CSSProperties, type ReactNode } from "react"

import {
  afterPageLoadIdle,
  prefersLightweightMedia,
  prefersReducedMotion,
} from "@/lib/deferred-media"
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
 * - It plays once per page view, after the page has loaded and the main
 *   thread is idle, so it never competes with the first paint (it cost a
 *   phone 0.7 s of CPU during load when it ran from first paint).
 * - The band moves by a CSS animation of the registered `--gi` property
 *   (`wave-sweep` in styles/product-theme.css): no JavaScript per frame.
 * - Reduced motion, Save-Data and slow connections skip it: the text rests.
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

export function WaveText({
  children,
  className,
  rest = "linear-gradient(var(--color-ink-strong), var(--color-ink-strong))",
  colors = DEFAULT_COLORS,
  bandGap = 4,
  duration = 3.75,
}: {
  children: ReactNode
  className?: string
  /** The fill before and after the wave, a CSS image such as
   * "linear-gradient(to right, var(--color-brand), var(--color-link-night))". */
  rest?: string
  colors?: readonly string[]
  /** Percent of the radius between two colour bands. */
  bandGap?: number
  /** Seconds the sweep takes. */
  duration?: number
}) {
  const [playing, setPlaying] = useState(false)
  // Start with the whole band below the text, so nothing shows before the wave.
  const start = -(colors.length + 2) * bandGap

  useEffect(() => {
    if (prefersReducedMotion() || prefersLightweightMedia()) return
    return afterPageLoadIdle(() => setPlaying(true))
  }, [])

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
      className={cn(
        "bg-clip-text text-transparent [-webkit-text-fill-color:transparent]",
        className
      )}
      style={
        {
          "--gi": start,
          "--wave-from": start,
          // The wave on top, the resting fill under it.
          backgroundImage: `radial-gradient(circle at 50% bottom, ${stops}), ${rest}`,
          ...(playing
            ? { animation: `wave-sweep ${duration}s linear forwards` }
            : null),
        } as CSSProperties
      }
    >
      {children}
    </span>
  )
}
