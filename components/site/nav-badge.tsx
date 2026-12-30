import { cn } from "@/lib/utils"

/** The small tinted pill after a nav label ("Earn 35%"). */
export function NavBadge({
  children,
  className,
}: {
  children: string
  className?: string
}) {
  return (
    <span
      className={cn(
        "rounded-full bg-action/10 px-1.5 py-[3px] text-[10px] leading-none font-semibold tracking-normal whitespace-nowrap text-link on-dark:bg-link-night/20 on-dark:text-link-night",
        className
      )}
    >
      {children}
    </span>
  )
}
