import type { SVGProps } from "react"

/**
 * Extra line glyphs for the wallpaper detail page, drawn like
 * components/product/icons.tsx (24px box, 2px stroke, currentColor), which
 * has no share, flag, heart, speaker or fullscreen glyphs.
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

export const ShareIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="M12 3.5v11M8 7.5l4-4 4 4" />
    <path d="M8.5 10.5H7a2 2 0 0 0-2 2V18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5.5a2 2 0 0 0-2-2h-1.5" />
  </Glyph>
)

export const CheckIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Glyph>
)

export const FlagIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="M5.5 21V4.5" />
    <path d="M5.5 4.5h10.2l-1.9 4 1.9 4H5.5" />
  </Glyph>
)

export const HeartIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="M12 19.5s-7.5-4.3-7.5-10A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.5c0 5.7-7.5 10-7.5 10Z" />
  </Glyph>
)

export const SpeakerOnIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="M4.5 9.5h3l4.5-4v13l-4.5-4h-3z" />
    <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
  </Glyph>
)

export const SpeakerOffIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="M4.5 9.5h3l4.5-4v13l-4.5-4h-3z" />
    <path d="m16 9.5 5 5M21 9.5l-5 5" />
  </Glyph>
)

export const EnterFullscreenIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15" />
  </Glyph>
)

export const ExitFullscreenIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="M9 4.5V9H4.5M19.5 9H15V4.5M15 19.5V15h4.5M4.5 15H9v4.5" />
  </Glyph>
)
