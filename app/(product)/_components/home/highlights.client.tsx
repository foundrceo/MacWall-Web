"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent,
} from "react"

import { MacFrame } from "@/components/product/mac-frame"
import { PlayMark, StepTrack } from "@/components/product/step-player.client"
import {
  afterPageLoadIdle,
  prefersLightweightMedia,
} from "@/lib/deferred-media"
import { cn } from "@/lib/utils"

/** How long a slide without its own `seconds` stays before the gallery moves on. */
const DEFAULT_SECONDS = 5

/** One picture or film for one layout. */
export type HighlightShot = {
  /** A still (AVIF), when the slide has no film. */
  still?: string
  /** The film (H.264 MP4, no sound). */
  video?: string
  /** The film's first frame: what paints before it plays. */
  poster?: string
  /** The film's last frame: what reduced motion shows. */
  endFrame?: string
}

export type Highlight = {
  id: string
  /** The two-line caption at the top of the card. */
  lines: [string, string]
  /** Optional small print under the caption (requirements). */
  note?: string
  /** How long the slide stays: the film's length, so it is never cut off. */
  seconds?: number
  media: {
    /** What the picture or film shows, for assistive tech. */
    alt: string
    /**
     * Drawn over the screen and the tall picture: "lock-screen" puts the
     * Lock Screen's date, clock, the playing song's lyrics and the sign-in
     * row over the wallpaper film (LockScreenOverlay).
     */
    overlay?: "lock-screen"
    /** Loop the film (default: play once and rest on the last frame). */
    loop?: boolean
    /** Full screen (3024:1964), on a drawn Mac lid from 768px up. */
    screen?: HighlightShot
    /** 4:5, full-bleed under the caption on phones. */
    tall?: HighlightShot
    /**
     * Instead of screen/tall: two screens side by side, a desktop display
     * (16:9) and a Mac laptop (3024:1964), each with its own film, drawn
     * on the card's grey stage at every width.
     */
    pair?: {
      display: HighlightShot & { alt: string }
      laptop: HighlightShot & { alt: string }
    }
  }
}

const reducedMotionQuery = "(prefers-reduced-motion: reduce)"
const PHONE_QUERY = "(max-width: 767px)"
const WIDE_QUERY = "(min-width: 768px)"

function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener("change", onChange)
      return () => list.removeEventListener("change", onChange)
    },
    () => window.matchMedia(query).matches,
    () => false
  )
}

function usePrefersReducedMotion() {
  return useMediaQuery(reducedMotionQuery)
}

const noSubscribe = () => () => {}

/** Save-Data or a 2G/3G connection: films wait for a press. */
function usePrefersLightweightMedia() {
  return useSyncExternalStore(noSubscribe, prefersLightweightMedia, () => false)
}

/**
 * One slide's picture or film for one layout (`query`). The start frame is an
 * <img> under the video, so it paints first; the video gets its source only
 * when its slide is current or next and the gallery is near the screen, and
 * plays only while its slide is the current one and the gallery is playing.
 * A slide that stops being current rewinds, so it starts from the top the
 * next time. Reduced motion shows the end frame until the visitor presses
 * Play.
 */
function SlideShot({
  shot,
  alt,
  loop,
  query,
  current,
  load,
  play,
  eager = false,
}: {
  shot: HighlightShot
  alt: string
  loop: boolean
  query: string
  current: boolean
  load: boolean
  play: boolean
  /** The slide is current or next to it: its frames load now, so a slide
   *  never arrives as a black screen. Only for the layout on screen. */
  eager?: boolean
}) {
  const matches = useMediaQuery(query)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const { video, poster, endFrame, still } = shot

  // Attach the source once (only for the layout on screen).
  useEffect(() => {
    const element = videoRef.current
    if (!element || !video || !matches || !load || element.dataset.attached) return
    element.dataset.attached = "1"
    element.preload = "auto"
    element.src = video
    element.load()
  }, [video, matches, load])

  // Play while current and playing; otherwise pause, and rewind once the
  // slide is no longer the current one.
  useEffect(() => {
    const element = videoRef.current
    if (!element || !video) return
    if (matches && current && play && element.dataset.attached) {
      element.muted = true
      void element.play().catch(() => {
        /* Low Power Mode or a browser policy: the start frame stays. */
      })
    } else {
      element.pause()
      if (!current && element.currentTime > 0) element.currentTime = 0
    }
  }, [video, matches, current, play, load])

  const image = (src: string, className?: string) => (
    // eslint-disable-next-line @next/next/no-img-element -- art-directed slide media, sized by its box
    <img
      src={src}
      alt=""
      loading={eager && matches ? "eager" : "lazy"}
      decoding="async"
      className={cn("absolute inset-0 size-full object-cover", className)}
    />
  )

  return (
    <div className="absolute inset-0" role="img" aria-label={alt}>
      {still ? image(still) : null}
      {poster ? image(poster, endFrame ? "motion-reduce:hidden" : undefined) : null}
      {endFrame ? image(endFrame, "hidden motion-reduce:block") : null}
      {video ? (
        <video
          ref={videoRef}
          aria-hidden
          muted
          loop={loop}
          playsInline
          preload="none"
          disablePictureInPicture
          disableRemotePlayback
          onPlaying={() => setStarted(true)}
          className={cn(
            "absolute inset-0 size-full object-cover transition-opacity duration-500 ease-apple motion-reduce:transition-none",
            started ? "opacity-100" : "opacity-0"
          )}
        />
      ) : null}
    </div>
  )
}

