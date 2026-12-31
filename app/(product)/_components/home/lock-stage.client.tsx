"use client"

import type { gsap as Gsap } from "gsap"
import dynamic from "next/dynamic"
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"

import { PauseIcon, PlayIcon } from "@/components/product/icons"
import { prefersDataSaver } from "@/lib/deferred-media"
import { cn } from "@/lib/utils"

import { CLOSER_LOOK_ITEMS as ITEMS } from "./closer-look-data"
import type { MacPose, MacStage } from "./lock-mac-scene"
import { Pills } from "./lock-pills.client"

/** The same recordings behind tabs: reduced motion, Save-Data and no WebGL. */
const CloserLook = dynamic(() =>
  import("./closer-look.client").then((module) => module.CloserLook)
)

/** Scroll length in windows: the lid opens and the Mac moves over, then it waits. */
const INTRO = 1.15
const LENGTH = INTRO + 0.6
/** From here the pills can be used; scrolling back above it closes the open one. */
const ARRIVED = INTRO - 0.05

const REDUCE = "(prefers-reduced-motion: reduce)"
const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(REDUCE)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}
const wantsStill = () =>
  window.matchMedia(REDUCE).matches ||
  prefersDataSaver() ||
  !("WebGL2RenderingContext" in window)

/** How the Mac stands for each feature. Its place and size never change. */
const LOOKS: Record<string, { turn: number; tilt: number }> = {
  "lock-screen": { turn: -24, tilt: 13 },
  "set-wallpaper": { turn: -17, tilt: 11 },
  explore: { turn: -29, tilt: 14 },
  search: { turn: -14, tilt: 15 },
  library: { turn: -22, tilt: 10 },
  "menu-bar": { turn: -11, tilt: 10 },
  "fit-speed": { turn: -26, tilt: 12 },
}

/** The Mac beside the pills, or above them in a tall window. */
const home = (narrow: boolean) => ({
  lid: 108,
  turn: narrow ? -13 : -24,
  tilt: 13,
  roll: 0,
  x: narrow ? 0 : 0.172,
  y: narrow ? 0.075 : 0,
  zoom: narrow ? 1 : 0.95,
})
const PARTS = ["lid", "turn", "tilt", "roll", "x", "y", "zoom"] as const

function lookAt(index: number, narrow: boolean) {
  const base = home(narrow)
  if (index < 0) return base
  const { turn, tilt } = LOOKS[ITEMS[index].id]
  return { ...base, tilt, turn: narrow ? turn * 0.6 : turn }
}

/** The scroll as one paused GSAP timeline; one unit is one window. */
function choreography(
  gsap: typeof Gsap,
  pose: MacPose,
  header: HTMLElement,
  pills: Element[],
  narrow: boolean
) {
  Object.assign(pose, {
    lid: 0.3, turn: 28, tilt: 34, roll: 0, x: 0, y: narrow ? -0.02 : -0.1,
    zoom: narrow ? 0.9 : 0.8, power: 0,
  })
  return gsap
    .timeline({ paused: true, defaults: { ease: "power2.inOut" } })
    .to(pose, { lid: 108, duration: 0.8, ease: "power1.inOut" }, 0.08)
    .to(pose, { power: 1, duration: 0.35, ease: "power1.out" }, 0.38)
    .to(pose, { ...home(narrow), duration: 0.9 }, 0.2)
    .to(header, { autoAlpha: 0, y: -48, duration: 0.35, ease: "power1.in" }, 0.3)
    .fromTo(
      pills,
      { opacity: 0, x: narrow ? 60 : -36, y: 0 },
      { opacity: 1, x: 0, duration: 0.22, stagger: 0.03, ease: "power2.out" },
      0.7
    )
    .to({}, { duration: 0.01 }, LENGTH - 0.01)
}

export function LockStage({ header }: { header: ReactNode }) {
  const still = useSyncExternalStore(subscribe, wantsStill, () => false)
  const [failed, setFailed] = useState(false)

  if (still || failed)
    return (
      <>
        <div className="mx-auto w-[87.5%] max-w-page">{header}</div>
        <CloserLook items={ITEMS} />
      </>
    )
  return <MovingStage header={header} onFail={() => setFailed(true)} />
}

