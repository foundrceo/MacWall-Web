import {
  ArrowRight01Icon,
  ArrowRight02Icon,
  ArrowUpRight01Icon,
  BookOpen01Icon,
  Building03Icon,
  CreditCardIcon,
  Dollar01Icon,
  HelpCircleIcon,
  Key01Icon,
  LaptopIcon,
  Mail01Icon,
  Wrench01Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

/**
 * /contact tile icons: Hugeicons (owner, 2026-12-09), open glyphs, stroke
 * 1.5 for tile icons and 2 for arrows, as on /legal. Brand marks (Discord,
 * Instagram, TikTok, YouTube) never come from Hugeicons: they are the
 * networks' own logos in /public/brand/social (owner, 2026-12-09).
 */
type IconData = typeof Mail01Icon

const ICONS = {
  mail: Mail01Icon,
  key: Key01Icon,
  billing: CreditCardIcon,
  refund: Dollar01Icon,
  docs: BookOpen01Icon,
  fix: Wrench01Icon,
  mac: LaptopIcon,
  faq: HelpCircleIcon,
  company: Building03Icon,
} satisfies Record<string, IconData>

export type GlyphName = keyof typeof ICONS

export function Glyph({
  name,
  className,
}: {
  name: GlyphName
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

/** The arrow after a tile's action line. */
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

/** The arrow after an action that leaves the site (Discord, socials). */
export function ArrowOut({ className }: { className?: string }) {
  return (
    <HugeiconsIcon
      icon={ArrowUpRight01Icon}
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
