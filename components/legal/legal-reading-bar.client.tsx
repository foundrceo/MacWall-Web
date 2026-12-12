"use client"

import { useEffect, useRef } from "react"

/**
 * A thin progress line across the top of the window that fills as you read
 * the document body (`targetId`): empty while the body's top is still below
 * the top of the window, full once its end reaches the bottom. Decorative
 * (the contents rail is the navigable version), so it is hidden from
 * assistive tech. Updates once per frame while scrolling, without
 * re-rendering, and never animates on its own.
 */
export function LegalReadingBar({ targetId }: Readonly<{ targetId: string }>) {
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const target = document.getElementById(targetId)
    const line = bar.current
    if (!target || !line) return
    let frame = 0
    const measure = () => {
      frame = 0
      const rect = target.getBoundingClientRect()
      const travel = rect.height - window.innerHeight
      const progress =
        travel <= 0
          ? rect.top <= 0
            ? 1
            : 0
          : Math.min(1, Math.max(0, -rect.top / travel))
      line.style.transform = `scaleX(${progress})`
      line.style.opacity = progress > 0 ? "1" : "0"
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    schedule()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [targetId])

  return (
    <div
      ref={bar}
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[2px] origin-left bg-action opacity-0"
      style={{ transform: "scaleX(0)" }}
    />
  )
}
