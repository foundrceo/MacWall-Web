"use client"

import { inView } from "motion"
import { animate } from "motion/mini"
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react"

import { cn } from "@/lib/utils"

/** Widest the words may be, in ems: "FIRST TIME" is about 1.7 when narrow. */
const MAX_WIDTH = 2.6
const FALLBACK = "var(--font-tall), sans-serif"

/** The Lock Screen clock's glass: sky blue with one band of light across it. */
const GLASS = `linear-gradient(172deg, ${[
  "var(--color-link-night) 12%",
  "color-mix(in oklab, var(--color-link-night) 55%, white) 58%",
  "color-mix(in oklab, var(--color-link-night) 30%, white) 72%",
  "var(--color-link-night) 98%",
].join(", ")})`

/**
 * Words in the Lock Screen clock's tall letters (owner's pick, 2026-12-24):
 * SF Pro at its narrowest width, live text rather than a picture. They stretch
 * up once as they scroll into view, the way the clock grows when you drag it.
 *
 * The size leaves room for the backup font, which is wider (2.32 ems).
 *
 * As with `Reveal`, the server HTML is the finished words, only something
 * still below the window moves, and reduced motion leaves it alone.
 */
export function TallWords({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const words = ref.current
    if (!words) return
    // An older system font has no narrow letters and would run off the page.
    const size = parseFloat(getComputedStyle(words).fontSize)
    if (words.offsetWidth > size * MAX_WIDTH) words.style.fontFamily = FALLBACK

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (words.getBoundingClientRect().top < window.innerHeight * 0.92) return

    words.style.transform = "scaleY(0.38)"
    const stop = inView(
      words,
      () => {
        animate(
          words,
          { transform: ["scaleY(0.38)", "scaleY(1)"] },
          { duration: 1.3, ease: [0.16, 1, 0.3, 1], delay: 0.15 }
        )
      },
      { amount: 0.6 }
    )
    return () => {
      stop()
      words.style.transform = ""
    }
  }, [])

  return (
    <span
      ref={ref}
      className={cn(
        "mx-auto -mt-[0.03em] block w-fit origin-top bg-clip-text px-[0.03em] pb-[0.02em] text-[min(37.5vw,400px)] leading-[0.86] font-[340] uppercase tracking-[0.012em] whitespace-nowrap text-transparent [-webkit-text-fill-color:transparent]",
        className
      )}
      style={
        {
          fontFamily: `-apple-system, BlinkMacSystemFont, ${FALLBACK}`,
          fontStretch: "32%",
          fontVariationSettings: '"wdth" 32',
          backgroundImage: GLASS,
        } as CSSProperties
      }
    >
      {children}
    </span>
  )
}
