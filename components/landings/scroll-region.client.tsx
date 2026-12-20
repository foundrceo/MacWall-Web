"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"

/**
 * A box that scrolls sideways inside itself, focusable so a keyboard can
 * scroll it. While there is more to the right its edge fades out, so a cut
 * word reads as "keep going" and not as a mistake.
 *
 * Props: label (accessible name), fade (the surface's `from-*` class),
 * className (the box).
 */
export function ScrollRegion({
  label,
  fade,
  className,
  children,
}: {
  label: string
  fade: string
  className?: string
  children: ReactNode
}) {
  const box = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState(false)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () =>
      setMore(el.scrollWidth - el.clientWidth - el.scrollLeft > 8)
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    el.addEventListener("scroll", measure, { passive: true })
    return () => {
      observer.disconnect()
      el.removeEventListener("scroll", measure)
    }
  }, [])

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <div
        ref={box}
        role="region"
        aria-label={label}
        tabIndex={0}
        className="overflow-x-auto overscroll-x-contain rounded-[inherit] squircle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action"
      >
        {children}
      </div>
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 right-0 z-[2] w-16 bg-linear-to-l to-transparent transition-opacity duration-300 ease-apple motion-reduce:transition-none",
          fade,
          more ? "opacity-100" : "opacity-0"
        )}
      />
    </div>
  )
}
