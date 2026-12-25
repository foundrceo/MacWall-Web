import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

const keyboardMasks = {
  subtle: "linear-gradient(black 93%, transparent 100%)",
  full: "linear-gradient(black 84%, rgb(0 0 0 / 40%) 91%, rgb(0 0 0 / 12%) 96%, transparent 100%)",
}

/** Silver keyboard view from assets/macbook-lock-screen.png. The wide
 * export omits rows 900–1140 of the straight rails, leaving a 2888 × 1625
 * opening for 16:9 footage without resizing the corners or keyboard. */
export function MacBookKeyboard({
  children,
  feather,
  screen = "standard",
}: {
  children: ReactNode
  feather?: keyof typeof keyboardMasks
  screen?: "standard" | "wide"
}) {
  const wide = screen === "wide"
  const base = wide ? "/media/macbook-wide" : "/media/macbook-lock"
  const height = wide ? 1955 : 2196
  return (
    <div data-macbook-pro="keyboard" className="relative isolate w-full">
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-rendered sizes of the supplied frame */}
      <img
        src={`${base}-1600.webp`}
        srcSet={`${base}-800.webp 800w, ${base}-1600.webp 1600w, ${base}-1800.webp 1800w, ${base}-3200.webp 3200w`}
        sizes="auto, (max-width: 767px) 100vw, min(87.5vw, 1260px)"
        width={3200}
        height={height}
        alt=""
        loading="lazy"
        draggable={false}
        className="block w-full"
        style={{ maskImage: feather && keyboardMasks[feather] }}
      />
      <div
        className="absolute isolate overflow-hidden bg-night"
        style={{
          inset: `${(60 / height) * 100}% ${(156 / 3200) * 100}% ${(270 / height) * 100}%`,
          borderRadius: wide ? "2.5% / 4.4%" : "2.5% / 3.8%",
        }}
      >
        {children}
      </div>
    </div>
  )
}

/** Silver keyboard view the owner attached on 2026-12-20 for the Music
 * story. Cropped to the laptop (1594 × 1370). The screen opening is
 * 1408 × 931 at (93, 8); the film sits 2px under the bezel.
 * `wide` drops 139 straight rows from the screen so the opening is
 * 1408 × 792, matching 16:9 footage. Corners, bezel and keyboard stay. */
export function MacBookSilver({
  children,
  sizes = "(max-width: 767px) 87.5vw, min(87.5vw, 980px)",
  screen = "standard",
}: {
  children: ReactNode
  sizes?: string
  screen?: "standard" | "wide"
}) {
  const wide = screen === "wide"
  const height = wide ? 1231 : 1370
  const base = wide ? "/media/macbook-silver-wide" : "/media/macbook-silver"
  return (
    <div
      data-macbook-pro="silver"
      className="relative isolate w-full"
      style={{ aspectRatio: `1594 / ${height}` }}
    >
      <div
        className="absolute overflow-hidden bg-night"
        style={{
          inset: `${(6 / height) * 100}% ${(91 / 1594) * 100}% ${(429 / height) * 100}%`,
          borderRadius: wide ? "2.4% / 4.3%" : "2.4% / 3.6%",
        }}
      >
        {children}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-rendered frame of the supplied mockup */}
      <img
        src={`${base}-1594.webp`}
        srcSet={`${base}-800.webp 800w, ${base}-1594.webp 1594w`}
        sizes={sizes}
        width={1594}
        height={height}
        alt=""
        loading="lazy"
        draggable={false}
        className="pointer-events-none absolute inset-0 z-10 size-full select-none"
      />
    </div>
  )
}

// The supplied PROLED frame has a 3024×1986 opening at (320, 46).
// Only the straight rails change: −285 rows for 16:9, +282 for 4:3.
// Allow a few pixels of bleed under the bezel to avoid seams.
// The 1280 and 1960 widths fit a 3x phone and the 980px frame on a 2x screen,
// so neither has to load the far heavier next size up.
const proFrames = {
  standard: { base: "/media/macbook-pro", height: 2245, bleed: 4, radius: "3.8%" },
  wide: { base: "/media/macbook-pro-wide", height: 1960, bleed: 2, radius: "4.4%" },
  "4:3": { base: "/media/macbook-pro-4x3", height: 2527, bleed: 3, radius: "3.3%" },
}

const proSizes = "(max-width: 767px) 96vw, min(87.5vw, 980px)"

export function MacBookPro({
  children,
  priority = false,
  screen = "standard",
  className,
}: {
  children: ReactNode
  priority?: boolean
  screen?: keyof typeof proFrames
  className?: string
}) {
  const { base, height, bleed, radius } = proFrames[screen]
  return (
    <div
      data-macbook-pro
      className={cn("relative isolate w-full", className)}
      style={{ aspectRatio: `3664 / ${height}` }}
    >
      <div
        className="absolute overflow-hidden bg-night"
        style={{
          inset: `${((46 - bleed) / height) * 100}% ${(316 / 3664) * 100}% ${((213 - bleed) / height) * 100}%`,
          borderRadius: `2.5% / ${radius}`,
        }}
      >
        {children}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-rendered transparent artwork at five resolutions */}
      <img
        key={screen}
        src={`${base}-1832.webp`}
        srcSet={`${base}-916.webp 916w, ${base}-1280.webp 1280w, ${base}-1832.webp 1832w, ${base}-1960.webp 1960w, ${base}-3664.webp 3664w`}
        // Safari 26 and older skip "auto", so the real widths follow it.
        sizes={priority ? proSizes : `auto, ${proSizes}`}
        width={3664}
        height={height}
        alt=""
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        draggable={false}
        className="pointer-events-none absolute inset-0 z-10 size-full select-none"
      />
    </div>
  )
}
