import { cn } from "@/lib/utils"

/**
 * Apple's footnote marker: a small raised number after a claim that links to
 * the matching note in the footer (`SiteFooter` gives note n the id
 * "footnote-n"). Raised with `relative` rather than `vertical-align`, so it
 * never pushes the line apart. Sits above card overlays (`z-10`) so it stays
 * clickable inside a card whose whole face is a button.
 */
export function FootnoteRef({
  n,
  className,
}: {
  /** The note's number in the footer list, from 1. */
  n: number
  className?: string
}) {
  return (
    <sup className={cn("relative -top-[0.5em] z-10 align-baseline text-[0.6em] leading-none font-normal", className)}>
      <a
        href={`#footnote-${n}`}
        aria-label={`Footnote ${n}`}
        className="rounded-sm px-px hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
      >
        {n}
      </a>
    </sup>
  )
}
