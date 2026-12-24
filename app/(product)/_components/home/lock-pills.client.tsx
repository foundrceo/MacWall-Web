"use client"

import { useEffect, useId, useRef, type CSSProperties, type RefObject } from "react"

import { ChevronDownIcon, PlusIcon } from "@/components/product/icons"
import { cn } from "@/lib/utils"

import type { CloserLookItem } from "./closer-look-data"

type PillsProps = {
  items: readonly CloserLookItem[]
  /** The open one, or -1. */
  open: number
  onOpen: (index: number) => void
  /** Pointed at or focused: a moment to fetch its picture. */
  onPrime: (index: number) => void
  /** False until the Mac has moved over and the pills are in place. */
  arrived: boolean
  onReach: () => void
  listRef: RefObject<HTMLOListElement | null>
}

/** The soft landing of Apple's pills: a spring that passes its size by 4%. */
const SPRING =
  "linear(0, 0.055, 0.184, 0.344, 0.506, 0.652, 0.775, 0.87, 0.941, 0.988, 1.018, 1.034, 1.04, 1.039, 1.035, 1.029, 1.022, 1.016, 1.011, 1.007, 1.003, 1.001, 1, 0.999, 1)"

/**
 * Apple's product viewer: a column of pills, each opening into its own text
 * while the Mac beside it changes. Taller-than-wide windows get a row.
 */
export function Pills({ items, open, onOpen, onPrime, arrived, onReach, listRef }: PillsProps) {
  // Keep the open pill in sight where they are a row, or a column that scrolls.
  useEffect(() => {
    const list = listRef.current
    const item = list?.children[open] as HTMLElement | undefined
    if (!list || !item) return
    const centre = () =>
      list.scrollTo({
        left: item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2,
        top: item.offsetTop - (list.clientHeight - item.offsetHeight) / 2,
        behavior: "smooth",
      })
    centre()
    const settled = window.setTimeout(centre, 520)
    return () => window.clearTimeout(settled)
  }, [open, listRef])

  const step = (by: number) => onOpen(Math.min(items.length - 1, Math.max(0, open + by)))

  return (
    <div
      className={cn(
        "absolute inset-x-0 bottom-22 mx-auto font-system [--card:min(84vw,423px)] [--gap:8px] [--inset:20px] [--pill:48px] [--text:15px] landscape:top-16 landscape:right-auto landscape:bottom-18 landscape:flex landscape:w-[87.5%] landscape:max-w-wide landscape:items-center landscape:[--card:clamp(230px,30vw,423px)] [@media(min-width:768px)_and_(min-height:700px)]:[--inset:28px] [@media(min-width:768px)_and_(min-height:700px)]:[--pill:56px] [@media(min-width:768px)_and_(min-height:700px)]:[--text:17px] [@media(min-width:768px)_and_(min-height:740px)]:[--gap:12px]",
        "pointer-events-none landscape:left-1/2 landscape:-translate-x-1/2"
      )}
    >
      <div
        className={cn(
          "absolute -left-16.5 hidden flex-col gap-5 transition-opacity duration-300 ease-apple xl:landscape:flex",
          open < 0 ? "opacity-0" : "pointer-events-auto opacity-100"
        )}
        inert={open < 0}
      >
        {[-1, 1].map((by) => (
          <button
            key={by}
            type="button"
            onClick={() => step(by)}
            disabled={by < 0 ? open <= 0 : open === items.length - 1}
            aria-label={by < 0 ? "Previous feature" : "Next feature"}
            className="grid size-11 cursor-pointer place-items-center rounded-full bg-night-tile text-night-ink transition-opacity duration-200 ease-apple focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link-night disabled:cursor-default disabled:opacity-35"
          >
            <ChevronDownIcon className={cn("size-4", by < 0 && "rotate-180")} />
          </button>
        ))}
      </div>

      <ol
        ref={listRef}
        aria-label="MacWall features"
        onKeyDown={(event) => {
          if (event.key === "Escape" && open >= 0) onOpen(-1)
        }}
        className={cn(
          "relative flex items-end gap-(--gap) overflow-x-auto overscroll-x-contain px-[8vw] py-2 scrollbar-none landscape:-mx-10 landscape:max-h-full landscape:flex-col landscape:items-start landscape:overflow-x-hidden landscape:overflow-y-auto landscape:overscroll-y-auto landscape:px-10",
          arrived && "pointer-events-auto"
        )}
      >
        {items.map((item, index) => (
          <Pill
            key={item.id}
            item={item}
            open={open === index}
            onToggle={() => onOpen(open === index ? -1 : index)}
            onPrime={() => onPrime(index)}
            onFocus={() => {
              if (!arrived) onReach()
            }}
          />
        ))}
      </ol>
    </div>
  )
}

