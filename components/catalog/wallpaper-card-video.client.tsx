"use client"

import { useEffect, useRef, useState, type SyntheticEvent } from "react"

import { prefersLightweightMedia } from "@/lib/deferred-media"
import { markGalleryReturnFocus } from "@/lib/public-catalog/gallery-return-state"
import { cn } from "@/lib/utils"

/**
 * Hover preview for a WallpaperCard, as a small island inside the card's
 * poster box: it listens to the card link it sits in, and only on a mouse
 * hover (fine pointer, hover-capable), with motion allowed and no Save-Data
 * / slow connection, does it mount a muted looping <video> of the preview
 * file over the poster, fading in once it plays. Leaving the card stops it
 * and drops the source. Never the paid master file.
 *
 * It also marks the card for the gallery's return-focus state on
 * pointerdown/click (lib/public-catalog/gallery-return-state), like the
 * legacy card did.
 *
 * Props: wallpaperId, videoUrl (the preview URL, e.g. wallpaper.videoUrl).
 */

/**
 * Hover previews that failed on this page so far. When the preview CDN is
 * down for every wallpaper, stop asking after a couple instead of sending a
 * dead request on every hover.
 */
const FAILURE_LIMIT = 2
const health = { failures: 0 }
/** Hover intent: a pointer just passing over the grid doesn't load video. */
const HOVER_DELAY_MS = 120

function block(event: SyntheticEvent) {
  event.preventDefault()
}

export function WallpaperCardVideo({
  wallpaperId,
  videoUrl,
}: {
  wallpaperId: string
  videoUrl?: string
}) {
  const host = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const failed = useRef(false)
  const [src, setSrc] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const link = host.current?.closest("a")
    if (!link) return

    const mark = () => markGalleryReturnFocus(wallpaperId)
    link.addEventListener("pointerdown", mark)
    link.addEventListener("click", mark)

    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)")
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    let timer = 0

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      if (
        !videoUrl ||
        !canHover.matches ||
        reduce.matches ||
        failed.current ||
        health.failures >= FAILURE_LIMIT ||
        prefersLightweightMedia()
      ) {
        return
      }
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setSrc(videoUrl), HOVER_DELAY_MS)
    }
    const onLeave = () => {
      window.clearTimeout(timer)
      setPlaying(false)
      setSrc(null)
    }

    link.addEventListener("pointerenter", onEnter)
    link.addEventListener("pointerleave", onLeave)
    return () => {
      window.clearTimeout(timer)
      link.removeEventListener("pointerdown", mark)
      link.removeEventListener("click", mark)
      link.removeEventListener("pointerenter", onEnter)
      link.removeEventListener("pointerleave", onLeave)
    }
  }, [wallpaperId, videoUrl])

  useEffect(() => {
    if (!src) return
    void video.current?.play().catch(() => setPlaying(false))
  }, [src])

  const onError = () => {
    if (failed.current) return
    failed.current = true
    health.failures += 1
    setPlaying(false)
    setSrc(null)
  }

  return (
    <div ref={host} aria-hidden className="pointer-events-none absolute inset-0">
      {src ? (
        <video
          ref={video}
          src={src}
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
          onError={onError}
        />
      ) : null}
    </div>
  )
}
