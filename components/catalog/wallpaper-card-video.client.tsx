"use client"

import { useEffect, useRef, useState, type SyntheticEvent } from "react"

import { observeVideoVisibility, prefersDataSaver } from "@/lib/deferred-media"
import { markGalleryReturnFocus } from "@/lib/public-catalog/gallery-return-state"
import { cn } from "@/lib/utils"

/** Skip cards passing through during a quick scroll. */
const PREVIEW_DELAY_MS = 120

function block(event: SyntheticEvent) {
  event.preventDefault()
}

export function WallpaperCardVideo({
  wallpaperId,
  videoUrl,
}: {
  wallpaperId: string
  videoUrl: string
}) {
  const host = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const link = host.current?.closest("a")
    if (!link) return

    const mark = () => markGalleryReturnFocus(wallpaperId)
    link.addEventListener("pointerdown", mark)
    link.addEventListener("click", mark)

    return () => {
      link.removeEventListener("pointerdown", mark)
      link.removeEventListener("click", mark)
    }
  }, [wallpaperId])

  useEffect(() => {
    const target = host.current
    if (!target) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    let timer = 0
    let inView = false

    const sync = () => {
      window.clearTimeout(timer)
      if (inView && !reduce.matches && !prefersDataSaver()) {
        timer = window.setTimeout(() => setVisible(true), PREVIEW_DELAY_MS)
      } else {
        setVisible(false)
        setPlaying(false)
      }
    }
    const stop = observeVideoVisibility(target, (visible) => {
      inView = visible
      sync()
    })
    reduce.addEventListener("change", sync)
    return () => {
      window.clearTimeout(timer)
      reduce.removeEventListener("change", sync)
      stop()
    }
  }, [])

  return (
    <div ref={host} aria-hidden className="pointer-events-none absolute inset-0">
      {visible && failedUrl !== videoUrl ? (
        <video
          src={videoUrl}
          autoPlay
          className={cn(
            "size-full object-cover transition-opacity duration-300 ease-apple [-webkit-user-drag:none] motion-reduce:transition-none",
            playing ? "opacity-100" : "opacity-0"
          )}
          muted
          loop
          playsInline
          controls={false}
          controlsList="nodownload noremoteplayback noplaybackrate"
          disablePictureInPicture
          disableRemotePlayback
          draggable={false}
          preload="metadata"
          tabIndex={-1}
          onContextMenu={block}
          onDragStart={block}
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => setFailedUrl(videoUrl)}
        />
      ) : null}
    </div>
  )
}
