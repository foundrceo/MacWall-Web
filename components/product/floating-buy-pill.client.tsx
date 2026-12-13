"use client"

import {
  AnimatePresence,
  LazyMotion,
  domAnimation,
  m,
  useReducedMotion,
} from "motion/react"
import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import { createPortal } from "react-dom"

/**
 * The price pill that follows the visitor down the page (owner, 2026-12-13:
 * "make it scroll with me ... it should come with animation, same like
 * Apple"). Nothing shows in the hero itself: once the hero's buttons
 * (`anchorId`) have scrolled above the window, the pill springs up from the
 * bottom edge and stays pinned there; it slides away over the footer and
 * when the visitor scrolls back up to the hero's buttons.
 *
 * Motion (motion.dev) with LazyMotion + domAnimation, so only the animation
 * features this needs load. Reduced motion: a plain fade.
 */
export function FloatingBuyPill({
  anchorId,
  children,
}: {
  /** The hero's own pill; the floating one shows once it's above the window. */
  anchorId: string
  children: ReactNode
}) {
  // The portal needs document.body: render nothing on the server.
  const mounted = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false
  )
  const [pastAnchor, setPastAnchor] = useState(false)
  const [atFooter, setAtFooter] = useState(false)
  const reduce = useReducedMotion()

  useEffect(() => {
    const anchor = document.getElementById(anchorId)
    const footer = document.querySelector("footer")
    if (!anchor) return
    // One passive scroll check per frame: an IntersectionObserver misses a
    // jump straight past the anchor (Home key, a link back to the top).
    let frame = 0
    const measure = () => {
      frame = 0
      setPastAnchor(anchor.getBoundingClientRect().bottom < 0)
      setAtFooter(
        footer ? footer.getBoundingClientRect().top < window.innerHeight : false
      )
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
  }, [anchorId])

  if (!mounted) return null
  const show = pastAnchor && !atFooter

  return createPortal(
    <LazyMotion features={domAnimation} strict>
      <AnimatePresence>
        {show ? (
          <m.div
            key="floating-buy-pill"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.94 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.96 }}
            transition={
              reduce
                ? { duration: 0.2 }
                : { type: "spring", stiffness: 420, damping: 34, mass: 0.9 }
            }
            className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-3"
          >
            <div className="pointer-events-auto">{children}</div>
          </m.div>
        ) : null}
      </AnimatePresence>
    </LazyMotion>,
    document.body
  )
}

/** Hydration flag only: nothing to subscribe to. */
function subscribeNever(): () => void {
  return () => {}
}
