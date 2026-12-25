"use client"

import { Suspense, lazy, useEffect, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"

// A failed download costs the pill, never the page around it.
const PillMotion = lazy(() =>
  import("./floating-buy-pill-motion.client").catch(() => ({
    default: () => <></>,
  }))
)

/**
 * The price pill that follows the visitor down the page (owner, 2026-12-13:
 * "make it scroll with me ... it should come with animation, same like
 * Apple"). Nothing shows in the hero itself: once the hero's buttons
 * (`anchorId`) have scrolled above the window, the pill springs up from the
 * bottom edge and stays pinned there; it slides away over the closing CTA and
 * when the visitor scrolls back up to the hero's buttons.
 *
 * The animation is in `floating-buy-pill-motion.client.tsx`, which loads the
 * first time the pill is due and then stays, so the pill can also leave.
 */
export function FloatingBuyPill({
  anchorId,
  avoidId,
  children,
}: {
  /** The hero's own pill; the floating one shows once it's above the window. */
  anchorId: string
  /** Leave the bottom of the viewport clear for these controls. */
  avoidId?: string
  children: ReactNode
}) {
  const [show, setShow] = useState(false)
  /** True from the first time the pill is needed. */
  const [due, setDue] = useState(false)

  useEffect(() => {
    const anchor = document.getElementById(anchorId)
    const closing = document.querySelector("[data-closing-cta], footer")
    if (!anchor) return
    // One passive scroll check per frame: an IntersectionObserver misses a
    // jump straight past the anchor (Home key, a link back to the top).
    let frame = 0
    const measure = () => {
      frame = 0
      const bottom = window.innerHeight
      const controls = avoidId ? document.getElementById(avoidId)?.getBoundingClientRect() : null
      // Reserve the pill height, bottom inset and a small gap for touch.
      const overlaps = controls && controls.top < bottom && controls.bottom > bottom - 96
      const visible =
        anchor.getBoundingClientRect().bottom < 0 &&
        (!closing || closing.getBoundingClientRect().top >= bottom) &&
        !overlaps
      setShow(visible)
      if (visible) setDue(true)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [anchorId, avoidId])

  // Never on the server either: the portal needs document.body.
  if (!due) return null

  return createPortal(
    <Suspense fallback={null}>
      <PillMotion show={show}>{children}</PillMotion>
    </Suspense>,
    document.body
  )
}
