import { GetMacWall } from "@/components/product/get-macwall"
import { LocalNav } from "@/components/product/local-nav.client"
import { COMPARE_HUB } from "@/lib/seo/comparison-facts"

/**
 * The local nav for the comparison pages (/compare and /alternatives/*): "Compare" on the left, the most visited comparisons on
 * the right, and the platform-aware Download / Send to my Mac pill.
 */
const LINKS = [
  { label: "All apps", href: COMPARE_HUB.pathname },
  { label: "Wallpaper Engine", href: "/alternatives/wallpaper-engine" },
  { label: "Backdrop", href: "/alternatives/macwall-vs-backdrop" },
  { label: "Wallspace", href: "/alternatives/macwall-vs-wallspace" },
] as const

export function CompareNav({
  current,
  location,
}: {
  /** The page's pathname (highlights its link when it has one). */
  current: string
  /** Analytics location for the pill: the page's existing CTA location. */
  location: string
}) {
  return (
    <LocalNav
      title={COMPARE_HUB.name}
      titleHref={COMPARE_HUB.pathname}
      links={LINKS}
      current={current}
      label="Comparison pages"
      action={<GetMacWall location={location} size="sm" />}
    />
  )
}
