import type { CSSProperties } from "react"

import { cn } from "@/lib/utils"

const SCALLOP =
  "M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816z"

const MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 22 22"><path d="${SCALLOP}"/></svg>`
)}")`

/**
 * The verified badge the owner sent (2026-12-20, Iconiq UI's VerifiedBadge):
 * a solid scallop, a thick white tick and a shine that crosses it every two
 * seconds. The shine is a CSS animation here, so it needs no client script,
 * and reduced motion hides it. Coloured by the text colour, our action blue by
 * default. Decorative: the words beside it say what is included. In a list,
 * pass `delay` (seconds) so the shine runs down the rows.
 */
export function VerifiedBadge({
  className,
  delay = 0,
}: {
  className?: string
  delay?: number
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-block size-5 shrink-0 text-action",
        className
      )}
    >
      <svg viewBox="0 0 22 22" className="absolute inset-0 size-full">
        <path d={SCALLOP} fill="currentColor" />
      </svg>
      <span
        className="absolute inset-0 overflow-hidden mask-size-[100%_100%] mask-no-repeat motion-reduce:hidden"
        style={{ maskImage: MASK, WebkitMaskImage: MASK } as CSSProperties}
      >
        <span
          className="absolute inset-0 -translate-x-full animate-badge-shine bg-[linear-gradient(105deg,transparent,rgb(255_255_255/0.55)_50%,transparent)]"
          style={{ animationDelay: `${delay}s` }}
        />
      </span>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="#fff"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="absolute inset-0 m-auto size-1/2"
      >
        <polyline points="5 12.5 10 17.5 19 7.5" />
      </svg>
    </span>
  )
}
