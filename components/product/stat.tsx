import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

/**
 * A big-number fact: optional small lead-in ("Up to"), the figure, and a
 * caption. Only real, sourced numbers go here.
 */
export function Stat({
  lead,
  value,
  caption,
  className,
}: {
  lead?: ReactNode
  value: ReactNode
  caption: ReactNode
  className?: string
}) {
  return (
    <div className={cn("font-system", className)}>
      {lead ? (
        <p className="text-[14px] leading-[1.3] font-semibold tracking-[-0.016em] text-ink-soft on-dark:text-night-soft">
          {lead}
        </p>
      ) : null}
      <p className="text-[32px] leading-[1.125] font-semibold tracking-[0.004em] tabular-nums md:text-[40px] md:leading-[1.2] md:tracking-[0em]">
        {value}
      </p>
      <p className="mt-1 text-[14px] leading-[1.29] font-normal tracking-[-0.016em] text-pretty text-ink-soft on-dark:text-night-soft">
        {caption}
      </p>
    </div>
  )
}
