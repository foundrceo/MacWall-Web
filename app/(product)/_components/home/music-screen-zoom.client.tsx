"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

/* Wide silver screen inside the 1594×1231 frame: opening 1408×792 at
   (93, 8), with the film sitting just under the bezel. */
const SCREEN = {
  cx: 0.5,
  cy: (6 + (1231 - 6 - 429) / 2) / 1231,
  w: (1594 - 182) / 1594,
  h: (1231 - 6 - 429) / 1231,
}

function clamp(n: number) {
  return Math.min(1, Math.max(0, n))
}

function smooth(t: number) {
  const x = clamp(t)
  return x * x * (3 - 2 * x)
}

/* Full screen, then out to the MacBook. Further scroll stays on the MacBook. */
function zoomAmount(progress: number) {
  if (progress < 0.14) return 1
  if (progress < 0.52) return 1 - smooth((progress - 0.14) / 0.38)
  return 0
}

export function MusicScreenZoom({
  children,
  controls,
}: {
  children: ReactNode
  controls: ReactNode
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const macRef = useRef<HTMLDivElement>(null)
  const [reduce, setReduce] = useState(false)

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReduce(media.matches)
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    if (reduce) return
    const track = trackRef.current
    const mac = macRef.current
    if (!track || !mac) return

    let frame = 0
    const paint = () => {
      frame = 0
      const rect = track.getBoundingClientRect()
      const viewH = window.innerHeight
      const travel = Math.max(1, track.offsetHeight - viewH)
      const progress = clamp(-rect.top / travel)

      const macW = mac.offsetWidth
      const macH = mac.offsetHeight
      const screenW = macW * SCREEN.w
      const screenH = macH * SCREEN.h
      const fill = Math.min(window.innerWidth / screenW, (viewH - 64) / screenH)
      const z = zoomAmount(progress)
      const scale = 1 + (fill - 1) * z
      const dx = (SCREEN.cx - 0.5) * macW
      const dy = (SCREEN.cy - 0.5) * macH
      mac.style.transform = `translate(${-dx * scale * z}px, ${-dy * scale * z}px) scale(${scale})`
    }

    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(paint)
    }

    paint()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      mac.style.transform = ""
    }
  }, [reduce])

  if (reduce) {
    return (
      <div key="still" className="mx-auto w-[min(980px,87.5vw)]">
        {children}
        <div className="mt-4 flex justify-end md:mt-5">{controls}</div>
      </div>
    )
  }

  return (
    <div key="zoom" ref={trackRef} className="relative h-[220vh] md:h-[240vh]">
      <div className="sticky top-0 flex h-dvh items-center justify-center overflow-hidden bg-paper">
        <div
          ref={macRef}
          className="w-[min(980px,88vw)] will-change-transform"
          style={{ transformOrigin: "center center" }}
        >
          {children}
        </div>
        <div className="absolute right-[max(1.25rem,6.25vw)] bottom-24 z-20 md:bottom-8">
          {controls}
        </div>
      </div>
    </div>
  )
}
