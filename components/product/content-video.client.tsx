"use client"

import { useEffect, useRef } from "react"

import type { ContentVideoBlock } from "@/lib/content/types"
import { observeVideoVisibility, prefersDataSaver, prefersReducedMotion } from "@/lib/deferred-media"

/** Tutorials keep native sound, seeking and replay controls. */
export function ContentVideo({
  block,
  className,
}: {
  block: ContentVideoBlock
  className?: string
}) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    let resume = !prefersReducedMotion() && !prefersDataSaver()
    return observeVideoVisibility(video, (visible) => {
      if (visible && resume) {
        resume = false
        // If the browser refuses autoplay, the native Play button still works.
        void video.play().catch(() => undefined)
      } else if (!visible && !video.paused) {
        resume = true
        video.pause()
      }
    })
  }, [block.src])

  return (
    <video
      ref={ref}
      src={block.src}
      poster={block.poster}
      width={block.width}
      height={block.height}
      controls
      muted
      playsInline
      preload="none"
      aria-label={block.caption}
      className={className}
    />
  )
}
