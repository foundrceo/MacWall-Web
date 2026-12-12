import { cn } from "@/lib/utils"

/**
 * Apple's logo as a text glyph, for "Made for  Mac." in the home hero
 * (owner, 2026-12-13, after a reference that does the same). It is Apple's
 * trademark: Apple's guidelines do not let third parties use it, so keep it
 * to that one line and take it out if Apple or a store reviewer asks.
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
      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
  )
}
