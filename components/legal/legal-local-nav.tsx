import {
  LocalNav,
  type LocalNavLink,
} from "@/components/product/local-nav.client"
import { LEGAL_HUB_HREF } from "@/lib/legal/documents"

/**
 * The most-visited documents. The bar has room for six links at 768px; the
 * rest are one click away on the /legal overview (the "Legal" title).
 */
const LINKS: readonly LocalNavLink[] = [
  { label: "Terms", href: "/legal/terms" },
  { label: "Privacy", href: "/legal/privacy" },
  { label: "Cookies", href: "/legal/cookies" },
  { label: "Refunds", href: "/legal/refund" },
  { label: "Acceptable Use", href: "/legal/acceptable-use" },
  { label: "Subprocessors", href: "/legal/subprocessors" },
]

/** The "Legal" local nav: first element of every /legal page. */
export function LegalLocalNav({ current }: Readonly<{ current: string }>) {
  return (
    <LocalNav
      title="Legal"
      titleHref={LEGAL_HUB_HREF}
      links={LINKS}
      current={current}
      label="Legal documents"
    />
  )
}