/** The app's own demo song, "Midnight Echoes": the lines round the one being
 *  sung, which is cut into its sung and coming words. */
const LOCK_LYRICS = {
  before: "Rain keeps falling under neon stars",
  sung: "Every heartbeat",
  coming: "like a spark of fire",
  after: "Drive into the ocean dream tonight",
} as const

/**
 * The Lock Screen drawn over a wallpaper film, with the song's words on it,
 * as MacWall lays them out there (the app's LockClearance, with the My
 * Wallpaper scene): the date and the big clock at the top, the lyrics in the
 * band between the clock and the sign-in row, the sung words lit, and Touch
 * ID or Enter Password at the bottom. Nothing to press: music on the Lock
 * Screen is for looking. A locked Mac can't be screen-recorded, so it is
 * drawn here, in HTML, and stays sharp at any size.
 *
 * On the lid the sign-in row sits a little higher than the app's 5%,
 * because the card's edge cuts the screen's lowest tenth. Sizes are in
 * container units of the screen.
 */
function LockScreenOverlay({ layout }: { layout: "screen" | "tall" }) {
  const tall = layout === "tall"
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 @container font-system text-night-ink select-none"
    >
      {/* A soft scrim at the top and bottom, as macOS darkens the
          wallpaper behind the clock and the sign-in row. */}
      <div className="absolute inset-0 bg-linear-to-b from-night/30 via-night/0 via-45% to-night/45" />

      <div
        className={cn(
          "absolute inset-x-0 text-center",
          tall ? "top-[7%]" : "top-[5.5%]"
        )}
      >
        <p
          className={cn(
            "font-semibold text-night-ink/85",
            tall ? "text-[4.4cqw]" : "text-[1.6cqw]"
          )}
        >
          Tuesday 8 December
        </p>
        <p
          className={cn(
            "leading-[0.95] font-semibold tracking-[-0.02em] text-night-ink/90 tabular-nums",
            tall ? "mt-[0.5cqw] text-[27cqw]" : "mt-[0.2cqw] text-[11cqw]"
          )}
        >
          9:41
        </p>
      </div>

      <div
        className={cn(
          "absolute inset-x-[8%] text-center font-semibold tracking-[-0.015em] text-balance text-shadow-lg/25",
          tall
            ? "top-[45%] space-y-[3cqw] text-[5cqw] leading-[1.2]"
            : "top-[45%] space-y-[1.5cqw] text-[2cqw] leading-[1.2]"
        )}
      >
        <p className="text-night-ink/60">{LOCK_LYRICS.before}</p>
        <p
          className={cn(
            "leading-[1.12] text-night-ink",
            tall ? "text-[8.4cqw]" : "text-[3.9cqw]"
          )}
        >
          {LOCK_LYRICS.sung}{" "}
          <span className="text-night-ink/60">{LOCK_LYRICS.coming}</span>
        </p>
        <p className="text-night-ink/60">{LOCK_LYRICS.after}</p>
      </div>

      <div
        className={cn(
          "absolute inset-x-0 flex flex-col items-center",
          tall ? "bottom-[4.5%] gap-[2cqw]" : "bottom-[9.5%] gap-[0.8cqw]"
        )}
      >
        <span
          className={cn(
            "grid place-items-center rounded-full bg-night-ink/25 backdrop-blur-md",
            tall ? "size-[10cqw]" : "size-[3.3cqw]"
          )}
        >
          <svg viewBox="0 0 20 20" className="size-1/2 fill-current text-night-ink/90">
            <circle cx="10" cy="6.5" r="4" />
            <path d="M2 18.2C2 14.3 5.6 11.8 10 11.8s8 2.5 8 6.4c0 .5-.4.8-.9.8H2.9c-.5 0-.9-.3-.9-.8Z" />
          </svg>
        </span>
        <span
          className={cn(
            "font-medium text-night-ink/80",
            tall ? "text-[3.2cqw]" : "text-[0.95cqw]"
          )}
        >
          Touch ID or Enter Password
        </span>
      </div>
    </div>
  )
}

