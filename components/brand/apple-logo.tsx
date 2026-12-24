import { cn } from "@/lib/utils"
import { APPLE_LOGO_PATH } from "./apple-logo-path"

/**
 * Apple's logo as a text glyph for "Made for Mac." and the hover state of
 * the hero's Mac download button. Keep the mark decorative in both uses.
 *
 * Sized in em so it follows the headline at every breakpoint, sitting on
 * the baseline like a capital; `currentColor`, so it takes the line's ink.
 * Leave a word space before it and `mr-[0.14em]` after it: the bite on its
 * right makes a full space look too wide.
 * Decorative (`aria-hidden`): the heading still reads "Made for Mac."
 */
export function AppleLogo({ className }: { className?: string }) {
  return (
    <svg
      // Cropped to the glyph (measured with getBBox), so the gaps around it
      // are the line's own spacing, not empty art board.
      viewBox="2.225 0 19.55 24"
      aria-hidden
      focusable={false}
      fill="currentColor"
      // Leaf tip just above the capitals (cap height is 0.70em), base on
      // the baseline, as Apple sets the glyph next to "Mac".
      className={cn("inline-block h-[0.75em] w-auto align-baseline", className)}
    >
      <path d={APPLE_LOGO_PATH} />
    </svg>
  )
}
