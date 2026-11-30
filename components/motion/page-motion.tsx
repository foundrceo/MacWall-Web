"use client"

import { useEffect } from "react"

/** Lenis is for wheel and trackpad; touch screens keep native scrolling. */
const SMOOTH_SCROLL_POINTER = "(pointer: fine)"

/**
 * Smooth scrolling for mouse and trackpad. Sections stay visible; nothing
 * fades in as the page scrolls.
 *
 * Lenis and its stylesheet load only for a fine pointer, so phones and
 * tablets never download them. Off entirely for reduced motion.
 *
 * `rootSelector` and `layout` stay so existing pages can keep passing them.
 */
export function PageMotion({
  rootSelector: _rootSelector,
  layout: _layout,
}: Readonly<{
  rootSelector?: string
  /** "reading": blocks of text pages. "landing": homepage sections. */
  layout?: "reading" | "landing"
}> = {}) {
  void _rootSelector
  void _layout

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (!window.matchMedia(SMOOTH_SCROLL_POINTER).matches) return

    let stop: (() => void) | undefined
    let cancelled = false

    void import("@/components/motion/smooth-scroll")
      .then((smooth) => {
        if (cancelled) return
        stop = smooth.startSmoothScroll()
      })
      .catch(() => null)

    return () => {
      cancelled = true
      stop?.()
    }
  }, [])

  return null
}
