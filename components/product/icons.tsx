import type { SVGProps } from "react"

/**
 * Small line glyphs used across product pages. Drawn at 24px, stroke-based,
 * `currentColor`, so they size with `size-*` and colour with `text-*`.
 */
type IconProps = SVGProps<SVGSVGElement>

function Glyph({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable={false}
      {...props}
    >
      {children}
    </svg>
  )
}

export const ChevronRightIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="m9 5 7 7-7 7" />
  </Glyph>
)
export const ChevronLeftIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="m15 5-7 7 7 7" />
  </Glyph>
)
export const ChevronDownIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="m5 9 7 7 7-7" />
  </Glyph>
)
export const PlusIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="M12 5v14M5 12h14" />
  </Glyph>
)
export const CloseIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Glyph>
)
export const SearchIcon = (p: IconProps) => (
  <Glyph {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4 4" />
  </Glyph>
)
export const MenuIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="M4 9h16M4 15h16" />
  </Glyph>
)
export const PlayIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M8 5.5v13a.8.8 0 0 0 1.2.7l10.4-6.5a.8.8 0 0 0 0-1.4L9.2 4.8A.8.8 0 0 0 8 5.5Z" />
  </svg>
)
export const PauseIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <rect x="6.5" y="5" width="3.6" height="14" rx="1" />
    <rect x="13.9" y="5" width="3.6" height="14" rx="1" />
  </svg>
)
export const DownloadIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14" />
  </Glyph>
)
