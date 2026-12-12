import { LocalNav } from "@/components/product/local-nav.client"

/**
 * Local navs for the company and reference pages. Every link is a real
 * route; `current` marks the page being shown.
 */

const COMPANY_LINKS = [
  { label: "About", href: "/about" },
  { label: "Changelog", href: "/changelog" },
  { label: "Contact", href: "/contact" },
  { label: "Affiliates", href: "/affiliate" },
] as const

export function CompanyNav({
  current,
}: {
  current: (typeof COMPANY_LINKS)[number]["href"]
}) {
  return (
    <LocalNav
      title="MacWall"
      titleHref="/about"
      links={COMPANY_LINKS}
      current={current}
      label="Company pages"
    />
  )
}

const REFERENCE_LINKS = [
  { label: "AI product information", href: "/ai-info" },
  { label: "Crawler policy", href: "/ai-info#crawlers" },
] as const

export function ReferenceNav({
  current,
}: {
  current: (typeof REFERENCE_LINKS)[number]["href"]
}) {
  return (
    <LocalNav
      title="Reference"
      titleHref="/ai-info"
      links={REFERENCE_LINKS}
      current={current}
      label="Reference pages"
    />
  )
}
