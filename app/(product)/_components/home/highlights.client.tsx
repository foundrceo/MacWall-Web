"use client"

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent,
} from "react"

import {
  FeaturePreview,
  type PreviewName,
} from "@/components/product/feature-preview"
import { FilmGroupContext } from "@/components/product/film-group.client"
import { PlayMark, StepTrack } from "@/components/product/step-player.client"
import { prefersDataSaver } from "@/lib/deferred-media"
import { cn } from "@/lib/utils"

export type Highlight = {
  caption: string
  note?: string
  /** How long the slide stays: the film's length, so it is never cut off. */
  seconds: number
  media: PreviewName
}

const reducedMotionQuery = "(prefers-reduced-motion: reduce)"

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

/** Save-Data: films wait for a press. */
function usePrefersLightweightMedia() {
  return useSyncExternalStore(noSubscribe, prefersDataSaver, () => false)
}

/**
 * A centered MacBook with part of the neighboring screens visible. The
 * track's inline padding centers the first and last snap points, too.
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
  const [intent, setIntent] = useState<"play" | "pause" | null>(null)
  const group = useMemo(() => ({ intent, setIntent }), [intent])
  const [ended, setEnded] = useState(false)
  const [inView, setInView] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [focused, setFocused] = useState(false)

  const activeRef = useRef(active)
  useEffect(() => {
    activeRef.current = active
  }, [active])

  const playing = intent ? intent === "play" : !reducedMotion && !lightweight
  const running = playing && !ended && inView && !hovering && !focused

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
      ([entry]) => setInView(entry.intersectionRatio >= 0.4),
      { threshold: 0.4 }
    )
    observer.observe(root)
    return () => observer.disconnect()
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
      setIntent("play")
      goTo(0)
      return
    }
    setIntent(playing ? "pause" : "play")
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
      className={cn("relative font-system", className)}
    >
      {/* Every slide stays in the DOM (it's a scroller), so nothing changes
          for a live region to read; this line names the slide the visitor
          moved to while the gallery isn't auto-advancing. */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {focused || !playing
          ? `Slide ${active + 1} of ${count}: ${items[active]?.caption}`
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
        className="relative scrollbar-none flex snap-x snap-mandatory gap-1.5 overflow-x-auto overscroll-x-contain scroll-smooth px-[10%] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action motion-reduce:scroll-auto md:gap-[4vw] md:px-[16%] lg:px-[max(19%,calc(50%_-_28rem))]"
      >
        {items.map((item, index) => {
          const wide =
            item.media === "catalog" ||
            item.media === "music" ||
            item.media === "lock"
          const selected = index === active
          return (
            <div
              key={item.media}
              ref={(node) => {
                slideRefs.current[index] = node
              }}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${count}`}
              className="flex w-full shrink-0 snap-center flex-col items-center gap-5 md:gap-6"
            >
              {/* Hold the top edge steady as the recording aspect ratio changes. */}
              <div className="relative flex aspect-[3200/2196] w-full items-start justify-center md:aspect-[3200/1955]">
                <div
                  className={cn(
                    "w-full transition-opacity duration-300 ease-apple motion-reduce:transition-none",
                    !wide && "md:w-[89%]",
                    !selected && "opacity-60"
                  )}
                >
                  <FilmGroupContext.Provider value={group}>
                    <FeaturePreview
                      name={item.media}
                      active={selected}
                      keyboard={wide ? "wide" : "standard"}
                    />
                  </FilmGroupContext.Provider>
                </div>
                {!selected && (
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={`View ${item.caption}`}
                    className="absolute inset-0 cursor-pointer"
                    onClick={() => goTo(index)}
                  />
                )}
              </div>
              <div
                className={cn(
                  "w-full max-w-copy text-center text-balance transition-opacity duration-300 ease-apple motion-reduce:transition-none",
                  !selected && "opacity-0"
                )}
              >
                <p className="text-[19px] leading-[1.21] font-semibold tracking-[0.012em] text-night-ink md:text-[24px] md:leading-[1.17] md:tracking-[0.009em] lg:text-title lg:leading-[1.143] lg:tracking-[0.007em]">
                  {item.caption}
                </p>
                {item.note ? (
                  <p className="mt-2 text-fine text-night-soft">{item.note}</p>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>

      <div
        id="home-highlights-controls"
        className="mt-6 flex items-center justify-center gap-3 md:mt-8"
      >
        {/* Bencho's step player (owner, 2026-12-09): the bar eases from
            dot to dot, the dots it crosses ripple in its wake, and the
            visited ones stay inked. The gallery keeps its own clock rules
            (on screen, not hovered, not keyboard-focused). */}
        <div className="spl-tokens flex h-11 items-center rounded-full bg-night-tile/90 px-5 backdrop-blur-xl md:h-12">
          <StepTrack
            count={count}
            at={active}
            running={running}
            pace={items[active].seconds}
            onPick={goTo}
            onFull={() => advanceRef.current()}
            labelFor={(index) =>
              `Show slide ${index + 1} of ${count}: ${items[index].caption}`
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
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-night-tile/90 text-night-ink backdrop-blur-xl transition-[background-color,scale] duration-200 ease-apple hover:bg-night-tile focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action active:scale-[0.96] motion-reduce:transition-none md:size-12"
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
