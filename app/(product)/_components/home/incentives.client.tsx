"use client"

import { animate } from "motion/mini"
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react"

import { CloseIcon } from "@/components/product/icons"

/**
 * Apple's tile "+": a solid, round-ended plus drawn on the button's own
 * 36-unit grid, so it fills the 36px circle the way Apple's does.
 */
function TilePlus() {
  return (
    <svg
      viewBox="0 0 36 36"
      className="size-9 fill-current"
      aria-hidden
      focusable={false}
    >
      <path d="m24 16.5h-4.5v-4.5c0-.8286-.6719-1.5-1.5-1.5s-1.5.6714-1.5 1.5v4.5h-4.5c-.8281 0-1.5.6714-1.5 1.5s.6719 1.5 1.5 1.5h4.5v4.5c0 .8286.6719 1.5 1.5 1.5s1.5-.6714 1.5-1.5v-4.5h4.5c.8281 0 1.5-.6714 1.5-1.5s-.6719-1.5-1.5-1.5z" />
    </svg>
  )
}

/** Apple's easing: a quick start that settles softly. */
const EASE_OUT = [0.32, 0.72, 0, 1] as const
const EASE_IN = [0.4, 0, 1, 1] as const

/**
 * The round "+" on an incentive card and the dialog it opens. A native
 * <dialog> opened with showModal(): the rest of the page goes inert (focus
 * stays inside), the page behind doesn't scroll, and focus returns to the
 * "+" afterwards. The details are server-rendered children, so they are in
 * the HTML from the start. The button's ::after covers the card, so the
 * whole card is the target.
 *
 * Motion: the panel rises 24px and grows from 96% while it fades in (0.5s,
 * Apple's ease-out) as the blurred backdrop fades up; closing reverses it
 * faster (0.22s, ease-in) and only then closes the dialog. Esc, the × and a
 * click outside the panel all take the same animated way out. Reduced
 * motion gets a plain short fade.
 */
export function IncentiveDetails({
  eyebrow,
  title,
  triggerLabel,
  children,
}: {
  eyebrow: string
  title: string
  triggerLabel: string
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const closing = useRef(false)
  const titleId = useId()

  const reducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches

  const finish = useCallback(() => {
    document.documentElement.style.removeProperty("overflow")
    trigger.current?.focus()
  }, [])

  const close = useCallback(async () => {
    const el = dialog.current
    const box = panel.current
    if (!el?.open || closing.current) return
    closing.current = true
    el.dataset.state = "closing"
    if (box) {
      await animate(
        box,
        reducedMotion()
          ? { opacity: 0 }
          : { opacity: 0, transform: "translateY(12px) scale(0.98)" },
        { duration: reducedMotion() ? 0.15 : 0.22, ease: EASE_IN }
      ).finished
    }
    el.close()
    delete el.dataset.state
    closing.current = false
    finish()
  }, [finish])

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    // Esc: run the animated close instead of the browser's instant one.
    const onCancel = (event: Event) => {
      event.preventDefault()
      void close()
    }
    el.addEventListener("cancel", onCancel)
    return () => {
      el.removeEventListener("cancel", onCancel)
      document.documentElement.style.removeProperty("overflow")
    }
  }, [close])

  // The page behind stays still while the dialog is open, as on Apple's.
  const open = () => {
    const el = dialog.current
    const box = panel.current
    if (!el || !box) return
    document.documentElement.style.overflow = "hidden"
    el.showModal()
    el.scrollTop = 0
    el.dataset.state = "open"
    if (reducedMotion()) {
      animate(box, { opacity: [0, 1] }, { duration: 0.15 })
    } else {
      animate(
        box,
        {
          opacity: [0, 1],
          transform: ["translateY(24px) scale(0.96)", "translateY(0px) scale(1)"],
        },
        { duration: 0.5, ease: EASE_OUT }
      )
    }
  }

  // A click anywhere outside the panel (the blurred area) closes it.
  const onBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (!panel.current?.contains(event.target as Node)) void close()
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        aria-label={triggerLabel}
        onClick={open}
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-paper-sunk text-ink-soft transition-colors duration-200 ease-apple after:absolute after:inset-0 after:rounded-tile after:squircle hover:bg-line hover:text-ink-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none"
      >
        <TilePlus />
      </button>

      <dialog
        ref={dialog}
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={onBackdropClick}
        className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-transparent p-0 backdrop:bg-black/45 backdrop:opacity-0 backdrop:backdrop-blur-xl backdrop:transition-opacity backdrop:duration-300 backdrop:ease-apple data-[state=closing]:backdrop:opacity-0 data-[state=closing]:backdrop:duration-200 data-[state=open]:backdrop:opacity-100 motion-reduce:backdrop:transition-none"
      >
        {/* Centres the panel on the screen; a panel taller than the screen
            starts at the top and the dialog scrolls. */}
        <div className="grid min-h-full place-items-center px-4 py-10 md:px-8 md:py-16">
          <div
            ref={panel}
            className="relative w-full max-w-[51rem] rounded-tile bg-paper px-6 pt-16 pb-12 font-system text-ink-strong opacity-0 squircle will-change-transform sm:px-12 md:px-[4.75rem] md:pt-[4.75rem] md:pb-[4.75rem]"
          >
            <button
              type="button"
              onClick={() => void close()}
              aria-label="Close"
              className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-full bg-paper-sunk text-ink-soft transition-colors duration-200 ease-apple hover:bg-line hover:text-ink-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none md:top-5 md:right-5"
            >
              <CloseIcon className="size-4" />
            </button>
            <p className="text-[17px] leading-[1.24] font-semibold tracking-[-0.022em] text-ink-soft">
              {eyebrow}
            </p>
            <h2
              id={titleId}
              className="mt-2 text-[32px] leading-[1.125] font-semibold text-balance md:text-headline-sm"
            >
              {title}
            </h2>
            <div className="mt-8 space-y-5 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft">
              {children}
            </div>
          </div>
        </div>
      </dialog>
    </>
  )
}
