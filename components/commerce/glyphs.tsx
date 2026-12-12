import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

/**
 * Line glyphs for commerce tiles (pricing, download, affiliate): drawn on a
 * 48px grid, stroke-based, `currentColor`, decorative. Size with `className`
 * (default 48px, 56px from md).
 */
function Glyph({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={cn("size-12 text-ink-strong md:size-14 on-dark:text-night-ink", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable={false}
    >
      {children}
    </svg>
  )
}

const PATHS = {
  catalog: (
    <>
      <rect x="5" y="8" width="16" height="13" rx="2.5" />
      <rect x="27" y="8" width="16" height="13" rx="2.5" />
      <rect x="5" y="27" width="16" height="13" rx="2.5" />
      <rect x="27" y="27" width="16" height="13" rx="2.5" />
      <path d="M32.5 30.5v6l5-3z" />
    </>
  ),
  lock: (
    <>
      <rect x="11" y="21" width="26" height="20" rx="4" />
      <path d="M16 21v-5a8 8 0 0 1 16 0v5M24 29v4" />
    </>
  ),
  laptop: (
    <>
      <path d="M9 31V13a3 3 0 0 1 3-3h24a3 3 0 0 1 3 3v18" />
      <path d="M4 35h40a2 2 0 0 1-2 3H6a2 2 0 0 1-2-3Z" />
      <path d="M15 24c4-6 14-6 18 0" />
    </>
  ),
  battery: (
    <>
      <rect x="5" y="15" width="34" height="18" rx="4" />
      <path d="M43 21v6M21 18l-4 6h8l-4 6" />
    </>
  ),
  music: (
    <>
      <path d="M18 34V12l20-4v22" />
      <circle cx="13" cy="34" r="5" />
      <circle cx="33" cy="30" r="5" />
    </>
  ),
  import: (
    <>
      <path d="M24 6v22m0 0-7-7m7 7 7-7" />
      <path d="M7 28v8a4 4 0 0 0 4 4h26a4 4 0 0 0 4-4v-8" />
    </>
  ),
  trial: (
    <>
      <circle cx="24" cy="26" r="16" />
      <path d="M24 16v10l6 4.5M20 5h8M24 5v5M37 12l2.5-2.5" />
    </>
  ),
  refund: (
    <>
      <path d="M10 22a15 15 0 1 1 4 11" />
      <path d="M5 17l5 5.5 5.5-4.5" />
      <path d="M28 18h-5a3 3 0 0 0 0 6h3a3 3 0 0 1 0 6h-6M25 15v3M25 30v3" />
    </>
  ),
  globe: (
    <>
      <circle cx="24" cy="24" r="18" />
      <path d="M6 24h36M24 6c-5.5 5.5-8 11.5-8 18s2.5 12.5 8 18M24 6c5.5 5.5 8 11.5 8 18s-2.5 12.5-8 18" />
    </>
  ),
  gift: (
    <>
      <rect x="7" y="20" width="34" height="22" rx="2.5" />
      <path d="M5 14h38v6H5zM24 14v28" />
      <path d="M24 14c-3-7-11-8.5-11-3 0 3 6 3 11 3 5 0 11 0 11-3 0-5.5-8-4-11 3Z" />
    </>
  ),
  shield: (
    <>
      <path d="M24 5 9 11v11c0 10 6.5 17 15 21 8.5-4 15-11 15-21V11Z" />
      <path d="m17 24 5 5 9-10" />
    </>
  ),
  mail: (
    <>
      <rect x="5" y="10" width="38" height="28" rx="4" />
      <path d="m6.5 13 17.5 13 17.5-13" />
    </>
  ),
  infinity: (
    <>
      <path d="M24 24c-4-5-7-8-11-8a8 8 0 0 0 0 16c4 0 7-3 11-8Zm0 0c4 5 7 8 11 8a8 8 0 0 0 0-16c-4 0-7 3-11 8Z" />
    </>
  ),
  card: (
    <>
      <rect x="5" y="11" width="38" height="26" rx="4" />
      <path d="M5 19h38M11 30h8" />
    </>
  ),
  macs: (
    <>
      <rect x="4" y="11" width="26" height="18" rx="2.5" />
      <path d="M1.5 34h31" />
      <rect x="28" y="19" width="17" height="13" rx="2" />
      <path d="M36.5 32v6M32 38h9" />
    </>
  ),
  link: (
    <>
      <path d="M21 27a7 7 0 0 0 10 0l7-7a7 7 0 0 0-10-10l-2 2" />
      <path d="M27 21a7 7 0 0 0-10 0l-7 7a7 7 0 0 0 10 10l2-2" />
    </>
  ),
  people: (
    <>
      <circle cx="17" cy="16" r="6" />
      <path d="M5 39c0-7 5.5-12 12-12s12 5 12 12" />
      <circle cx="33" cy="18" r="5" />
      <path d="M31 27.5c6.5-1 12 3.5 12 10.5" />
    </>
  ),
  moon: <path d="M38 30A16 16 0 1 1 20 9a13 13 0 0 0 18 21Z" />,
  video: (
    <>
      <rect x="5" y="12" width="28" height="24" rx="4" />
      <path d="m33 21 10-6v18l-10-6" />
    </>
  ),
  download: (
    <>
      <circle cx="24" cy="24" r="18" />
      <path d="M24 14v18m0 0-7-7m7 7 7-7" />
    </>
  ),
  apps: (
    <>
      <rect x="6" y="6" width="36" height="36" rx="9" />
      <path d="M24 15v18M15 24h18" />
    </>
  ),
  wand: (
    <>
      <path d="m9 39 21-21M27 15l6 6" />
      <path d="M35 5v6M32 8h6M41 17v4M39 19h4M19 7v4M17 9h4" />
    </>
  ),
  chip: (
    <>
      <rect x="12" y="12" width="24" height="24" rx="4" />
      <rect x="18" y="18" width="12" height="12" rx="1.5" />
      <path d="M18 6v6M24 6v6M30 6v6M18 36v6M24 36v6M30 36v6M6 18h6M6 24h6M6 30h6M36 18h6M36 24h6M36 30h6" />
    </>
  ),
  wifi: (
    <>
      <path d="M6 19a26 26 0 0 1 36 0M12 25.5a17 17 0 0 1 24 0M18 32a8 8 0 0 1 12 0" />
      <path d="M24 38v.1" strokeWidth={3} />
    </>
  ),
  upload: (
    <>
      <path d="M24 32V10m0 0-7 7m7-7 7 7" />
      <path d="M7 30v6a4 4 0 0 0 4 4h26a4 4 0 0 0 4-4v-6" />
    </>
  ),
  review: (
    <>
      <circle cx="21" cy="21" r="13" />
      <path d="m31 31 11 11M15 21l4 4 8-8" />
    </>
  ),
} as const

export type GlyphName = keyof typeof PATHS

export function CommerceGlyph({
  name,
  className,
}: {
  name: GlyphName
  className?: string
}) {
  return <Glyph className={className}>{PATHS[name]}</Glyph>
}

/** A small check for lists and comparison tables (decorative). */
export function CheckGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("size-5", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable={false}
    >
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  )
}
