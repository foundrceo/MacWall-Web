"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"

/**
 * An underlined word that opens a short note: on hover with a mouse, on a tap
 * or click, and on keyboard focus. Escape or a press elsewhere closes it, and
 * the pointer can move onto the note (WCAG 1.4.13). The note spans the nearest
 * positioned ancestor, below it: never off a phone's edge, never over Buy.
 */
export function WordNote({
  word,
  children,
}: {
  word: ReactNode
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLSpanElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    const onPress = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onPress)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onPress)
    }
  }, [open])

  return (
    <span
      ref={root}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setOpen(true)
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setOpen(false)
      }}
      onBlur={() => setOpen(false)}
    >
      <button
        type="button"
        aria-describedby={id}
        aria-expanded={open}
        onClick={() => setOpen(true)}
        onFocus={(event) => {
          if (event.target.matches(":focus-visible")) setOpen(true)
        }}
        className="cursor-help underline decoration-dotted underline-offset-[3px] hover:text-ink-strong focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
      >
        {word}
      </button>
      {/* Always in the HTML, so search and screen readers have it. The
          padding over the note keeps the pointer inside on its way down. */}
      <span
        id={id}
        role="tooltip"
        className={
          open
            ? "absolute inset-x-0 top-full z-20 block pt-2 transition-opacity duration-150 starting:opacity-0"
            : "hidden"
        }
      >
        <span className="block rounded-[16px] bg-ink-strong px-4 py-3 text-left text-[13px] leading-[1.45] tracking-[-0.01em] text-pretty text-white shadow-[0_8px_28px_-8px_rgb(0_0_0/0.4)]">
          {children}
        </span>
      </span>
    </span>
  )
}
