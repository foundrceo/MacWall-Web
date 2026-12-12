"use client"

import {
  createContext,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"

import { PlayMark } from "@/components/product/step-player.client"
import { prefersLightweightMedia } from "@/lib/deferred-media"
import { cn } from "@/lib/utils"

/**
 * One play/pause button for a row of films (a card gallery, the three
 * catalog Macs), so the pictures carry no button of their own. Films inside
 * the group follow the visitor's choice; until they press, each film plays
 * while it is on screen (and never on its own under reduced motion or
 * Save-Data), exactly as a lone `Film` does.
 *
 *   <FilmGroup>
 *     …films…
 *     <FilmGroupButton label="the music films" />
 *   </FilmGroup>
 */

type Intent = "play" | "pause" | null

export const FilmGroupContext = createContext<{
  intent: Intent
  setIntent: (intent: Intent) => void
} | null>(null)

export function FilmGroup({ children }: { children: ReactNode }) {
  const [intent, setIntent] = useState<Intent>(null)
  const value = useMemo(() => ({ intent, setIntent }), [intent])
  return (
    <FilmGroupContext.Provider value={value}>
      {children}
    </FilmGroupContext.Provider>
  )
}

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)"

function subscribeReduce(onChange: () => void) {
  const query = window.matchMedia(REDUCE_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

const noSubscribe = () => () => {}

/**
 * The group's round button: the highlights' morphing mark, 36px like the
 * gallery arrows beside it (`size="sm"`) or 56px under a big row
 * (`size="md"`). It shows what the films are doing from the visitor's
 * choice and their motion and data settings. Render it inside the
 * FilmGroup it controls.
 */
export function FilmGroupButton({
  label,
  tone = "light",
  size = "sm",
  className,
}: {
  /** What the films are, for the accessible name: "Pause the music films". */
  label: string
  tone?: "light" | "dark"
  size?: "sm" | "md"
  className?: string
}) {
  const group = useContext(FilmGroupContext)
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
  if (!group) return null
  const playing =
    group.intent === "play" ||
    (group.intent === null && !reduced && !lightweight)
  const dark = tone === "dark"

  return (
    <button
      type="button"
      onClick={() => group.setIntent(playing ? "pause" : "play")}
      aria-label={`${playing ? "Pause" : "Play"} ${label}`}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full transition-[background-color,scale] duration-200 ease-apple focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.96] motion-reduce:transition-none",
        size === "sm" ? "size-9" : "size-14",
        dark
          ? "bg-night-line text-night-soft hover:bg-white/25 hover:text-night-ink focus-visible:outline-link-night"
          : "bg-paper-sunk text-ink-soft hover:bg-line hover:text-ink-strong focus-visible:outline-action",
        className
      )}
    >
      <PlayMark playing={playing} size={size === "sm" ? 14 : 20} still={reduced} />
    </button>
  )
}
