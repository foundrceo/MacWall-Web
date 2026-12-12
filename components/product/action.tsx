import { cva, type VariantProps } from "class-variance-authority"
import Link from "next/link"
import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { ChevronRightIcon } from "./icons"

/**
 * Every call to action on product pages. Pills for actions, a chevron text
 * link for "learn more" style navigation. One component, so heights, padding
 * and focus rings never drift.
 */
export const actionVariants = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap font-system transition-colors duration-200 ease-apple focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action disabled:pointer-events-none disabled:opacity-40",
  {
    variants: {
      variant: {
        primary:
          "rounded-full bg-action text-white hover:bg-action-hover active:bg-action",
        secondary:
          "rounded-full border border-action text-action hover:bg-action hover:text-white",
        "secondary-night":
          "rounded-full border border-link-night text-link-night hover:bg-link-night hover:text-black",
        ink: "rounded-full bg-ink-strong text-white hover:bg-black",
        link: "text-link hover:underline",
        "link-night": "text-link-night hover:underline",
      },
      size: {
        sm: "h-7 px-3 text-[12px] tracking-[-0.01em]",
        md: "h-9 px-4 text-[14px] tracking-[-0.016em]",
        lg: "h-11 px-[22px] text-[17px] tracking-[-0.022em]",
        text: "text-[17px] tracking-[-0.022em]",
        "text-lg": "text-[21px] tracking-[0.011em]",
      },
    },
    compoundVariants: [
      { variant: "link", size: ["sm", "md", "lg"], className: "h-auto px-0" },
      {
        variant: "link-night",
        size: ["sm", "md", "lg"],
        className: "h-auto px-0",
      },
    ],
    defaultVariants: { variant: "primary", size: "md" },
  }
)

type ActionProps = Omit<ComponentProps<typeof Link>, "href"> &
  VariantProps<typeof actionVariants> & {
    href: string
    /** Adds the trailing ">" glyph Apple-style text links carry. */
    chevron?: boolean
  }

export function Action({
  variant,
  size,
  chevron,
  className,
  children,
  ...props
}: ActionProps) {
  const isTextLink = variant === "link" || variant === "link-night"
  return (
    <Link
      prefetch={false}
      className={cn(
        actionVariants({ variant, size: size ?? (isTextLink ? "text" : "md") }),
        className
      )}
      {...props}
    >
      {children}
      {chevron ? (
        <ChevronRightIcon className="size-[0.7em] translate-y-[0.03em]" />
      ) : null}
    </Link>
  )
}