function MovingStage({ header, onFail }: { header: ReactNode; onFail: () => void }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const failRef = useRef(onFail)
  const wakeRef = useRef<() => void>(() => {})
  const pausedRef = useRef(false)
  const lookRef = useRef<(index: number) => void>(() => {})
  const primeRef = useRef<(index: number) => void>(() => {})
  const [open, setOpen] = useState(-1)
  const [arrived, setArrived] = useState(false)
  const [shown, setShown] = useState(false)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const track = trackRef.current
    const canvas = canvasRef.current
    const head = headerRef.current
    const list = listRef.current
    if (!track || !canvas || !head || !list) return

    // The scroll moves one pose, the pills another; the Mac shows their sum.
    const pose = { from: 0, to: 0, mix: 1 } as MacPose
    const intro = {} as MacPose
    const look = { ...home(false), from: 0, to: 0, mix: 1 }
    /** Loaded with the 3D scene, once the section is near. */
    let gsap: typeof Gsap | undefined
    let change: gsap.core.Timeline | undefined
    let stage: MacStage | undefined
    let line: gsap.core.Timeline | undefined
    let narrow = false
    let near = false
    let gone = false
    let started = false
    let here = false
    let chosen = -1
    /** The screen to show once the Mac has its back to you. */
    let next = 0
    const scrolled = { at: 0 }

    const position = () => {
      const travel = Math.max(1, track.offsetHeight - window.innerHeight)
      const p = -track.getBoundingClientRect().top / travel
      return Math.min(1, Math.max(0, p)) * LENGTH
    }

    const build = () => {
      if (!gsap) return
      line?.kill()
      narrow = window.innerWidth < window.innerHeight
      gsap.set(list.children, { clearProps: "transform,opacity" })
      line = choreography(gsap, intro, head, [...list.children], narrow)
      line.time(scrolled.at)
      change?.kill()
      gsap.killTweensOf(look)
      next = Math.max(0, chosen)
      Object.assign(look, lookAt(chosen, narrow), { from: next, to: next, mix: 1 })
    }

    /*
     * Opening a pill turns the Mac once around, down the list one way and up it
     * the other. Its screen changes while its back is to you.
     */
    lookRef.current = (index) => {
      if (index === chosen) return
      const way = index > chosen ? 1 : -1
      chosen = index
      if (!stage || !gsap) return
      const stand = lookAt(index, narrow)
      const screen = Math.max(0, index)
      const moving = Boolean(change?.isActive())
      change?.kill()
      stage.load(screen)
      next = screen
      const spin = index >= 0 && screen !== look.to
      let turn = stand.turn + 360 * Math.round((look.turn - stand.turn) / 360)
      if (spin) {
        // The next time its back comes past, then on round to the front.
        const past = Math.floor((look.turn * way - 180) / 360) + 1
        turn = way * (180 + 360 * past) + 180 * way + stand.turn
      }
      const length = spin ? gsap.utils.clamp(1.1, 1.9, (Math.abs(turn - look.turn) / 360) * 1.5) : 0.9
      change = gsap
        .timeline({
          defaults: { ease: moving ? "power2.out" : "power2.inOut", duration: length },
          onComplete: () => {
            look.turn = stand.turn
          },
        })
        .to(look, { turn, tilt: stand.tilt, lid: stand.lid, x: stand.x, y: stand.y, roll: 0 }, 0)
      // Corner to corner a Mac is wider than it is from the front: step back a little.
      if (spin)
        change
          .to(look, { zoom: stand.zoom * 0.86, duration: length / 2, ease: "sine.inOut" }, 0)
          .to(look, { zoom: stand.zoom, duration: length / 2, ease: "sine.inOut" }, length / 2)
      else {
        change.to(look, { zoom: stand.zoom }, 0)
        if (screen !== look.to) swap(0.45)
      }
    }
    const swap = (duration: number) => {
      if (!gsap || next === look.to) return
      if (look.mix > 0.5) look.from = look.to
      look.to = next
      look.mix = 0
      stage?.cue(next)
      gsap.to(look, { mix: 1, duration, ease: "none", overwrite: "auto" })
    }
    primeRef.current = (index) => stage?.load(index)

    const tick = () => {
      if (!stage || !line || !gsap) return
      const target = position()
      // Ease towards the scroll, so a mouse wheel's steps turn the Mac smoothly.
      const ease = 1 - Math.pow(0.0008, gsap.ticker.deltaRatio(60) / 60)
      const gap = target - scrolled.at
      scrolled.at = Math.abs(gap) < 0.0004 ? target : scrolled.at + gap * Math.max(ease, 0.09)
      line.time(scrolled.at)

      if (next !== look.to && Math.cos((look.turn * Math.PI) / 180) < -0.15) swap(0.22)

      const inPlace = scrolled.at >= ARRIVED
      if (inPlace !== here) {
        here = inPlace
        setArrived(here)
        if (!here) setOpen(-1)
      }
      const blend = Math.min(1, Math.max(0, (scrolled.at - INTRO + 0.4) / 0.4))
      const stand = home(narrow)
      for (const part of PARTS) pose[part] = intro[part] + (look[part] - stand[part]) * blend
      pose.power = intro.power
      pose.from = look.from
      pose.to = look.to
      pose.mix = look.mix
      // A film waits for the Mac to stand still, so its start is never missed.
      const settled = !change?.isActive() || ITEMS[pose.to].id === "lock-screen"
      stage.play(pose.mix > 0.5 ? (settled ? pose.to : -1) : pose.from, !pausedRef.current)
      stage.render()
    }

    const run = () => {
      gsap?.ticker.remove(tick)
      if (near && !document.hidden && stage && gsap) gsap.ticker.add(tick)
      else stage?.play(-1, false)
    }
    wakeRef.current = run

    const start = async () => {
      if (started) return
      started = true
      try {
        const [{ createMacStage }, core] = await Promise.all([
          import("./lock-mac-scene"),
          import("gsap"),
        ])
        if (gone) return
        const built = await createMacStage(
          canvas,
          ITEMS.map(({ media, hold, id }) => ({
            hold,
            loop: id === "lock-screen",
            image: "src" in media ? media.src : media.poster,
            video: "video" in media ? media.video : undefined,
          })),
          pose,
          () => setShown(true),
          () => gone
        )
        if (!built) return
        stage = built
        gsap = core.gsap
        // After the scene, so a pill chosen while it was built counts.
        build()
        scrolled.at = position()
        line?.time(scrolled.at)
        stage.load(0)
        stage.load(1)
        // A pill opened while the scene was built has no picture yet.
        stage.load(next)
        stage.resize()
        run()
      } catch {
        if (!gone) failRef.current()
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        near = Boolean(entry?.isIntersecting)
        if (near) void start()
        run()
      },
      { rootMargin: "60% 0px" }
    )
    observer.observe(track)
    const resized = new ResizeObserver(() => {
      if (!stage) return
      if (window.innerWidth < window.innerHeight !== narrow) build()
      stage.resize()
    })
    resized.observe(canvas)
    document.addEventListener("visibilitychange", run)
    // Back or Forward to this page: a picture cut off by leaving won't come.
    const restored = (event: PageTransitionEvent) => {
      if (event.persisted) stage?.retry()
    }
    window.addEventListener("pageshow", restored)
    const lost = () => failRef.current()
    canvas.addEventListener("webglcontextlost", lost)

    return () => {
      gone = true
      observer.disconnect()
      resized.disconnect()
      document.removeEventListener("visibilitychange", run)
      window.removeEventListener("pageshow", restored)
      canvas.removeEventListener("webglcontextlost", lost)
      gsap?.ticker.remove(tick)
      line?.kill()
      change?.kill()
      gsap?.killTweensOf(look)
      stage?.dispose()
    }
  }, [])

  useEffect(() => lookRef.current(open), [open])

  /** Reached with the keyboard before the Mac has opened: go to where it has. */
  const reach = () => {
    const track = trackRef.current
    if (!track) return
    const travel = track.offsetHeight - window.innerHeight
    const top = window.scrollY + track.getBoundingClientRect().top
    window.scrollTo({ top: top + (travel * (INTRO + 0.1)) / LENGTH, behavior: "smooth" })
  }

  return (
    <div ref={trackRef} className="relative" style={{ height: `${(LENGTH + 1) * 100}vh` }}>
      <div className="sticky top-0 h-dvh overflow-hidden">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={ITEMS[Math.max(0, open)].media.alt}
          className={cn(
            "absolute inset-0 size-full transition-opacity duration-700 ease-apple",
            !shown && "opacity-0"
          )}
        />

        <div ref={headerRef} className="absolute inset-x-0 top-[13vh] mx-auto w-[87.5%] max-w-page md:top-[14vh]">
          {header}
        </div>

        <Pills
          items={ITEMS}
          open={open}
          onOpen={setOpen}
          onPrime={(index) => primeRef.current(index)}
          arrived={arrived}
          onReach={reach}
          listRef={listRef}
        />

        <button
          type="button"
          onClick={() => {
            pausedRef.current = !pausedRef.current
            setPaused(pausedRef.current)
          }}
          aria-label={paused ? "Play the films" : "Pause the films"}
          className={cn(
            "absolute top-20 right-[6.25%] grid size-9 cursor-pointer place-items-center rounded-full bg-night-line text-night-soft transition-opacity duration-300 ease-apple hover:text-night-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link-night landscape:top-auto landscape:bottom-8",
            !arrived && "pointer-events-none opacity-0 focus-visible:opacity-100"
          )}
        >
          {paused ? <PlayIcon className="size-4" /> : <PauseIcon className="size-4" />}
        </button>
      </div>
    </div>
  )
}
