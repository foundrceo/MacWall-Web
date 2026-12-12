import { cn } from "@/lib/utils"

/**
 * Marks a feature that exists on the main branch but has not shipped in a
 * public build yet. Every unreleased feature on a product page carries one,
 * so nothing reads as available today.
 */
export function ComingSoon({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full bg-brand/20 px-2.5 font-system text-fine leading-none font-semibold whitespace-nowrap text-brand-ink on-dark:bg-brand/15 on-dark:text-brand",
        className
      )}
    >
      Coming soon
    </span>
  )
}
