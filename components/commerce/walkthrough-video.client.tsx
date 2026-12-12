"use client"

import { useEffect, useRef, useState } from "react"

import { PauseIcon, PlayIcon } from "@/components/product/icons"
import {
  marketingWalkthroughPosterUrl,
  marketingWalkthroughVideoMobileSource,
  marketingWalkthroughVideoSources,
} from "@/lib/marketing-assets-urls"
import { cn } from "@/lib/utils"

/** Large desktops still get 720p by default: saves ~4 MB on first paint. */
const LARGE_DESKTOP_QUERY = "(min-width: 1536px)"

const sources = marketingWalkthroughVideoSources()
const fallbackSources = sources.slice(1).map((source) => source.src)
const mobileSource = marketingWalkthroughVideoMobileSource()
const poster = marketingWalkthroughPosterUrl()

const pickSource = () =>
  window.matchMedia(LARGE_DESKTOP_QUERY).matches
    ? (sources[0]?.src ?? mobileSource.src)
    : mobileSource.src


type NetworkInformation = { saveData?: boolean; effectiveType?: string }

/** Visitor opted out of heavy data, or the connection is too slow to autoplay. */
function prefersLightweightMedia(): boolean {
  const connection = (
    navigator as Navigator & { connection?: NetworkInformation }
  ).connection
  if (!connection) return false
  if (connection.saveData) return true
  const type = connection.effectiveType ?? ""
  return type === "slow-2g" || type === "2g" || type === "3g"
}

/**
 * Run after the page's own resources have loaded and the main thread is
 * idle, so the multi-MB video never competes with them (or with a buyer's
 * checkout request) on a slow connection.
 */
function afterPageLoadIdle(callback: () => void): () => void {
  let cancelled = false
  let idleId: number | null = null
  let timeoutId: number | null = null
  const schedule = () => {
    if (cancelled) return
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(() => callback(), { timeout: 1500 })
    } else {
      timeoutId = window.setTimeout(callback, 200)
    }
  }
  if (document.readyState === "complete") schedule()
  else window.addEventListener("load", schedule, { once: true })
  return () => {
    cancelled = true
    window.removeEventListener("load", schedule)
    if (idleId !== null) window.cancelIdleCallback(idleId)
    if (timeoutId !== null) window.clearTimeout(timeoutId)
  }
}

/**
 * The 24-second app walkthrough (the home hero's recording) in a rounded
 * media frame. Loading follows the legacy HeroWalkthroughVideo: the poster
 * only until the frame nears the viewport and the page is idle; 720p unless
 * the window is very large; Save-Data and slow connections get a "Play
 * preview" button instead; a failed source falls back to the next one.
 * Muted autoplay unless Reduce Motion is on (then it waits for Play).
 * Controls: play/pause and sound, bottom-right; a replay bar with
 * `endCaption` when it ends.
 */
export function WalkthroughVideo({
  endCaption,
  label,
  className,
}: {
  endCaption: string
  label: string
  className?: string
}) {
  const frame = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const fallbackIndex = useRef(0)
  const [src, setSrc] = useState<string | null>(null)
  const [needsTap, setNeedsTap] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const [ended, setEnded] = useState(false)

  // Attach a source once the frame is near and the page is idle.
  useEffect(() => {
    const el = frame.current
    if (!el) return
    let cancelIdle: (() => void) | null = null
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        if (prefersLightweightMedia()) {
          setNeedsTap(true)
          return
        }
        cancelIdle = afterPageLoadIdle(() => setSrc(pickSource()))
      },
      { rootMargin: "300px 0px" }
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelIdle?.()
    }
  }, [])

  // Play once a source is attached (muted), unless Reduce Motion is on.
  useEffect(() => {
    const el = video.current
    if (!el || !src) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const tryPlay = () => {
      if (reduce) return
      void el.play().catch(() => undefined)
    }
    const onError = () => {
      const next = fallbackSources[fallbackIndex.current]
      if (!next) return
      fallbackIndex.current += 1
      el.src = next
      el.load()
      tryPlay()
    }
    el.addEventListener("loadeddata", tryPlay)
    el.addEventListener("error", onError)
    if (el.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) tryPlay()
    return () => {
      el.removeEventListener("loadeddata", tryPlay)
      el.removeEventListener("error", onError)
    }
  }, [src])

  const togglePlay = () => {
    const el = video.current
    if (!el) return
    if (!src) {
      setNeedsTap(false)
      setSrc(pickSource())
      return
    }
    if (el.paused) {
      setEnded(false)
      void el.play().catch(() => undefined)
    } else {
      el.pause()
    }
  }

  const toggleMute = () => {
    const el = video.current
    if (!el) return
    el.muted = !el.muted
    setMuted(el.muted)
    if (el.paused && src) void el.play().catch(() => undefined)
  }

  const replay = () => {
    const el = video.current
    if (!el) return
    setEnded(false)
    el.currentTime = 0
    void el.play().catch(() => undefined)
  }

  const loadOnTap = () => {
    setNeedsTap(false)
    setSrc(pickSource())
    // A tap is consent to play, Reduce Motion or not.
    requestAnimationFrame(() => void video.current?.play().catch(() => undefined))
  }

  const control =
    "flex size-10 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition-colors duration-200 ease-apple hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"

  return (
    <div
      ref={frame}
      className={cn(
        "relative isolate aspect-[1662/1080] w-full overflow-hidden rounded-media bg-black squircle",
        className
      )}
    >
      <video
        ref={video}
        {...(src ? { src } : {})}
        poster={poster}
        muted
        playsInline
        preload="none"
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false)
          setEnded(true)
        }}
        className="absolute inset-0 size-full object-cover"
      />

      {needsTap ? (
        <button
          type="button"
          onClick={loadOnTap}
          className="absolute inset-0 z-10 flex items-center justify-center bg-black/20 font-system transition-colors hover:bg-black/30 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-black/65 px-4 py-2 text-[14px] font-semibold text-white">
            <PlayIcon className="size-4" />
            Play preview
          </span>
        </button>
      ) : null}

      {ended ? (
        <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between gap-4 bg-gradient-to-t from-black/70 to-transparent px-5 pt-12 pb-4 font-system text-white md:px-6 md:pb-5">
          <p className="text-[14px] leading-[1.43] tracking-[-0.016em] md:text-[17px]">
            {endCaption}
          </p>
          <button
            type="button"
            onClick={replay}
            className="shrink-0 rounded-full bg-white px-4 py-1.5 text-[14px] font-semibold text-black transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Replay
          </button>
        </div>
      ) : needsTap ? null : (
        <div className="absolute right-4 bottom-4 z-10 flex gap-2 md:right-5 md:bottom-5">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
            aria-pressed={!muted}
            className={control}
          >
            <svg
              viewBox="0 0 24 24"
              className="size-[18px]"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M11 5 6 9H3v6h3l5 4V5Z" />
              {muted ? (
                <path d="m16 9 5 5M21 9l-5 5" />
              ) : (
                <path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a9 9 0 0 1 0 12" />
              )}
            </svg>
          </button>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "Pause video" : "Play video"}
            className={control}
          >
            {playing ? (
              <PauseIcon className="size-[18px]" />
            ) : (
              <PlayIcon className="size-[18px]" />
            )}
          </button>
        </div>
      )}
    </div>
  )
}
