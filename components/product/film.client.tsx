"use client"

import {
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"

import { FilmGroupContext } from "@/components/product/film-group.client"
import { MacFrame, type MacFrameProps } from "@/components/product/mac-frame"
import { PlayMark } from "@/components/product/step-player.client"
import {
  afterPageLoadIdle,
  prefersLightweightMedia,
} from "@/lib/deferred-media"
import { cn } from "@/lib/utils"

/**
 * A product film, played the way Apple's product pages play theirs.
 *
 * - The start frame (`poster`) is an <img> in the HTML, so the frame is
 *   painted before any script runs and the box never changes size.
 * - The video carries no source and `preload="none"` until the film is
 *   within half a window of the viewport and the page has finished
 *   loading (so it never competes with the first paint); then the source
 *   is attached. A visitor who asked for less motion or less data
 *   downloads nothing until they press Play.
 * - It plays, muted and inline, only while at least half of it (or half the
 *   window) is on screen, and pauses when it leaves, when the tab is hidden,
 *   and when the visitor pauses it. Their choice wins until they press again.
 * - `loop={false}` plays once and rests on the last frame, with a Replay
 *   button, like Apple's story films.
 * - Reduced motion (and Save-Data or a 2G/3G connection) never autoplays:
 *   the visitor sees `endFrame` (or the poster) and can still press Play.
 *   The start and end frames are one <picture>, so only the frame shown
 *   is downloaded.
 * - A round play/pause button (the highlights' morphing mark) is always
 *   there, so motion can be stopped (WCAG 2.2.2). Inside a `FilmGroup`
 *   (film-group.client.tsx) the films share the group's one button instead.
 * - Phones (under 768px) get `srcPhone` / `posterPhone` when given:
 *   art-directed assets, not a crop of the desktop film.
 *
 * Props:
 *   src           the film (H.264 MP4)
 *   srcPhone      the phone film, picked once when the source is attached
 *   poster        the start frame (strongly recommended: it is what paints)
 *   posterPhone   the phone start frame
 *   endFrame      the still shown under reduced motion (defaults to poster)
 *   label         what the film shows, for assistive tech
 *   loop          true (default) loops; false plays once
 *   ratio         CSS aspect ratio of the box, e.g. "16 / 9"
 *   fill          fill a positioned parent instead (MediaSlot uses this)
 *   frame         draw a Mac round the film: MacFrame props (kind, finish,
 *                 screen, notch, shadow, glare, lid). The film fills its screen
 *   tone          "light" | "dark": placeholder colour and button contrast
 *   shape         "media" (20px squircle, default) | "tile" | "none"
 *   fit           "cover" (default) | "contain"
 *   controls      "below" (under it, at its right edge, as on Apple's
 *                 product films; the default) | "overlay" (on the film,
 *                 bottom right: only where there is no room below, as in
 *                 the closer-look viewer) | "none" (only for a film of 5s
 *                 or less that plays once). Ignored inside a FilmGroup
 *   priority      the page's first film: eager poster at high priority
 *   className, mediaClassName (object-position and the like)
 */

export type FilmProps = {
  src: string
  srcPhone?: string
  poster?: string
  posterPhone?: string
  endFrame?: string
  label: string
  loop?: boolean
  ratio?: string
  fill?: boolean
  frame?: Omit<MacFrameProps, "children" | "src" | "alt" | "priority">
  tone?: "light" | "dark"
  shape?: "media" | "tile" | "none"
  fit?: "cover" | "contain"
  controls?: "overlay" | "below" | "none"
  priority?: boolean
  className?: string
  mediaClassName?: string
}

type Status = "idle" | "playing" | "paused" | "ended"

const PHONE_QUERY = "(max-width: 767px)"
const REDUCE_QUERY = "(prefers-reduced-motion: reduce)"
/** How much of the film must be on screen before it plays. */
const PLAY_AT = 0.5

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCE_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCE_QUERY).matches,
    () => false
  )
}

