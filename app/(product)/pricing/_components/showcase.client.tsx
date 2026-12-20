"use client"

import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"

import { Film } from "@/components/product/film.client"
import { FilmGroupContext } from "@/components/product/film-group.client"
import { MacFrame } from "@/components/product/mac-frame"
import { PlayMark, StepTrack } from "@/components/product/step-player.client"
import { prefersLightweightMedia } from "@/lib/deferred-media"
import { cn } from "@/lib/utils"

type ShowcaseFilm = {
  src: string
  poster: string
  endFrame: string
  label: string
}

export type ShowcaseSlide = {
  title: string
  body: string
  /** How long the slide stays: its film's length. */
  seconds: number
} & (
  | { film: ShowcaseFilm; pair?: undefined }
  | { film?: undefined; pair: { display: ShowcaseFilm; laptop: ShowcaseFilm } }
)

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)"

function subscribeReduce(onChange: () => void) {
  const query = window.matchMedia(REDUCE_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

const noSubscribe = () => () => {}

/**
 * A Mac on black that plays one feature after another, with its name under it
 * and the home highlights' step player at the foot.
 *
 * - It moves on only while it is on screen and nobody is pointing at it or
 *   has the keyboard in it, and never by itself under reduced motion or
 *   Save-Data. The round button stops and starts everything (WCAG 2.2.2).
 * - Only the current slide's film loads; the next slide's start frame is
 *   fetched ahead, so a change never shows an empty screen.
 * - Every caption is in the HTML, in one grid cell, so the panel keeps its
 *   height. Only the current one is read out or shown.
 */
export function ShowcasePlayer({
  slides,
}: {
  slides: readonly ShowcaseSlide[]
}) {
  const root = useRef<HTMLElement>(null)
  const [at, setAt] = useState(0)
  /** The slide before, kept under the new one while it fades in. */
  const [before, setBefore] = useState(0)
  const [intent, setIntent] = useState<"play" | "pause" | null>(null)
  const [seen, setSeen] = useState(false)
  const [held, setHeld] = useState(false)
  const reduced = useSyncExternalStore(
    subscribeReduce,
    () => window.matchMedia(REDUCE_QUERY).matches,
    () => false
  )
  const lightweight = useSyncExternalStore(
    noSubscribe,
    prefersLightweightMedia,
    () => false
  )
  const playing = intent ? intent === "play" : !reduced && !lightweight
  const group = useMemo(() => ({ intent, setIntent }), [intent])

  const go = (index: number) => {
    const next = (index + slides.length) % slides.length
    if (next === at) return
    setBefore(at)
    setAt(next)
  }

  useEffect(() => {
    const element = root.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => setSeen(entry.isIntersecting),
      { threshold: 0.35 }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!seen) return
    const next = slides[(at + 1) % slides.length]
    for (const film of next.film
      ? [next.film]
      : [next.pair.display, next.pair.laptop]) {
      new Image().src = film.poster
    }
  }, [seen, at, slides])

  const slide = slides[at]
  const last = slides[before]
  const round =
    "flex size-11 shrink-0 items-center justify-center rounded-full bg-night-tile text-night-ink transition-[background-color,scale] duration-200 ease-apple hover:bg-white/20 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link-night motion-reduce:transition-none"

  return (
    <FilmGroupContext.Provider value={group}>
      <section
        ref={root}
        data-tone="dark"
        aria-roledescription="carousel"
        aria-label="What you get with MacWall Pro"
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHeld(true)
        }}
        onPointerLeave={() => setHeld(false)}
        onFocus={(event) => {
          if (event.target.matches(":focus-visible")) setHeld(true)
        }}
        onBlur={() => setHeld(false)}
        className="flex h-full flex-col rounded-tile bg-night p-5 font-system text-night-ink squircle sm:p-8"
      >
        <div className="my-auto py-8 sm:py-10">
          <div className="relative mx-auto max-w-[600px]">
            <div
              className={cn(
                "transition-opacity duration-300 ease-out motion-reduce:transition-none",
                slide.pair && "opacity-0"
              )}
              aria-hidden={slide.pair ? true : undefined}
            >
              <MacFrame finish="dark" shadow={false}>
                <div className="relative size-full bg-night">
                  {last.film ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={last.film.endFrame}
                      alt=""
                      className="absolute inset-0 size-full object-cover"
                    />
                  ) : null}
                  {slide.film ? (
                    <div
                      key={at}
                      className="absolute inset-0 transition-opacity duration-500 ease-out motion-reduce:transition-none starting:opacity-0"
                    >
                      <Film
                        {...slide.film}
                        fill
                        tone="dark"
                        shape="none"
                        priority={at === 0}
                      />
                    </div>
                  ) : null}
                </div>
              </MacFrame>
            </div>
            {slide.pair ? (
              <div
                key={at}
                className="absolute inset-0 flex items-end justify-center transition-opacity duration-500 ease-out motion-reduce:transition-none starting:opacity-0"
              >
                <div className="w-[68%]">
                  <MacFrame kind="display" finish="dark" shadow={false}>
                    <Film
                      {...slide.pair.display}
                      fill
                      tone="dark"
                      shape="none"
                    />
                  </MacFrame>
                </div>
                <div className="-ml-[14%] w-[46%]">
                  <MacFrame finish="dark" shadow={false}>
                    <Film
                      {...slide.pair.laptop}
                      fill
                      tone="dark"
                      shape="none"
                    />
                  </MacFrame>
                </div>
              </div>
            ) : null}
          </div>
          <div
            className="mx-auto mt-8 grid max-w-[22em] text-center text-[19px] leading-[1.42] tracking-[0.012em] sm:mt-10 sm:text-[21px] sm:leading-[1.38] sm:tracking-[0.011em]"
            aria-live={playing ? "off" : "polite"}
          >
            {slides.map((item, index) => (
              <p
                key={item.title}
                aria-hidden={index !== at}
                className={cn(
                  "text-balance transition-opacity duration-300 ease-out [grid-area:1/1] motion-reduce:transition-none",
                  index === at ? "opacity-100 delay-150" : "opacity-0"
                )}
              >
                <span className="font-semibold">{item.title}</span>{" "}
                <span className="text-night-soft">{item.body}</span>
              </p>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-center gap-1.5 sm:gap-2.5 lg:justify-start">
          <button
            type="button"
            aria-label="Previous feature"
            onClick={() => go(at - 1)}
            className={cn(round, "max-[379px]:hidden")}
          >
            <HugeiconsIcon
              icon={ArrowLeft01Icon}
              strokeWidth={2}
              className="size-5"
            />
          </button>
          <div className="spl-tokens flex h-11 items-center rounded-full bg-night-tile px-3 sm:px-4">
            <StepTrack
              count={slides.length}
              at={at}
              running={playing && seen && !held}
              pace={slide.seconds}
              onPick={go}
              onFull={() => go(at + 1)}
              labelFor={(index) =>
                `Show ${index + 1} of ${slides.length}: ${slides[index].title}`
              }
              dot={7}
              bar={20}
              gap={8}
              className="[&_.spl-dot]:after:-inset-x-[4px] [&_.spl-dot]:after:-inset-y-[18px] [&_.spl-dot:focus-visible]:shadow-none [&_.spl-dot:focus-visible]:outline-2 [&_.spl-dot:focus-visible]:outline-offset-2 [&_.spl-dot:focus-visible]:outline-link-night"
            />
          </div>
          <button
            type="button"
            aria-label="Next feature"
            onClick={() => go(at + 1)}
            className={cn(round, "max-[379px]:hidden")}
          >
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              strokeWidth={2}
              className="size-5"
            />
          </button>
          <button
            type="button"
            aria-label={playing ? "Pause the films" : "Play the films"}
            onClick={() => setIntent(playing ? "pause" : "play")}
            className={cn(round, "lg:ml-auto")}
          >
            <PlayMark playing={playing} size={16} still={reduced} />
          </button>
        </div>
      </section>
    </FilmGroupContext.Provider>
  )
}
