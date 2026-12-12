"use client"

import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useEffect, useState } from "react"

import { cn } from "@/lib/utils"

/**
 * A color's hex code as a round button that copies it. Shows "Copied" for a
 * moment, announced to screen readers. Without clipboard access it still
 * shows the code, so nothing is lost.
 */
export function CopyHex({
  hex,
  name,
  className,
}: {
  hex: string
  name: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1600)
    return () => window.clearTimeout(timer)
  }, [copied])

  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard
          ?.writeText(hex)
          .then(() => setCopied(true))
          .catch(() => {})
      }}
      aria-label={`Copy ${name} hex ${hex}`}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 self-start rounded-full bg-paper-alt px-3 text-[14px] leading-none tracking-[-0.016em] text-ink-strong tabular-nums transition-colors duration-200 ease-apple hover:bg-paper-sunk focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none",
        className
      )}
    >
      <HugeiconsIcon
        icon={copied ? Tick02Icon : Copy01Icon}
        strokeWidth={1.75}
        aria-hidden
        className={cn("size-3.5", copied ? "text-tone-green" : "text-ink-soft")}
      />
      <span aria-live="polite">{copied ? "Copied" : hex}</span>
    </button>
  )
}
