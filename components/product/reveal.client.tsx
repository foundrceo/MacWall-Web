"use client"

import { inView } from "motion"
// The small WAAPI-only engine: the full one is 20 KB more on every page.
import { animate } from "motion/mini"
import { useEffect, useRef, type ReactNode } from "react"

/** Apple's own easing for content entrances (`ease-apple` in the theme). */
const EASE_APPLE = [0.28, 0.11, 0.32, 1] as const

/**
 * A headline that eases up into place the first time it scrolls into view,
 * the way Apple's product pages bring in section titles (owner, 2026-12-13:
 * "proper animations ... use motion dev ... only on relevant places like
 * Apple"). Motion (motion.dev) `inView` + mini `animate`, no React re-render.
 *
 * - The server HTML is the finished text, fully visible: search engines,
 *   no-JS visitors and the first screen never see a hidden heading.
 * - Only something that starts below the window is hidden, after hydration,
 *   and only until it arrives; anything already on screen is left alone, so
 *   nothing blinks on load.
 * - Once per element (it never plays again on scroll back up).
 * - Reduced motion: no movement at all.
 * - Only `opacity` and `transform`, so the browser composites it.
 *
 * Used by the kit's headings (SectionTitle, StoryHeader), so every page gets
 * it from one place. Keep it to headings and the odd hero tile: Apple doesn't
 * animate every paragraph, and neither should we (taste.md, vibe-coded tells).
 */
export function Reveal({
  as: Tag = "div",
  className,
  children,
  delay = 0,
}: {
  as?: "div" | "header"
  className?: string
  children: ReactNode
  /** Seconds after it enters view. */
  delay?: number
}) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    // Already on (or just above) the screen: leave it exactly as painted.
    if (element.getBoundingClientRect().top < window.innerHeight * 0.92) return

    element.style.opacity = "0"
    element.style.transform = "translateY(28px)"
    const stop = inView(
      element,
      () => {
        animate(
          element,
          { opacity: 1, transform: "translateY(0px)" },
          { duration: 0.9, ease: EASE_APPLE, delay }
        )
        // Once only: returning nothing means no exit animation.
      },
      { amount: 0.25 }
    )
    return () => {
      stop()
      element.style.opacity = ""
      element.style.transform = ""
    }
  }, [delay])

  return (
    <Tag
      ref={ref as React.RefObject<HTMLDivElement & HTMLElement>}
      className={className}
    >
      {children}
    </Tag>
  )
}
