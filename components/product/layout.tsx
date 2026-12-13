import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

/**
 * Layout primitives for product pages: every section is a full-width band
 * (`Section`) holding a centred column (`Container`). Pages never add their own
 * outer margins; the band's padding owns the vertical rhythm.
 */

const sectionVariants = cva("relative w-full overflow-x-clip", {
  variants: {
    tone: {
      light: "bg-paper text-ink-strong",
      alt: "bg-paper-alt text-ink-strong",
      dark: "bg-night text-night-ink",
      "dark-alt": "bg-night-alt text-night-ink",
    },
    space: {
      none: "",
      tight: "py-14 md:py-20",
      default: "py-20 md:py-28 lg:py-32",
      loose: "py-24 md:py-36 lg:py-40",
    },
  },
  defaultVariants: { tone: "light", space: "default" },
})

export type SectionProps = ComponentProps<"section"> &
  VariantProps<typeof sectionVariants>

export function Section({ tone, space, className, ...props }: SectionProps) {
  return (
    <section
      data-tone={tone ?? "light"}
      className={cn(sectionVariants({ tone, space }), className)}
      {...props}
    />
  )
}

const containerVariants = cva("mx-auto w-full", {
  variants: {
    width: {
      // Apple's content column: 87.5% of the window, capped per width.
      copy: "w-[87.5%] max-w-copy",
      page: "w-[87.5%] max-w-page",
      wide: "w-[87.5%] max-w-wide",
      full: "px-0",
    },
  },
  defaultVariants: { width: "page" },
})

export type ContainerProps = ComponentProps<"div"> &
  VariantProps<typeof containerVariants>

export function Container({ width, className, ...props }: ContainerProps) {
  return (
    <div className={cn(containerVariants({ width }), className)} {...props} />
  )
}

/**
 * Lets the browser skip layout and paint for a band until it nears the
 * screen (`content-visibility: auto`), then remember its real height
 * (`contain-intrinsic-size: auto …`). For long pages' lower bands only, never
 * the first screen: on the home it took an 824 ms layout task off a phone's
 * load. Text stays in the HTML, so search, find-in-page and anchors still
 * work. The estimate is a typical band height; it only affects the scrollbar
 * until the band has rendered once.
 */
export function RenderWhenNear({
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "[content-visibility:auto] [contain-intrinsic-size:auto_1800px]",
        className
      )}
      {...props}
    />
  )
}