export function Film({
  src,
  srcPhone,
  poster,
  posterPhone,
  endFrame,
  label,
  loop = true,
  ratio,
  fill = false,
  frame,
  tone = "light",
  shape = "media",
  fit = "cover",
  controls,
  priority = false,
  className,
  mediaClassName,
}: FilmProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const labelId = useId()

  const reducedMotion = usePrefersReducedMotion()
  const group = useContext(FilmGroupContext)
  const [status, setStatus] = useState<Status>("idle")
  /** The film has painted a frame of its own: the poster can go. */
  const [started, setStarted] = useState(false)

  /** null until the visitor presses the button; then their choice wins. */
  const intent = useRef<"play" | "pause" | null>(null)
  const inView = useRef(false)
  const reduce = useRef(reducedMotion)
  const ended = useRef(false)
  /** The page has loaded and the film is near: it may fetch on its own. */
  const ready = useRef(false)
  /** The group's choice (when the film is in a FilmGroup). */
  const groupIntent = useRef(group?.intent ?? null)

  const attach = useCallback(() => {
    const video = videoRef.current
    if (!video || video.dataset.attached) return
    const phone = srcPhone && window.matchMedia(PHONE_QUERY).matches
    video.dataset.attached = "1"
    video.muted = true
    video.preload = "auto"
    video.src = phone ? srcPhone : src
    video.load()
  }, [src, srcPhone])

  const play = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    attach()
    video.muted = true
    void video.play().catch(() => {
      /* Low Power Mode or a browser policy refused: show Play. */
      setStatus((current) => (current === "ended" ? current : "paused"))
    })
  }, [attach])

  /** The visitor's choice wins; otherwise films move unless they asked
   *  for less motion or less data. */
  const wantsMotion = useCallback(() => {
    const chosen = groupIntent.current ?? intent.current
    return (
      chosen === "play" ||
      (chosen === null && !reduce.current && !prefersLightweightMedia())
    )
  }, [])

  /** Play or pause to match what the page and the visitor want now. */
  const sync = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    const pressed = (groupIntent.current ?? intent.current) === "play"
    const shouldPlay =
      (ready.current || pressed) &&
      inView.current &&
      document.visibilityState === "visible" &&
      !ended.current &&
      wantsMotion()
    if (shouldPlay) {
      if (video.paused) play()
    } else if (!video.paused) {
      video.pause()
    }
  }, [play, wantsMotion])

  useEffect(() => {
    reduce.current = reducedMotion
    sync()
  }, [reducedMotion, sync])

  const chosenByGroup = group?.intent ?? null
  useEffect(() => {
    if (!group) return
    groupIntent.current = chosenByGroup
    // A group Replay or Play starts films that had finished, too.
    if (chosenByGroup === "play") ended.current = false
    sync()
  }, [group, chosenByGroup, sync])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    if (typeof IntersectionObserver === "undefined") {
      inView.current = true
      ready.current = true
      sync()
      return
    }

    /* Attach the source a little before the film arrives, once the page
       has loaded, and only for a visitor who will see it move (pressing
       Play attaches it for everyone else). */
    let cancelIdle: (() => void) | null = null
    const near = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          near.disconnect()
          cancelIdle = afterPageLoadIdle(() => {
            ready.current = true
            if (wantsMotion()) attach()
            sync()
          })
        }
      },
      { rootMargin: "50% 0px" }
    )

    /* Play when half of it is visible, or it fills half the window (a
       film taller than the window can never be half visible); pause
       when it has left. */
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const windowH = entry.rootBounds?.height ?? window.innerHeight
          const visible =
            entry.intersectionRatio >= PLAY_AT ||
            entry.intersectionRect.height >= windowH * PLAY_AT
          if (visible) inView.current = true
          else if (!entry.isIntersecting) inView.current = false
        }
        sync()
      },
      { threshold: [0, 0.25, PLAY_AT, 0.75, 1] }
    )

    near.observe(root)
    seen.observe(root)
    document.addEventListener("visibilitychange", sync)
    return () => {
      near.disconnect()
      seen.disconnect()
      cancelIdle?.()
      document.removeEventListener("visibilitychange", sync)
    }
  }, [attach, sync, wantsMotion])

  const onToggle = () => {
    const video = videoRef.current
    if (!video) return
    if (status === "ended") {
      ended.current = false
      intent.current = "play"
      video.currentTime = 0
      play()
    } else if (video.paused) {
      intent.current = "play"
      play()
    } else {
      intent.current = "pause"
      video.pause()
    }
  }

  const dark = tone === "dark"
  const placement = group ? "none" : (controls ?? "below")
  const fitClass = fit === "contain" ? "object-contain" : "object-cover"
  const verb =
    status === "playing" ? "Pause" : status === "ended" ? "Replay" : "Play"

  const media = (
    <div
      className="absolute inset-0"
      role="img"
      aria-label={label}
      id={labelId}
    >
      <video
        ref={videoRef}
        className={cn("absolute inset-0 size-full", fitClass, mediaClassName)}
        muted
        loop={loop}
        playsInline
        preload="none"
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden
        onPlaying={() => {
          setStarted(true)
          setStatus("playing")
        }}
        onPause={(event) => {
          if (!event.currentTarget.ended) setStatus("paused")
        }}
        onEnded={() => {
          ended.current = true
          setStatus("ended")
        }}
      />
      {poster || endFrame ? (
        <div
          aria-hidden
          className={cn(
            "absolute inset-0 transition-opacity duration-500 ease-apple motion-reduce:transition-none",
            started && "opacity-0"
          )}
        >
          {/* One picture: reduced motion gets the end frame (where the film
              rests), phones their own start frame, everyone else the
              poster. The browser fetches only the one it shows. */}
          <picture className="absolute inset-0">
            {endFrame ? (
              <source media={REDUCE_QUERY} srcSet={endFrame} />
            ) : null}
            {posterPhone ? (
              <source media={PHONE_QUERY} srcSet={posterPhone} />
            ) : null}
            <img
              src={poster ?? endFrame}
              alt=""
              className={cn("size-full", fitClass, mediaClassName)}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              decoding="async"
            />
          </picture>
        </div>
      ) : null}
    </div>
  )

  const button =
    placement === "none" ? null : (
      <button
        type="button"
        onClick={onToggle}
        aria-label={`${verb} film`}
        aria-describedby={labelId}
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full backdrop-blur-xl transition-[background-color,scale] duration-200 ease-apple focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.96] motion-reduce:transition-none",
          placement === "overlay"
            ? "absolute right-4 bottom-4 z-10 size-11 bg-night/40 text-night-ink hover:bg-night/60 md:right-5 md:bottom-5"
            : "size-14",
          placement === "below" &&
            (dark
              ? "bg-night-tile text-night-ink hover:bg-night-line"
              : "bg-paper-sunk/80 text-ink-strong hover:bg-paper-sunk"),
          dark ? "focus-visible:outline-link-night" : "focus-visible:outline-action"
        )}
      >
        {status === "ended" ? (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            focusable={false}
            className={placement === "overlay" ? "size-4" : "size-5"}
          >
            <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" />
            <path d="M4.5 4.5v3.6h3.6" />
          </svg>
        ) : (
          <PlayMark
            playing={status === "playing"}
            size={placement === "overlay" ? 16 : 20}
            still={reducedMotion}
          />
        )}
      </button>
    )

  if (frame) {
    return (
      <div ref={rootRef} className={cn("relative min-w-0", className)}>
        <MacFrame {...frame}>{media}</MacFrame>
        {placement === "below" ? (
          <div className="mt-4 flex justify-end md:mt-5">{button}</div>
        ) : (
          button
        )}
      </div>
    )
  }

  /* The film's own box: rounded, at its ratio (or filling its parent). */
  const boxClass = cn(
    "isolate min-w-0 overflow-hidden",
    fill ? "absolute inset-0" : "relative",
    !fill && (dark ? "bg-night-tile" : "bg-paper-sunk"),
    !fill && shape === "media" && "squircle rounded-media",
    !fill && shape === "tile" && "squircle rounded-tile"
  )
  const boxStyle = ratio && !fill ? { aspectRatio: ratio } : undefined

  if (placement === "below") {
    return (
      <div ref={rootRef} className={cn("relative min-w-0", className)}>
        <div className={boxClass} style={boxStyle}>
          {media}
        </div>
        <div className="mt-4 flex justify-end md:mt-5">{button}</div>
      </div>
    )
  }

  return (
    <div ref={rootRef} className={cn(boxClass, className)} style={boxStyle}>
      {media}
      {button}
    </div>
  )
}
