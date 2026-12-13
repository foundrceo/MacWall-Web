"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react"

import { PauseIcon, PlayIcon } from "@/components/product/icons"
import {
  afterPageLoadIdle,
  prefersLightweightMedia,
  prefersReducedMotion,
} from "@/lib/deferred-media"
import { catalogImageUrlAtWidth } from "@/lib/macwall-catalog-urls"
import { cn } from "@/lib/utils"

import {
  EnterFullscreenIcon,
  ExitFullscreenIcon,
  SpeakerOffIcon,
  SpeakerOnIcon,
} from "./icons"

/**
 * Poster widths for the srcset. Few on purpose: every width is a new
 * Cloudflare Image Transformation per wallpaper, and the free plan allows
 * 5,000 unique ones a month (past that, error 9422 and the original is
 * served). 640 is the catalog grid's width, so most are already made.
 */
const POSTER_WIDTHS = [640, 1280] as const
/** The player spans the wide column: 87.5% of the window, at most 1260px. */
const POSTER_SIZES = "(min-width: 1440px) 1260px, 87.5vw"

/**
 * The wallpaper's film on its detail page, in the product-page look. The
 * playback rules:
 *
 * - The poster <img> is the page's main image (LCP, image search) and stays
 *   in the DOM with real alt text in every state.
 * - The preview (`src`, the downscaled web file, never the master) is
 *   attached from script only once the player is near the viewport and the
 *   page has loaded and gone idle; the server HTML has no `src`.
 * - Save-Data, slow connections, reduced motion and blocked autoplay get the
 *   poster and "Play preview" instead.
 * - A stream that is not playable within 20 s counts as failed. A failed
 *   preview offers one tap on the master behind a Media Transformation URL
 *   (preload="metadata", never autoplayed), else one preview retry, then
 *   "Preview unavailable".
 * - It pauses while scrolled away and resumes unless the visitor paused it.
 * - Custom controls only: no native download UI, no context menu, no drag,
 *   no picture-in-picture or remote playback.
 */

const STUCK_BUFFERING_MS = 20_000

type PlaybackSource = "preview" | "master"

