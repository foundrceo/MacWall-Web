"use client"

import { useEffect, useRef, useState } from "react"

import { Film } from "@/components/product/film.client"
import { cn } from "@/lib/utils"

/**
 * The performance film with a line under it, left of its play button, that
 * says what MacWall is doing at that moment of the take: playing, paused
 * while a full-screen app is in front, playing again. The pause can't be
 * seen in the take itself (the full-screen window hides the wallpaper), so
 * the line carries it. It follows the film's own clock, so it is right
 * after a pause, a replay or a seek.
 *
 * The take (public/media/home/performance-*.mp4, cut on 2026-12-12 from the
 * 2026-12-10 capture): TextEdit over a live ocean wallpaper, full screen
 * from 3.0 s to 5.9 s (cut from 7 s, inside the still full-screen frame),
 * then the window again over the moving wallpaper. The take can't show the
 * pause itself; the line states the app's default (Pause behind
 * full-screen apps, on by default since 4.1). Desktop is a 1.4x cut on the
 * window (it also leaves out a stray pointer), phones a square cut; only
 * the one shown loads.
 */

const LABEL =
  "A TextEdit window over the live ocean wallpaper; the window goes full screen and MacWall pauses behind it, then the window comes back and the wallpaper plays again"

/** When the take enters and leaves full screen, in seconds. */
const PAUSED_FROM = 3.1
const PLAYING_FROM = 5.95

type Phase = "idle" | "playing" | "paused" | "again"

const LINES: Record<Phase, string> = {
  idle: "Pauses behind full-screen apps, by default.",
  playing: "The wallpaper plays behind your window",
  paused: "A full-screen app is in front: the wallpaper pauses",
  again: "Back to the desktop: it plays again",
}

export function PerformanceFilm() {
  const rootRef = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<Phase>("idle")

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const videos = Array.from(root.querySelectorAll("video"))
    const update = (event: Event) => {
      const video = event.currentTarget as HTMLVideoElement
      // Only the film on screen speaks (the other is display: none).
      if (!video.offsetParent) return
      const t = video.currentTime
      setPhase(
        t <= 0 && video.paused
          ? "idle"
          : t < PAUSED_FROM
            ? "playing"
            : t < PLAYING_FROM
              ? "paused"
              : "again"
      )
    }
    const events = ["timeupdate", "seeked", "playing"] as const
    for (const video of videos) {
      for (const name of events) video.addEventListener(name, update)
    }
    return () => {
      for (const video of videos) {
        for (const name of events) video.removeEventListener(name, update)
      }
    }
  }, [])

  return (
    <div ref={rootRef} className="relative">
      <div className="hidden md:block">
        <Film
          shape="tile"
          ratio="1800 / 1012"
          label={LABEL}
          src="/media/home/performance-wide.mp4"
          poster="/media/home/performance-wide-poster.avif"
          endFrame="/media/home/performance-wide-end.avif"
          loop={false}
        />
      </div>
      <div className="md:hidden">
        <Film
          shape="tile"
          ratio="1 / 1"
          label={LABEL}
          src="/media/home/performance-phone.mp4"
          poster="/media/home/performance-phone-poster.avif"
          endFrame="/media/home/performance-phone-end.avif"
          loop={false}
        />
      </div>

      {/* Sits in the play button's row (56px tall), on its left. */}
      <p
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-0 flex h-14 max-w-[calc(100%-4.5rem)] items-center gap-2.5 font-system text-[14px] leading-[1.29] tracking-[-0.016em] text-ink-soft"
      >
        <span
          className={cn(
            "relative flex size-3 shrink-0 items-center justify-center",
            phase === "idle" && "hidden"
          )}
        >
          <span
            className={cn(
              "absolute size-2 rounded-full bg-brand transition-opacity duration-200 ease-apple motion-reduce:transition-none",
              phase === "playing" || phase === "again" ? "opacity-100" : "opacity-0"
            )}
          />
          <span
            className={cn(
              "absolute flex gap-[3px] transition-opacity duration-200 ease-apple motion-reduce:transition-none",
              phase === "paused" ? "opacity-100" : "opacity-0"
            )}
          >
            <span className="h-2.5 w-[3px] rounded-full bg-ink-soft" />
            <span className="h-2.5 w-[3px] rounded-full bg-ink-soft" />
          </span>
        </span>
        <span className="text-pretty">{LINES[phase]}</span>
      </p>
    </div>
  )
}