/**
 * Two screens on the card's grey stage: a desktop display and a Mac laptop,
 * each playing its own wallpaper. From 768px they stand 44px under the
 * caption, like the lid on the other cards, their feet cut by the card's
 * edge; on phones they sit in the 4:5 box under the caption.
 */
function PairStage({
  pair,
  loop,
  current,
  load,
  play,
  eager,
}: {
  pair: NonNullable<Highlight["media"]["pair"]>
  loop: boolean
  current: boolean
  load: boolean
  play: boolean
  eager: boolean
}) {
  const shot = (which: "display" | "laptop", query: string) => (
    <SlideShot
      shot={pair[which]}
      alt={pair[which].alt}
      loop={loop}
      query={query}
      current={current}
      load={load}
      play={play}
      eager={eager}
    />
  )
  return (
    <>
      <div className="relative aspect-[4/5] flex-1 bg-paper-sunk md:hidden">
        <div className="absolute top-[12%] left-[8%] w-[76%]">
          <MacFrame kind="display">{shot("display", PHONE_QUERY)}</MacFrame>
        </div>
        <div className="absolute right-[6%] bottom-[10%] w-[58%]">
          <MacFrame>{shot("laptop", PHONE_QUERY)}</MacFrame>
        </div>
      </div>
      <div className="relative hidden flex-1 md:block">
        {/* 2:1, so the display (66% wide, 1.34 times as wide as it is
            tall with its stand) is exactly as tall as the stage. */}
        <div className="absolute top-11 left-1/2 aspect-[2/1] h-[calc((100%-2.75rem)*1.06)] -translate-x-1/2">
        <div className="absolute bottom-0 left-0 w-[66%]">
          <MacFrame kind="display">{shot("display", WIDE_QUERY)}</MacFrame>
        </div>
        <div className="absolute right-0 bottom-0 w-[44%]">
          <MacFrame>{shot("laptop", WIDE_QUERY)}</MacFrame>
        </div>
        </div>
      </div>
    </>
  )
}

/**
 * Apple-style highlights gallery: big cards on a horizontal scroll-snap
 * track (the next card peeks), a dot capsule whose active dot fills while
 * that slide plays, and a play/pause button.
 *
 * Auto-advance runs only while the gallery is on screen, the visitor hasn't
 * paused it, the pointer or focus isn't on the cards, and reduced motion is
 * off (a visitor who prefers reduced motion can still press Play).
 */
