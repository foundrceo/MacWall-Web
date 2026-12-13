"use client"

import { useEffect, useRef } from "react"

/**
 * A drawn Mac's screen in the Compare pictures, playing a real MacWall
 * wallpaper (a small, silent, full-length loop cut from the catalog, so it
 * loops the way it does in the app). The still is the poster: it shows
 * until the film can play, and stays for reduced motion. Nothing loads
 * until the screen is near the viewport, and it pauses off screen.
 */
export function CompareScreen({ file }: { file: string }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    // A passive scroll check, not an IntersectionObserver: the same pattern
    // as the floating buy pill, which works in every browser we test in.
    let frame = 0
    let playing = false
    const check = () => {
      frame = 0
      const box = video.getBoundingClientRect()
      const near =
        box.width > 0 &&
        box.bottom > -200 &&
        box.top < window.innerHeight + 200
      if (near === playing) return
      playing = near
      if (near) {
        if (video.preload === "none") video.preload = "auto"
        void video.play().catch(() => {
          playing = false
        })
      } else {
        video.pause()
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check)
    }
    check()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll, { passive: true })
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])

  return (
    <video
      ref={ref}
      src={`/media/home/${file}.mp4`}
      poster={`/media/home/${file}.jpg`}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      tabIndex={-1}
      className="block size-full object-cover"
    />
  )
}
