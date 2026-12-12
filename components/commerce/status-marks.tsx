import { MacWallAppIcon } from "@/components/brand/app-icon"
import { cn } from "@/lib/utils"

/**
 * The marks that sit above a StatusPage title. Decorative unless stated:
 * the title says what happened.
 */

/**
 * Apple's activity indicator: eight spokes that step round, fading toward
 * the tail. With Reduce Motion it stands still (the title still says what is
 * happening). Announced as a status with `label`.
 */
export function Spinner({
  label,
  className,
}: {
  label: string
  className?: string
}) {
  return (
    <span role="status" aria-label={label} className={cn("inline-flex", className)}>
      <svg
        viewBox="0 0 32 32"
        className="size-9 text-ink-soft motion-safe:animate-[spin_0.9s_steps(8)_infinite]"
        aria-hidden
        focusable={false}
      >
        {Array.from({ length: 8 }, (_, index) => (
          <rect
            key={index}
            x="14.5"
            y="2"
            width="3"
            height="8"
            rx="1.5"
            fill="currentColor"
            opacity={1 - index * 0.11}
            transform={`rotate(${-index * 45} 16 16)`}
          />
        ))}
      </svg>
    </span>
  )
}

/**
 * The MacWall icon with a green check badge: "it worked". Eases in once on
 * load (skipped with Reduce Motion).
 */
export function SuccessMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-flex transition-[opacity,scale] duration-700 ease-apple motion-reduce:transition-none starting:scale-90 starting:opacity-0",
        className
      )}
    >
      <MacWallAppIcon size={88} priority className="shadow-[0_10px_30px_-10px_rgb(0_0_0/0.35)]" />
      <span className="absolute -right-2 -bottom-2 flex size-9 items-center justify-center rounded-full bg-[#34c759] text-white ring-4 ring-paper">
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          focusable={false}
        >
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      </span>
    </span>
  )
}

/** The plain MacWall icon, for pages that aren't a success yet. */
export function AppMark({
  className,
  size = 88,
}: {
  className?: string
  size?: number
}) {
  return (
    <MacWallAppIcon
      size={size}
      priority
      className={cn("shadow-[0_10px_30px_-10px_rgb(0_0_0/0.35)]", className)}
    />
  )
}

/**
 * A round glyph for outcomes that aren't a success: "info" (grey i),
 * "warning" (orange !), "mail" (an envelope, unsubscribe).
 */
export function StatusGlyph({
  kind,
  className,
}: {
  kind: "info" | "warning" | "mail"
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-[5.5rem] items-center justify-center rounded-full",
        kind === "warning"
          ? "bg-[#ff9f0a]/15 text-[#b25000]"
          : "bg-paper-alt text-ink-soft",
        className
      )}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-10"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        focusable={false}
      >
        {kind === "info" ? (
          <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5.5M12 7.6v.1" />
          </>
        ) : kind === "warning" ? (
          <>
            <path d="M10.3 4.2 2.9 17.1A2 2 0 0 0 4.6 20h14.8a2 2 0 0 0 1.7-2.9L13.7 4.2a2 2 0 0 0-3.4 0Z" />
            <path d="M12 9.5v4M12 16.6v.1" />
          </>
        ) : (
          <>
            <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
            <path d="m3.8 7 8.2 6 8.2-6" />
          </>
        )}
      </svg>
    </span>
  )
}
