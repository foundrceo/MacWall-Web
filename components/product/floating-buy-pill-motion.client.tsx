"use client"

import {
  AnimatePresence,
  LazyMotion,
  domAnimation,
  m,
  useReducedMotion,
} from "motion/react"
import type { ReactNode } from "react"

/**
 * The pill's spring in and out. A file of its own because Motion's React
 * build is large and only this needs it: `FloatingBuyPill` loads it once the
 * pill is first due.
 *
 * Motion (motion.dev) with LazyMotion + domAnimation, so only the animation
 * features this needs load. Reduced motion: a plain fade.
 */
export default function FloatingBuyPillMotion({
  show,
  children,
}: {
  show: boolean
  children: ReactNode
}) {
  const reduce = useReducedMotion()

  return (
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
    </LazyMotion>
  )
}