function Pill({
  item,
  open,
  onToggle,
  onPrime,
  onFocus,
}: {
  item: CloserLookItem
  open: boolean
  onToggle: () => void
  onPrime: () => void
  onFocus: () => void
}) {
  const id = useId()
  const boxRef = useRef<HTMLLIElement>(null)
  const nameRef = useRef<HTMLSpanElement>(null)
  const textRef = useRef<HTMLDivElement>(null)

  // A width or height of `auto` can't move, so give both states real sizes.
  useEffect(() => {
    const box = boxRef.current
    const name = nameRef.current
    const text = textRef.current
    if (!box || !name || !text) return
    const measure = () => {
      box.style.setProperty("--closed", `${Math.ceil(name.offsetWidth)}px`)
      box.style.setProperty("--open", `${text.offsetHeight}px`)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(name)
    observer.observe(text)
    return () => observer.disconnect()
  }, [])

  return (
    <li
      ref={boxRef}
      style={{ "--closed": "max-content", "--open": "auto", "--spring": SPRING } as CSSProperties}
      className={cn(
        // The scroll brings it in.
        "relative shrink-0 overflow-hidden rounded-[calc(var(--pill)/2)] bg-night-tile opacity-0 transition-[width,height] duration-700 ease-(--spring) has-[[data-keyed]:focus]:outline-2 has-[[data-keyed]:focus]:outline-offset-2 has-[[data-keyed]:focus]:outline-link-night",
        open ? "h-(--open) w-(--card)" : "h-(--pill) w-(--closed)"
      )}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        onPointerEnter={onPrime}
        onFocus={(event) => {
          // Decided once, on focus: a shortcut pressed later must not draw the ring.
          event.currentTarget.toggleAttribute("data-keyed", event.currentTarget.matches(":focus-visible"))
          onPrime()
          onFocus()
        }}
        className="group relative z-10 block h-(--pill) w-full cursor-pointer text-left text-night-ink outline-none"
      >
        <span
          ref={nameRef}
          className="flex h-full w-max items-center gap-3.5 pr-[calc(var(--inset)+4px)] pl-[calc(var(--pill)/2-14px)] text-(length:--text) font-semibold tracking-[-0.022em] whitespace-nowrap"
        >
          {/* The ring slides to the far corner and its plus turns into a cross. */}
          <span
            aria-hidden
            className={cn(
              "grid size-6 shrink-0 place-items-center rounded-full border-[1.5px] border-current transition-[translate,rotate] duration-700 ease-(--spring)",
              open &&
                "translate-x-[calc(var(--card)-var(--pill)+4px)] rotate-135"
            )}
          >
            <PlusIcon className="size-4" />
          </span>
          <span className={cn("transition-opacity duration-200 ease-apple", open ? "opacity-0" : "delay-200")}>
            {item.label}
          </span>
        </span>
      </button>

      <div
        id={id}
        ref={textRef}
        inert={!open}
        className={cn(
          "absolute top-0 left-0 w-(--card) py-(--inset) pr-14 pl-(--inset) transition-opacity ease-apple",
          open ? "opacity-100 delay-150 duration-300" : "opacity-0 duration-150"
        )}
      >
        <p className="text-(length:--text) leading-[1.47] tracking-[-0.022em] text-pretty text-night-ink">
          <strong className="font-semibold">{item.label}.</strong> {item.body}
        </p>
      </div>
    </li>
  )
}
