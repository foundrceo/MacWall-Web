"use client"

import {
  useEffect,
  useId,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react"

import { CloseIcon, PlusIcon } from "@/components/product/icons"

/**
 * The round "+" on an incentive card and the dialog it opens. A native
 * <dialog> opened with showModal(): the rest of the page goes inert (focus
 * stays inside), Esc closes it, the page behind doesn't scroll, and focus
 * returns to the "+" afterwards. The details are server-rendered children, so
 * they are in the HTML from the start. The button's ::after covers the card,
 * so the whole card is the target.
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
  const trigger = useRef<HTMLButtonElement>(null)
  const titleId = useId()

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    // Esc, the × and a backdrop click all end here: unlock the page and put
    // focus back on the "+".
    const onClose = () => {
      document.documentElement.style.removeProperty("overflow")
      trigger.current?.focus()
    }
    el.addEventListener("close", onClose)
    return () => {
      el.removeEventListener("close", onClose)
      document.documentElement.style.removeProperty("overflow")
    }
  }, [])

  // The page behind stays still while the dialog is open, as on Apple's.
  const open = () => {
    document.documentElement.style.overflow = "hidden"
    dialog.current?.showModal()
  }
  const close = () => dialog.current?.close()

  // A click on the blurred area around the panel (the dialog box itself)
  // closes it; clicks inside the panel land on its children instead.
  const onBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) close()
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        aria-label={triggerLabel}
        onClick={open}
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ink-strong/90 text-white transition-colors duration-200 ease-apple after:absolute after:inset-0 after:rounded-tile hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none"
      >
        <PlusIcon className="size-4" />
      </button>

      <dialog
        ref={dialog}
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={onBackdropClick}
        className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-transparent p-0 backdrop:bg-black/45 backdrop:backdrop-blur-xl motion-safe:backdrop:transition-opacity motion-safe:backdrop:duration-300 starting:open:backdrop:opacity-0"
      >
        <div className="relative mx-auto my-10 w-[calc(100%-2rem)] max-w-[51rem] rounded-tile bg-paper px-6 pt-16 pb-12 font-system text-ink-strong transition-[opacity,translate] duration-500 ease-apple squircle motion-reduce:transition-none sm:px-12 md:my-16 md:px-[4.75rem] md:pt-[4.75rem] md:pb-[4.75rem] starting:translate-y-6 starting:opacity-0">
          <button
            type="button"
            onClick={close}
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
      </dialog>
    </>
  )
}
