"use client"

import { useEffect, useState } from "react"

/**
 * True while the page's closing call to action (CtaBand, `data-closing-cta`)
 * or the footer is on screen. The floating bars step aside there: the band
 * has the same two buttons, and a bar over it hides them.
 */
export function useClosingBand(active: boolean): boolean {
  const [reached, setReached] = useState(false)

  useEffect(() => {
    if (!active) return
    let frame = 0
    const measure = () => {
      frame = 0
      const ends = document.querySelectorAll("[data-closing-cta], footer")
      setReached(
        Array.from(ends).some((end) => {
          const { top, bottom } = end.getBoundingClientRect()
          // As soon as it reaches the bar: frosted white over black is mud.
          return bottom > 0 && top < window.innerHeight - 24
        })
      )
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [active])

  return active && reached
}
