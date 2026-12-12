import type { ReactNode } from "react"
import type { VariantProps } from "class-variance-authority"

import { TrackedLink } from "@/components/analytics/tracked-link"
import { macwallInstallerLatestPath } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

import { actionVariants } from "./action"
import { ChevronRightIcon } from "./icons"

type Look = VariantProps<typeof actionVariants> & {
  className?: string
  children: ReactNode
  /** Analytics location string, e.g. "home_hero". Never change existing ones. */
  location: string
  chevron?: boolean
}

function classesFor({ variant, size, className }: Look) {
  const isTextLink = variant === "link" || variant === "link-night"
  return cn(
    actionVariants({ variant, size: size ?? (isTextLink ? "text" : "md") }),
    className
  )
}

/** Download the installer, with the site's download analytics and pixels. */
export function DownloadAction(props: Look) {
  return (
    <TrackedLink
      href={macwallInstallerLatestPath}
      eventName="download_click"
      metadata={{ location: props.location }}
      className={classesFor(props)}
    >
      {props.children}
      {props.chevron ? <ChevronRightIcon className="size-[0.7em]" /> : null}
    </TrackedLink>
  )
}

/** Go to pricing or checkout, with the site's pricing analytics. */
export function PricingAction({ href = "/pricing", ...props }: Look & { href?: string }) {
  return (
    <TrackedLink
      href={href}
      eventName="pricing_click"
      metadata={{ location: props.location }}
      className={classesFor(props)}
    >
      {props.children}
      {props.chevron ? <ChevronRightIcon className="size-[0.7em]" /> : null}
    </TrackedLink>
  )
}
