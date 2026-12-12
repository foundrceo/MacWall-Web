import {
  ArrowRight01Icon,
  ArrowRight02Icon,
  Dollar01Icon,
  CheckmarkCircle02Icon,
  CookieIcon,
  CopyrightIcon,
  Globe02Icon,
  Legal01Icon,
  Location01Icon,
  Mail01Icon,
  SecurityCheckIcon,
  ServerStack02Icon,
  SquareLock02Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import type { LegalDocumentSlug } from "@/lib/legal/documents"

/**
 * Icons on /legal come from Hugeicons only (owner, 2026-12-09). Each one is
 * sized and coloured by its className (`size-*`, `text-*`).
 */
type IconData = typeof Mail01Icon

const ICONS: Record<LegalDocumentSlug | "mail", IconData> = {
  terms: Legal01Icon,
  privacy: SquareLock02Icon,
  refund: Dollar01Icon,
  "acceptable-use": CheckmarkCircle02Icon,
  cookies: CookieIcon,
  dmca: CopyrightIcon,
  security: SecurityCheckIcon,
  subprocessors: ServerStack02Icon,
  gdpr: Globe02Icon,
  ccpa: Location01Icon,
  mail: Mail01Icon,
}

export function LegalGlyph({
  name,
  className,
}: {
  name: LegalDocumentSlug | "mail"
  className?: string
}) {
  return (
    <HugeiconsIcon
      icon={ICONS[name]}
      strokeWidth={1.5}
      aria-hidden
      className={className}
    />
  )
}

/** The arrow after a tile's "Read …" line. */
export function ArrowRight({ className }: { className?: string }) {
  return (
    <HugeiconsIcon
      icon={ArrowRight02Icon}
      strokeWidth={2}
      aria-hidden
      className={className}
    />
  )
}

/** The ">" after a text link. */
export function ChevronRight({ className }: { className?: string }) {
  return (
    <HugeiconsIcon
      icon={ArrowRight01Icon}
      strokeWidth={2}
      aria-hidden
      className={className}
    />
  )
}