type PlayerPhase = "idle" | "tap" | "loading" | "ready" | "retry" | "failed"

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00"
  const total = Math.floor(seconds)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${s.toString().padStart(2, "0")}`
}

function blockMediaContextMenu(event: SyntheticEvent) {
  event.preventDefault()
}

/** The master file behind a `/cdn-cgi/media/<options>/…` preview, or "". */
function masterFallbackUrl(previewSrc: string): string {
  const master = previewSrc.replace(/\/cdn-cgi\/media\/[^/]+/, "")
  return master !== previewSrc ? master : ""
}

export function WallpaperPlayer({
  src,
  poster,
  title,
  posterAlt,
  className,
}: {
  /** Downscaled web preview (never the full-resolution master). */
  src: string
  poster: string
  title: string
  posterAlt?: string
  className?: string
}) {
  const previewSrc = src.trim()
  return (
    <PlayerInner
      key={previewSrc}
      previewSrc={previewSrc}
      poster={poster}
      title={title}
      posterAlt={posterAlt?.trim() || `${title} live wallpaper for Mac`}
      className={className}
    />
  )
}

function PlayerInner({
  previewSrc,
  poster,
  title,
  posterAlt,
  className,
}: {
  previewSrc: string
  poster: string
  title: string
  posterAlt: string
  className?: string
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const shellRef = useRef<HTMLDivElement>(null)
  const hideTimerRef = useRef<number | null>(null)
  const controlsRevealedRef = useRef(false)
  const sourceRef = useRef<PlaybackSource | null>(null)
  const startedRef = useRef(false)
  const previewRetriedRef = useRef(false)
  const autoPausedRef = useRef(false)
  const masterSrc = masterFallbackUrl(previewSrc)

  const [phase, setPhase] = useState<PlayerPhase>(
    previewSrc ? "idle" : "failed"
  )
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const [progress, setProgress] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [controlsVisible, setControlsVisible] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [scrubbing, setScrubbing] = useState(false)
  const [buffering, setBuffering] = useState(false)

  const ready = phase === "ready"
  const showLoader = phase === "loading" || (ready && buffering)
  const showPlayButton = phase === "tap" || phase === "retry"
  const controlsShown = ready && controlsVisible

  const start = useCallback(
    (source: PlaybackSource) => {
      const video = videoRef.current
      const url = source === "master" ? masterSrc : previewSrc
      if (!video || !url) return
      if (!startedRef.current) video.muted = true
      startedRef.current = true
      sourceRef.current = source
      autoPausedRef.current = false
      video.preload = source === "master" ? "metadata" : "none"
      video.src = url
      setBuffering(true)
      setPhase("loading")
      void video.play().catch((error: unknown) => {
        if (
          error instanceof DOMException &&
          error.name === "NotAllowedError" &&
          sourceRef.current === source
        ) {
          setBuffering(false)
          setPhase("tap")
        }
      })
    },
    [masterSrc, previewSrc]
  )

  const fail = useCallback(() => {
    const source = sourceRef.current
    if (!source) return
    sourceRef.current = null
    const video = videoRef.current
    if (video) {
      video.pause()
      video.removeAttribute("src")
      video.load()
    }
    setBuffering(false)
    setPlaying(false)
    setControlsVisible(false)
    setPhase(
      source === "preview" && (masterSrc || !previewRetriedRef.current)
        ? "retry"
        : "failed"
    )
  }, [masterSrc])

  const onPlayButton = () => {
    if (phase === "retry") {
      if (masterSrc) {
        start("master")
      } else {
        previewRetriedRef.current = true
        start("preview")
      }
      return
    }
    start(sourceRef.current ?? "preview")
  }

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current != null) {
      window.clearTimeout(hideTimerRef.current)
      hideTimerRef.current = null
    }
  }, [])

  const scheduleHideControls = useCallback(
    (isPlaying: boolean) => {
      clearHideTimer()
      if (!isPlaying) return
      hideTimerRef.current = window.setTimeout(() => {
        setControlsVisible(false)
      }, 2200)
    },
    [clearHideTimer]
  )

  const syncTime = useCallback(() => {
    const video = videoRef.current
    if (!video || !video.duration) return
    setCurrentTime(video.currentTime)
    setProgress(video.currentTime / video.duration)
  }, [])

  const revealControls = useCallback(
    (isPlaying: boolean = playing) => {
      if (!controlsVisible) syncTime()
      setControlsVisible(true)
      scheduleHideControls(isPlaying)
    },
    [controlsVisible, playing, scheduleHideControls, syncTime]
  )

  const markReady = useCallback(() => {
    if (!sourceRef.current) return
    setBuffering(false)
    setPhase((current) => (current === "loading" ? "ready" : current))
  }, [])

  const markBuffering = useCallback(() => {
    if (sourceRef.current) setBuffering(true)
  }, [])

  const revealControlsAfterFirstPlayback = useCallback(() => {
    if (controlsRevealedRef.current) return
    controlsRevealedRef.current = true
    syncTime()
    setControlsVisible(true)
    scheduleHideControls(true)
  }, [scheduleHideControls, syncTime])

  useEffect(() => clearHideTimer, [clearHideTimer])

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener("fullscreenchange", onFullscreenChange)
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange)
    }
  }, [])

  // Load the preview only once the player is near the viewport and the page
  // has loaded and gone idle, so it never competes with the poster (LCP).
  useEffect(() => {
    const shell = shellRef.current
    if (!shell || !previewSrc) return
    let cancelIdle: (() => void) | null = null
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        if (startedRef.current) return
        if (prefersLightweightMedia() || prefersReducedMotion()) {
          setPhase((current) => (current === "idle" ? "tap" : current))
          return
        }
        cancelIdle = afterPageLoadIdle(() => {
          if (!startedRef.current) start("preview")
        })
      },
      { rootMargin: "200px 0px" }
    )
    observer.observe(shell)
    return () => {
      observer.disconnect()
      cancelIdle?.()
    }
  }, [previewSrc, start])

  useEffect(() => {
    if (phase !== "loading") return
    const timer = window.setTimeout(fail, STUCK_BUFFERING_MS)
    return () => window.clearTimeout(timer)
  }, [phase, fail])

  useEffect(() => {
    const shell = shellRef.current
    if (!shell || !ready) return
    const observer = new IntersectionObserver(([entry]) => {
      const video = videoRef.current
      if (!entry || !video) return
      if (!entry.isIntersecting) {
        if (!video.paused) {
          autoPausedRef.current = true
          video.pause()
        }
      } else if (autoPausedRef.current) {
        autoPausedRef.current = false
        void video.play().catch(() => undefined)
      }
    })
    observer.observe(shell)
    return () => observer.disconnect()
  }, [ready])

  const togglePlay = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    autoPausedRef.current = false
    if (video.paused) {
      setPlaying(true)
      revealControls(true)
      void video.play().catch(() => setPlaying(false))
    } else {
      setPlaying(false)
      revealControls(false)
      video.pause()
    }
  }, [revealControls])

  const onVideoClick = () => {
    if (ready) togglePlay()
    else if (phase === "idle") start("preview")
  }

  const toggleMute = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    const nextMuted = !video.muted
    setMuted(nextMuted)
    revealControls()
    video.muted = nextMuted
  }, [revealControls])

  const toggleFullscreen = useCallback(async () => {
    const shell = shellRef.current
    if (!shell) return
    revealControls()
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      } else {
        await shell.requestFullscreen()
      }
    } catch {
      // Ignore fullscreen failures (Safari permissions, etc.).
    }
  }, [revealControls])

  const seekTo = useCallback(
    (ratio: number) => {
      const video = videoRef.current
      if (!video || !duration) return
      const clamped = Math.min(1, Math.max(0, ratio))
      const nextTime = clamped * duration
      video.currentTime = nextTime
      setProgress(clamped)
      setCurrentTime(nextTime)
    },
    [duration]
  )

  const seekFromClientX = (clientX: number, track: HTMLElement) => {
    const rect = track.getBoundingClientRect()
    seekTo((clientX - rect.left) / rect.width)
  }

  const onProgressPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault()
    const track = event.currentTarget
    track.setPointerCapture(event.pointerId)
    setScrubbing(true)
    seekFromClientX(event.clientX, track)
    revealControls()
  }

  const onProgressPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!scrubbing) return
    seekFromClientX(event.clientX, event.currentTarget)
  }

  const onProgressPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!scrubbing) return
    setScrubbing(false)
    try {
      event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {
      // Already released.
    }
  }

  // The seek bar is a proper slider for keyboards and assistive tech.
  const onSeekKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!duration) return
    const step = 5 / duration
    let next: number | null = null
    if (event.key === "ArrowRight" || event.key === "ArrowUp")
      next = progress + step
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown")
      next = progress - step
    else if (event.key === "Home") next = 0
    else if (event.key === "End") next = 1
    if (next === null) return
    event.preventDefault()
    seekTo(next)
    revealControls()
  }

  // The poster is the page's main picture: send resized AVIF/WebP copies, not
  // the original (up to ~1.5 MB). The player fills the 1260px column.
  const posterSrcSet = poster
    ? POSTER_WIDTHS.map(
        (width) => `${catalogImageUrlAtWidth(poster, width)} ${width}w`
      ).join(", ")
    : undefined
  const posterLarge = poster ? catalogImageUrlAtWidth(poster, 1280) : undefined

  return (
    <div
      ref={shellRef}
      className={cn(
        "group relative aspect-video overflow-hidden bg-black select-none",
        className
      )}
      onMouseMove={ready ? () => revealControls() : undefined}
      onMouseLeave={() => {
        if (playing) setControlsVisible(false)
      }}
      onFocusCapture={ready ? () => revealControls() : undefined}
      onContextMenu={blockMediaContextMenu}
    >
      {poster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={posterLarge}
          srcSet={posterSrcSet}
          sizes={POSTER_SIZES}
          alt={posterAlt}
          fetchPriority="high"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none [-webkit-user-drag:none]"
          draggable={false}
          onContextMenu={blockMediaContextMenu}
          onDragStart={blockMediaContextMenu}
        />
      ) : null}

      {previewSrc ? (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover [-webkit-user-drag:none]"
          poster={posterLarge || undefined}
          playsInline
          loop
          muted={muted}
          controls={false}
          controlsList="nodownload noremoteplayback noplaybackrate"
          disablePictureInPicture
          disableRemotePlayback
          draggable={false}
          preload="none"
          onClick={onVideoClick}
          onContextMenu={blockMediaContextMenu}
          onDragStart={blockMediaContextMenu}
          onLoadStart={markBuffering}
          onWaiting={markBuffering}
          onStalled={markBuffering}
          onSeeking={markBuffering}
          onCanPlay={markReady}
          onCanPlayThrough={markReady}
          onPlaying={() => {
            setPlaying(true)
            markReady()
            revealControlsAfterFirstPlayback()
          }}
          onSeeked={() => {
            const video = videoRef.current
            if (
              video &&
              !video.paused &&
              video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA
            ) {
              markReady()
            }
          }}
          onPause={() => setPlaying(false)}
          onTimeUpdate={() => {
            if (controlsVisible && !scrubbing) syncTime()
          }}
          onLoadedMetadata={() => {
            const video = videoRef.current
            if (!video) return
            setDuration(video.duration || 0)
          }}
          onError={fail}
          aria-label={title}
        />
      ) : null}

      {showPlayButton ? (
        <button
          type="button"
          onClick={onPlayButton}
          aria-label={`Play preview of ${title}`}
          className="absolute inset-0 z-10 flex cursor-pointer items-center justify-center bg-black/15 transition-colors duration-200 ease-apple hover:bg-black/25 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white motion-reduce:transition-none"
        >
          <span className="inline-flex h-11 items-center gap-2 rounded-full bg-paper/85 pr-5 pl-4 font-system text-[17px] font-semibold tracking-[-0.022em] text-ink-strong shadow-lg backdrop-blur-xl backdrop-saturate-[1.8]">
            <PlayIcon className="size-4" />
            Play preview
          </span>
        </button>
      ) : null}

      {phase === "failed" ? (
        <p className="pointer-events-none absolute bottom-4 left-4 z-10 rounded-full bg-paper/85 px-3.5 py-1.5 font-system text-[12px] font-semibold tracking-[-0.01em] text-ink-strong backdrop-blur-xl">
          Preview unavailable
        </p>
      ) : null}

      <div
        aria-hidden={!showLoader}
        className={cn(
          "pointer-events-none absolute inset-0 z-10 flex items-center justify-center transition-opacity duration-200 ease-apple motion-reduce:transition-none",
          showLoader ? "opacity-100" : "opacity-0"
        )}
      >
        {showLoader ? (
          <div
            role="status"
            aria-label="Loading video"
            className="flex size-11 items-center justify-center rounded-full bg-black/40 backdrop-blur-md"
          >
            <div className="size-[18px] rounded-full border-2 border-white/25 border-t-white motion-safe:animate-spin" />
          </div>
        ) : null}
      </div>

      {ready ? (
        // Hidden controls stay in the tab order (focus brings them back), and
        // the gradient never takes clicks: a tap on the film toggles playback.
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-linear-to-t from-black/60 via-black/25 to-transparent px-4 pt-16 pb-4 font-system transition-[opacity,translate] duration-300 ease-apple motion-reduce:transition-none md:px-6 md:pb-5",
            controlsShown
              ? "translate-y-0 opacity-100 *:pointer-events-auto"
              : "translate-y-1.5 opacity-0 focus-within:translate-y-0 focus-within:opacity-100"
          )}
        >
          <div
            role="slider"
            tabIndex={0}
            aria-label="Seek"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(currentTime)}
            aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
            className="group/seek relative flex h-5 w-full cursor-pointer touch-none items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            onPointerDown={onProgressPointerDown}
            onPointerMove={onProgressPointerMove}
            onPointerUp={onProgressPointerUp}
            onPointerCancel={onProgressPointerUp}
            onKeyDown={onSeekKeyDown}
          >
            <div className="relative h-1 w-full overflow-hidden rounded-full bg-white/30">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-white"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
            <span
              className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white opacity-0 shadow transition-opacity group-hover/seek:opacity-100 group-focus-visible/seek:opacity-100"
              style={{ left: `${progress * 100}%` }}
            />
          </div>

          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ControlButton
                label={playing ? "Pause" : "Play"}
                onClick={togglePlay}
              >
                {playing ? (
                  <PauseIcon className="size-4" />
                ) : (
                  <PlayIcon className="size-4" />
                )}
              </ControlButton>
              <ControlButton
                label={muted ? "Unmute" : "Mute"}
                onClick={toggleMute}
              >
                {muted ? (
                  <SpeakerOffIcon className="size-4" />
                ) : (
                  <SpeakerOnIcon className="size-4" />
                )}
              </ControlButton>
              <span className="ml-1 text-[12px] font-semibold tracking-[-0.01em] text-white/85 tabular-nums">
                {formatTime(currentTime)}
                {duration > 0 ? ` / ${formatTime(duration)}` : ""}
              </span>
            </div>
            <ControlButton
              label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
              onClick={() => void toggleFullscreen()}
            >
              {isFullscreen ? (
                <ExitFullscreenIcon className="size-4" />
              ) : (
                <EnterFullscreenIcon className="size-4" />
              )}
            </ControlButton>
          </div>
        </div>
      ) : null}
    </div>
  )
}

/** Round glass control, Apple's video-player look. */
function ControlButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="inline-flex size-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors duration-200 ease-apple hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:bg-white/30 motion-reduce:transition-none"
    >
      {children}
    </button>
  )
}
