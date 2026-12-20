"use client"

import { useId, useState, type KeyboardEvent } from "react"

import { Container } from "@/components/product/layout"
import { MacBookPro } from "@/components/product/macbook-pro"
import { MediaSlot } from "@/components/product/media-slot"
import { cn } from "@/lib/utils"

import type { CloserLookItem } from "./closer-look-data"

/** Keep the controls fixed while the frame fits the selected recording. */
export function CloserLook({ items }: { items: readonly CloserLookItem[] }) {
  const base = useId()
  const [selected, setSelected] = useState(0)
  const active = items[selected]
  const { media } = active
  const wide = active.id === "lock-screen"

  function select(index: number, button: HTMLButtonElement) {
    setSelected(index)
    const rail = button.parentElement
    if (rail && rail.scrollWidth > rail.clientWidth) {
      rail.scrollTo({
        left: button.offsetLeft - (rail.clientWidth - button.offsetWidth) / 2,
      })
    }
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    let next: number
    switch (event.key) {
      case "Home":
        next = 0
        break
      case "End":
        next = items.length - 1
        break
      case "ArrowRight":
        next = (selected + 1) % items.length
        break
      case "ArrowLeft":
        next = (selected + items.length - 1) % items.length
        break
      default:
        return
    }
    event.preventDefault()
    const button = event.currentTarget.querySelectorAll("button")[next]
    button.focus({ preventScroll: true })
    select(next, button)
  }

  return (
    <div className="mt-7 flex flex-col items-center md:mt-11">
      <div
        role="tablist"
        aria-label="MacWall features"
        onKeyDown={navigate}
        className="relative mt-5 flex max-w-[92%] overflow-x-auto overscroll-x-contain scroll-smooth rounded-full bg-night-alt p-1 scrollbar-none motion-reduce:scroll-auto md:mt-8 md:p-[5px]"
      >
        {items.map(({ id, label }, index) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`${base}-${id}`}
            aria-selected={selected === index}
            aria-controls={`${base}-screen`}
            tabIndex={selected === index ? 0 : -1}
            onClick={(event) => select(index, event.currentTarget)}
            className={cn(
              "h-10 shrink-0 cursor-pointer rounded-full px-3 text-[14px] font-semibold tracking-[-0.016em] whitespace-nowrap transition-colors duration-200 ease-apple focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link-night motion-reduce:transition-none md:h-11 md:px-4 lg:px-5 lg:text-[17px] lg:tracking-[-0.022em]",
              selected === index
                ? "bg-wash-deep text-ink-strong"
                : "text-night-soft hover:text-white"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <Container
        width="page"
        role="tabpanel"
        id={`${base}-screen`}
        aria-labelledby={`${base}-${active.id}`}
        aria-describedby={`${base}-caption`}
        className="order-first flex aspect-[3664/2527] items-center justify-center max-md:w-[96%] md:aspect-[3664/1960]"
      >
        <MacBookPro
          screen={wide ? "wide" : "4:3"}
          className="md:h-full md:w-auto"
        >
          <MediaSlot
            key={active.id}
            {...media}
            label={active.label}
            ratio={wide ? "16 / 9" : "4 / 3"}
            tone="dark"
            shape="none"
            loop={wide}
            mediaClassName="object-contain"
            className="size-full bg-night transition-opacity duration-300 ease-apple motion-reduce:transition-none starting:opacity-0"
          />
        </MacBookPro>
      </Container>

      {/* Overlap captions in one grid cell so the controls below never jump. */}
      <Container width="copy" id={`${base}-caption`} className="mt-5 grid text-center">
        {items.map(({ id, label, body }, index) => (
          <p
            key={id}
            aria-hidden={index !== selected}
            className={cn(
              "col-start-1 row-start-1 text-[14px] leading-[1.29] tracking-[-0.016em] text-balance text-night-soft md:text-[17px] md:leading-[1.24] md:tracking-[-0.022em]",
              index !== selected && "invisible"
            )}
          >
            <strong className="font-semibold text-night-ink">{label}.</strong>{" "}
            {body}
          </p>
        ))}
      </Container>
    </div>
  )
}