export function HighlightsGallery({
  items,
  className,
}: {
  items: Highlight[]
  className?: string
}) {
  const count = items.length
  const last = count - 1

  const rootRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const slideRefs = useRef<(HTMLDivElement | null)[]>([])

  const reducedMotion = usePrefersReducedMotion()
  const lightweight = usePrefersLightweightMedia()
  const [active, setActive] = useState(0)
  /** null until the visitor presses play or pause: then their choice wins. */
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null)
  const [ended, setEnded] = useState(false)
  const [inView, setInView] = useState(false)
  /** The gallery has come within a window of the screen: films may load. */
  const [near, setNear] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [focused, setFocused] = useState(false)

  const activeRef = useRef(active)
  useEffect(() => {
    activeRef.current = active
  }, [active])

  const playing = userPlaying ?? (!reducedMotion && !lightweight)
  /** Films download only for visitors who will see them move: anyone
   *  who asked for less motion or data gets the still until they press. */
  const filmsLoad = near && playing
  const running = playing && !ended && inView && !hovering && !focused
  /** Films keep playing under the pointer or focus; only the clock waits. */
  const filmsPlay = playing && inView

  const scrollToSlide = useCallback(
    (index: number) => {
      const track = trackRef.current
      const slide = slideRefs.current[index]
      if (!track || !slide) return
      track.scrollTo({
        left: slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2,
        behavior: reducedMotion ? "auto" : "smooth",
      })
    },
    [reducedMotion]
  )

  /** Visitor-driven navigation (dots, arrow keys). */
  const goTo = useCallback(
    (index: number) => {
      const next = Math.min(Math.max(index, 0), last)
      setEnded(false)
      setActive(next)
      scrollToSlide(next)
    },
    [last, scrollToSlide]
  )

  // Called when the active dot's fill completes (StepTrack's onFull).
  // Kept in a ref so the track always reaches the current slide.
  const advanceRef = useRef<() => void>(() => {})
  useEffect(() => {
    advanceRef.current = () => {
      if (active >= last) {
        setEnded(true)
        return
      }
      setActive(active + 1)
      scrollToSlide(active + 1)
    }
  }, [active, last, scrollToSlide])

  // Only play while at least part of the gallery is on screen.
  useEffect(() => {
    const root = rootRef.current
    if (!root || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry?.isIntersecting ?? false),
      { threshold: 0.4 }
    )
    observer.observe(root)
    // Films may load once the gallery is near and the page itself has
    // finished loading, so they never compete with the hero.
    let cancelIdle: (() => void) | null = null
    const nearby = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          nearby.disconnect()
          cancelIdle = afterPageLoadIdle(() => setNear(true))
        }
      },
      { rootMargin: "100% 0px" }
    )
    nearby.observe(root)
    return () => {
      observer.disconnect()
      nearby.disconnect()
      cancelIdle?.()
    }
  }, [])

  // Swipes and trackpad scrolls: once the track settles, the card nearest
  // the centre becomes the active slide.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    let timer = 0
    const settle = () => {
      const centre = track.scrollLeft + track.clientWidth / 2
      let nearest = 0
      let best = Number.POSITIVE_INFINITY
      slideRefs.current.forEach((slide, index) => {
        if (!slide) return
        const distance = Math.abs(
          slide.offsetLeft + slide.offsetWidth / 2 - centre
        )
        if (distance < best) {
          best = distance
          nearest = index
        }
      })
      if (nearest !== activeRef.current) {
        setEnded(false)
        setActive(nearest)
      }
    }
    const onScroll = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(settle, 120)
    }
    track.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      track.removeEventListener("scroll", onScroll)
      window.clearTimeout(timer)
    }
  }, [])

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault()
      goTo(active + 1)
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      goTo(active - 1)
    } else if (event.key === "Home") {
      event.preventDefault()
      goTo(0)
    } else if (event.key === "End") {
      event.preventDefault()
      goTo(last)
    }
  }

  const onPointerEnter = (event: PointerEvent) => {
    if (event.pointerType === "mouse") setHovering(true)
  }

  const onToggle = () => {
    if (ended) {
      setUserPlaying(true)
      goTo(0)
      return
    }
    setUserPlaying(!playing)
  }

  const toggleLabel = ended
    ? "Replay highlights"
    : playing
      ? "Pause highlights"
      : "Play highlights"

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="MacWall highlights"
      className={cn("font-system", className)}
    >
      {/* Every slide stays in the DOM (it's a scroller), so nothing changes
          for a live region to read; this line names the slide the visitor
          moved to while the gallery isn't auto-advancing. */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {focused || !playing
          ? `Slide ${active + 1} of ${count}: ${items[active]?.lines.join(" ")}`
          : ""}
      </p>
      <div
        ref={trackRef}
        tabIndex={0}
        role="group"
        aria-label="Slides. Use the left and right arrow keys to move between them."
        onKeyDown={onKeyDown}
        onFocus={(event) =>
          // Keyboard focus pauses; a mouse click on a card doesn't (hover does).
          setFocused(event.currentTarget.matches(":focus-visible"))
        }
        onBlur={() => setFocused(false)}
        onPointerEnter={onPointerEnter}
        onPointerLeave={() => setHovering(false)}
        className="relative scrollbar-none flex snap-x snap-mandatory scroll-px-[6.25vw] gap-3 overflow-x-auto overscroll-x-contain scroll-smooth px-[6.25vw] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action motion-reduce:scroll-auto md:gap-5 lg:scroll-px-[max(6.25vw,calc((100vw_-_var(--container-wide))/2))] lg:px-[max(6.25vw,calc((100vw_-_var(--container-wide))/2))]"
      >
        {items.map((item, index) => (
          <div
            key={item.id}
            ref={(node) => {
              slideRefs.current[index] = node
            }}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${count}`}
            className="relative flex w-[87.5vw] max-w-wide shrink-0 snap-start snap-always flex-col overflow-hidden rounded-tile bg-paper squircle md:aspect-[1260/612]"
          >
            {/* The caption block is the same height on every card (on
                phones it reserves three lines, or two and the note; wider,
                the note hangs in the gap under the caption), so every
                picture starts at the same place. */}
            <div className="relative z-10 min-h-[7.75rem] px-6 pt-8 pb-5 text-center md:min-h-0 md:px-10 md:pt-10 md:pb-0 lg:pt-12">
              <p className="text-[19px] leading-[1.21] font-semibold tracking-[0.012em] text-balance text-ink-strong/90 md:text-[28px] md:leading-[1.143] md:tracking-[0.007em]">
                <span className="block">{item.lines[0]}</span>
                <span className="block">{item.lines[1]}</span>
              </p>
              {item.note ? (
                <p className="mt-2 text-fine text-ink-soft md:absolute md:inset-x-0 md:mt-2.5">
                  {item.note}
                </p>
              ) : null}
            </div>
            {item.media.pair ? (
              <PairStage
                pair={item.media.pair}
                loop={item.media.loop ?? false}
                current={index === active}
                load={filmsLoad && (index === active || index === active + 1)}
                play={filmsPlay}
                eager={near && Math.abs(index - active) <= 1}
              />
            ) : (
              <>
                {/* Phones: the 4:5 picture, full-bleed under the caption. */}
                <div className="relative aspect-[4/5] flex-1 bg-paper-sunk md:hidden">
                  <SlideShot
                    shot={item.media.tall ?? {}}
                    alt={item.media.alt}
                    loop={item.media.loop ?? false}
                    query={PHONE_QUERY}
                    current={index === active}
                    load={filmsLoad && (index === active || index === active + 1)}
                    play={filmsPlay}
                    eager={near && Math.abs(index - active) <= 1}
                  />
                  {item.media.overlay === "lock-screen" ? (
                    <LockScreenOverlay layout="tall" />
                  ) : null}
                </div>
                {/* Wider: the full screen on a drawn Mac lid 44px under the
                    caption, sized from the card's height so the card's
                    edge cuts only its chin and the screen's lowest tenth,
                    the way Apple crops through a device. */}
                <div className="relative hidden flex-1 md:block">
                  <div className="absolute top-11 left-1/2 aspect-[878/593] h-[calc((100%-2.75rem)*1.12)] -translate-x-1/2">
                    <MacFrame kind="lid">
                      <SlideShot
                        shot={item.media.screen ?? {}}
                        alt={item.media.alt}
                        loop={item.media.loop ?? false}
                        query={WIDE_QUERY}
                        current={index === active}
                        load={filmsLoad && (index === active || index === active + 1)}
                        play={filmsPlay}
                        eager={near && Math.abs(index - active) <= 1}
                      />
                      {item.media.overlay === "lock-screen" ? (
                        <LockScreenOverlay layout="screen" />
                      ) : null}
                    </MacFrame>
                  </div>
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-center gap-3 px-4 md:mt-10 md:gap-3.5 md:px-6">
        {/* Bencho's step player (owner, 2026-12-09): the bar eases from
            dot to dot, the dots it crosses ripple in its wake, and the
            visited ones stay inked. The gallery keeps its own clock rules
            (on screen, not hovered, not keyboard-focused). */}
        <div className="spl-tokens flex h-14 items-center rounded-full bg-paper-sunk/80 px-6 backdrop-blur-xl">
          <StepTrack
            count={count}
            at={active}
            running={running}
            pace={items[active]?.seconds ?? DEFAULT_SECONDS}
            onPick={goTo}
            onFull={() => advanceRef.current()}
            labelFor={(index) =>
              `Show slide ${index + 1} of ${count}: ${items[index]?.lines[0] ?? ""}`
            }
            dot={8}
            bar={48}
            gap={12}
            // A 44px-tall, 20px-wide tap area round each 8px dot.
            className="[&_.spl-dot]:after:-inset-x-[6px] [&_.spl-dot]:after:-inset-y-[18px] [&_.spl-dot:focus-visible]:shadow-none [&_.spl-dot:focus-visible]:outline-2 [&_.spl-dot:focus-visible]:outline-offset-2 [&_.spl-dot:focus-visible]:outline-action"
          />
        </div>

        <button
          type="button"
          onClick={onToggle}
          aria-label={toggleLabel}
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-paper-sunk/80 text-ink-strong backdrop-blur-xl transition-[background-color,scale] duration-200 ease-apple hover:bg-paper-sunk focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action active:scale-[0.96] motion-reduce:transition-none"
        >
          {ended ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              focusable={false}
              className="size-5"
            >
              <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" />
              <path d="M4.5 4.5v3.6h3.6" />
            </svg>
          ) : (
            /* one mark that morphs between pause and play */
            <PlayMark playing={playing} size={20} still={reducedMotion} />
          )}
        </button>
      </div>
    </div>
  )
}
