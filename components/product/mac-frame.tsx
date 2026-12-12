import { useId, type CSSProperties, type ReactNode } from "react"

import { cn } from "@/lib/utils"

/**
 * MacWall's own drawn Mac: an aluminium-edged laptop (lid, camera notch,
 * hinge, base) or a desktop display on a stand, holding a picture or film
 * at the exact aspect of the screen it was captured on. The geometry is
 * ours, drawn in SVG, so it is crisp at any width and never borrows a
 * product photo or anyone's artwork.
 *
 * Built from layers, like a real device: the lid (shell, black bezel, the
 * screen box, then the notch drawn over the screen) and the base are
 * separate, so `lid` can fold the lid towards the viewer on scroll.
 *
 * Props:
 *   kind      "laptop" (default) | "lid" (the lid alone, for close-ups and
 *             heroes cut by the fold) | "display" (a monitor on a stand)
 *   finish    "light" (default, aluminium for light bands) | "dark" (graphite
 *             for dark bands)
 *   screen    the screen's aspect, "w / h" or a number. Laptop and lid
 *             default to MAC_SCREEN_RATIO (3024 / 1964, the built-in
 *             display the site's captures come from); display to 16 / 9
 *   notch     camera housing cut into the top of the screen (default on for
 *             laptop and lid, off for display, which gets a camera dot in
 *             the bezel instead)
 *   shadow    soft contact shadow under the base or stand (default on)
 *   glare     a faint sheen across the glass (default off)
 *   lid       0 (open, as drawn) → 1 (folded about 80° towards the viewer).
 *             A number, or a CSS expression such as
 *             `stageRange(0.3, 0.8)` from stage-progress.ts. Laptop and lid
 *             only; leave it out and no 3D transform is set
 *   src, alt, priority  a still for the screen (object-cover)
 *   children  anything else that fills the screen: a `Film fill`, a
 *             `MediaSlot`, an <img> or <video>. Direct children are
 *             stretched to the screen box
 *   className, screenClassName
 *
 * The frame is decorative (its SVGs are aria-hidden); the screen content
 * carries the accessible name. It is `min-w-0`, so in a grid or flex track
 * its aspect ratio never pushes the track wider than the column.
 */

export type MacFrameKind = "laptop" | "lid" | "display"
export type MacFrameFinish = "light" | "dark"

/** The capture Mac's built-in display (3024 × 1964). */
export const MAC_SCREEN_RATIO = "3024 / 1964"
/** A desktop display. */
export const DISPLAY_SCREEN_RATIO = "16 / 9"

export type MacFrameProps = {
  kind?: MacFrameKind
  finish?: MacFrameFinish
  screen?: string | number
  notch?: boolean
  shadow?: boolean
  glare?: boolean
  lid?: number | string
  src?: string
  alt?: string
  priority?: boolean
  children?: ReactNode
  className?: string
  screenClassName?: string
}

type Rect = { x: number; y: number; w: number; h: number }

type Panel = {
  /** Outer size of the lid or display panel, in viewBox units. */
  w: number
  h: number
  /** The aluminium rim's visible width round the bezel. */
  rim: number
  radiusTop: number
  radiusBottom: number
  screen: Rect
  screenRadiusTop: number
  screenRadiusBottom: number
}

type Geometry = {
  vw: number
  vh: number
  /** Where the panel sits in the whole drawing. */
  panelAt: { x: number; y: number }
  panel: Panel
  /** Height of the base or stand drawing under the panel. */
  footH: number
  /** The contact shadow, as a box in viewBox units. */
  shadow: Rect | null
}

/* ── geometry ──────────────────────────────────────────────
   Everything is in viewBox units on a 1000-wide drawing. The screen's
   height follows its aspect, and the rest is built round it, so a
   different `screen` only changes the panel's height. */

const LAPTOP_W = 1000
const LID_W = 878
const LID_RIM = 3
const LID_BEZEL_SIDE = 12
const LID_BEZEL_TOP = 12
/* the chin under the screen: deeper than the sides, as on a real lid */
const LID_BEZEL_BOTTOM = 24
const LID_RADIUS_TOP = 24
const LID_RADIUS_BOTTOM = 7

/* the base, from the lid's bottom edge down: hinge, the sliver of deck
   the eye sees from just above, then the front face */
const HINGE_H = 6
const DECK_H = 5
const FACE_H = 18
const BASE_H = HINGE_H + DECK_H + FACE_H

/* notch, as fractions of the screen's width: about 12% wide and 2.1%
   deep, close to the housing on the capture Mac, so a capture's empty
   menu-bar gap sits under it */
const NOTCH_W = 0.122
const NOTCH_H = 0.0212
const NOTCH_RADIUS = 0.0062
/* the small flare where the housing meets the bezel */
const NOTCH_FLARE = 0.0042

const DISPLAY_W = 1000
const DISPLAY_RIM = 4
const DISPLAY_BEZEL = 20
const DISPLAY_RADIUS = 18
const NECK_H = 150
const FOOT_H = 16

function aspectOf(screen: string | number | undefined, fallback: string) {
  if (typeof screen === "number" && screen > 0) return screen
  const [w, h] = (typeof screen === "string" ? screen : fallback)
    .split("/")
    .map((part) => Number.parseFloat(part))
  if (w && h && w > 0 && h > 0) return w / h
  const [fw, fh] = fallback.split("/").map((part) => Number.parseFloat(part))
  return fw / fh
}

function geometry(kind: MacFrameKind, aspect: number): Geometry {
  if (kind === "display") {
    const inner = DISPLAY_RIM + DISPLAY_BEZEL
    const screenW = DISPLAY_W - inner * 2
    const screenH = screenW / aspect
    const h = screenH + inner * 2
    const panel: Panel = {
      w: DISPLAY_W,
      h,
      rim: DISPLAY_RIM,
      radiusTop: DISPLAY_RADIUS,
      radiusBottom: DISPLAY_RADIUS,
      screen: { x: inner, y: inner, w: screenW, h: screenH },
      screenRadiusTop: 3,
      screenRadiusBottom: 3,
    }
    const footH = NECK_H + FOOT_H
    return {
      vw: DISPLAY_W,
      vh: h + footH,
      panelAt: { x: 0, y: 0 },
      panel,
      footH,
      shadow: { x: 250, y: h + footH - 10, w: 500, h: 34 },
    }
  }

  const screenW = LID_W - (LID_RIM + LID_BEZEL_SIDE) * 2
  const screenH = screenW / aspect
  const h = LID_RIM * 2 + LID_BEZEL_TOP + screenH + LID_BEZEL_BOTTOM
  const panel: Panel = {
    w: LID_W,
    h,
    rim: LID_RIM,
    radiusTop: LID_RADIUS_TOP,
    radiusBottom: LID_RADIUS_BOTTOM,
    screen: {
      x: LID_RIM + LID_BEZEL_SIDE,
      y: LID_RIM + LID_BEZEL_TOP,
      w: screenW,
      h: screenH,
    },
    screenRadiusTop: 9,
    screenRadiusBottom: 0,
  }

  if (kind === "lid") {
    return {
      vw: LID_W,
      vh: h,
      panelAt: { x: 0, y: 0 },
      panel,
      footH: 0,
      shadow: null,
    }
  }

  return {
    vw: LAPTOP_W,
    vh: h + BASE_H,
    panelAt: { x: (LAPTOP_W - LID_W) / 2, y: 0 },
    panel,
    footH: BASE_H,
    shadow: { x: 30, y: h + BASE_H - 14, w: LAPTOP_W - 60, h: 40 },
  }
}

/** A rectangle with its own top and bottom corner radii, as a path. */
function roundedRect(r: Rect, top: number, bottom: number) {
  const { x, y, w, h } = r
  return [
    `M${x + top} ${y}`,
    `H${x + w - top}`,
    `A${top} ${top} 0 0 1 ${x + w} ${y + top}`,
    `V${y + h - bottom}`,
    bottom ? `A${bottom} ${bottom} 0 0 1 ${x + w - bottom} ${y + h}` : "",
    `H${x + bottom}`,
    bottom ? `A${bottom} ${bottom} 0 0 1 ${x} ${y + h - bottom}` : "",
    `V${y + top}`,
    `A${top} ${top} 0 0 1 ${x + top} ${y}`,
    "Z",
  ].join("")
}

/** The camera housing, hanging from the top edge of the screen. */
function notchPath(screen: Rect) {
  const w = screen.w * NOTCH_W
  const h = screen.w * NOTCH_H
  const r = screen.w * NOTCH_RADIUS
  const f = screen.w * NOTCH_FLARE
  const left = screen.x + (screen.w - w) / 2
  const right = left + w
  const top = screen.y
  return [
    `M${left - f} ${top - 0.5}`,
    `H${right + f}`,
    `Q${right} ${top} ${right} ${top + f}`,
    `V${top + h - r}`,
    `Q${right} ${top + h} ${right - r} ${top + h}`,
    `H${left + r}`,
    `Q${left} ${top + h} ${left} ${top + h - r}`,
    `V${top + f}`,
    `Q${left} ${top} ${left - f} ${top - 0.5}`,
    "Z",
  ].join("")
}

const pct = (value: number, of: number) => `${(value / of) * 100}%`

const FINISH = {
  light: {
    hi: "var(--color-device-light-hi)",
    base: "var(--color-device-light)",
    lo: "var(--color-device-light-lo)",
    shade: "var(--color-device-light-shade)",
  },
  dark: {
    hi: "var(--color-device-dark-hi)",
    base: "var(--color-device-dark)",
    lo: "var(--color-device-dark-lo)",
    shade: "var(--color-device-dark-shade)",
  },
} as const

const BEZEL = "var(--color-device-bezel)"
const HINGE = "var(--color-device-hinge)"
const HINGE_LO = "var(--color-device-hinge-lo)"
const LENS = "var(--color-device-lens)"
const SCREEN_OFF = "var(--color-night)"

export function MacFrame({
  kind = "laptop",
  finish = "light",
  screen,
  notch,
  shadow = true,
  glare = false,
  lid,
  src,
  alt,
  priority,
  children,
  className,
  screenClassName,
}: MacFrameProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const id = (name: string) => `mf${uid}-${name}`

  const aspect = aspectOf(
    screen,
    kind === "display" ? DISPLAY_SCREEN_RATIO : MAC_SCREEN_RATIO
  )
  const geo = geometry(kind, aspect)
  const { panel } = geo
  const tone = FINISH[finish]
  const hasNotch = notch ?? kind !== "display"
  const canFold = kind !== "display" && lid !== undefined

  const panelStyle: CSSProperties = {
    left: pct(geo.panelAt.x, geo.vw),
    top: pct(geo.panelAt.y, geo.vh),
    width: pct(panel.w, geo.vw),
    height: pct(panel.h, geo.vh),
    ...(canFold
      ? ({
          "--mac-lid": String(lid),
          transform:
            "perspective(260cqw) rotateX(calc(var(--mac-lid, 0) * -80deg))",
        } as CSSProperties)
      : null),
  }

  const s = panel.screen
  const rt = panel.screenRadiusTop
  const rb = panel.screenRadiusBottom
  const screenStyle: CSSProperties = {
    left: pct(s.x, panel.w),
    top: pct(s.y, panel.h),
    width: pct(s.w, panel.w),
    height: pct(s.h, panel.h),
    borderRadius: `${pct(rt, s.w)} ${pct(rt, s.w)} ${pct(rb, s.w)} ${pct(rb, s.w)} / ${pct(rt, s.h)} ${pct(rt, s.h)} ${pct(rb, s.h)} ${pct(rb, s.h)}`,
  }

  const outer = { x: 0, y: 0, w: panel.w, h: panel.h }
  const bezel = {
    x: panel.rim,
    y: panel.rim,
    w: panel.w - panel.rim * 2,
    h: panel.h - panel.rim * 2,
  }

  return (
    <div
      data-mac-frame={kind}
      className={cn("@container relative isolate w-full min-w-0 select-none", className)}
      style={{ aspectRatio: `${geo.vw} / ${geo.vh}` }}
    >
      {shadow && geo.shadow ? (
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute -z-10 bg-radial to-transparent to-70%",
            finish === "dark" ? "from-night/60" : "from-ink-strong/25"
          )}
          style={{
            left: pct(geo.shadow.x, geo.vw),
            top: pct(geo.shadow.y, geo.vh),
            width: pct(geo.shadow.w, geo.vw),
            height: pct(geo.shadow.h, geo.vh),
          }}
        />
      ) : null}

      {/* The lid (or the display panel): shell, bezel, screen, notch. */}
      <div
        className="absolute origin-bottom backface-hidden"
        style={panelStyle}
      >
        <svg
          aria-hidden
          focusable={false}
          className="absolute inset-0 size-full"
          viewBox={`0 0 ${panel.w} ${panel.h}`}
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={id("rim")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: tone.hi }} />
              <stop offset="0.12" style={{ stopColor: tone.base }} />
              <stop offset="1" style={{ stopColor: tone.lo }} />
            </linearGradient>
          </defs>
          <path
            d={roundedRect(outer, panel.radiusTop, panel.radiusBottom)}
            fill={`url(#${id("rim")})`}
          />
          <path
            d={roundedRect(
              bezel,
              panel.radiusTop - panel.rim,
              Math.max(0, panel.radiusBottom - panel.rim)
            )}
            style={{ fill: BEZEL }}
          />
          <path
            d={roundedRect(s, rt, rb)}
            style={{ fill: SCREEN_OFF }}
          />
        </svg>

        <div
          className={cn(
            "absolute overflow-hidden bg-night *:absolute *:inset-0 *:size-full [&>img]:object-cover [&>video]:object-cover",
            screenClassName
          )}
          style={screenStyle}
        >
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element -- screen art, sized by the frame
            <img
              src={src}
              alt={alt ?? ""}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              decoding="async"
            />
          ) : null}
          {children}
        </div>

        {/* Over the screen: the notch (or a camera dot in the bezel), and
            an optional sheen on the glass. */}
        <svg
          aria-hidden
          focusable={false}
          className="pointer-events-none absolute inset-0 size-full"
          viewBox={`0 0 ${panel.w} ${panel.h}`}
          preserveAspectRatio="none"
        >
          {glare ? (
            <>
              <defs>
                <linearGradient id={id("glare")} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="white" stopOpacity="0.09" />
                  <stop offset="0.42" stopColor="white" stopOpacity="0.03" />
                  <stop offset="0.42" stopColor="white" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={roundedRect(s, rt, rb)} fill={`url(#${id("glare")})`} />
            </>
          ) : null}
          {hasNotch ? (
            <>
              <path d={notchPath(s)} style={{ fill: BEZEL }} />
              <circle
                cx={s.x + s.w / 2}
                cy={s.y + (s.w * NOTCH_H) / 2}
                r={s.w * 0.0034}
                style={{ fill: LENS }}
              />
            </>
          ) : (
            <circle
              cx={panel.w / 2}
              cy={(panel.rim + s.y) / 2}
              r={Math.min(3, (s.y - panel.rim) / 4)}
              style={{ fill: LENS }}
            />
          )}
        </svg>
      </div>

      {kind === "laptop" ? (
        <LaptopBase
          id={id}
          tone={tone}
          style={{
            left: 0,
            top: pct(panel.h, geo.vh),
            width: "100%",
            height: pct(geo.footH, geo.vh),
          }}
        />
      ) : null}

      {kind === "display" ? (
        <DisplayStand
          id={id}
          tone={tone}
          style={{
            left: 0,
            top: pct(panel.h, geo.vh),
            width: "100%",
            height: pct(geo.footH, geo.vh),
          }}
        />
      ) : null}
    </div>
  )
}

type Tone = (typeof FINISH)[MacFrameFinish]

/** Hinge, the sliver of deck seen from just above, and the front face with
 *  its thumb scoop. The deck is wider at the front, which reads as depth. */
function LaptopBase({
  id,
  tone,
  style,
}: {
  id: (name: string) => string
  tone: Tone
  style: CSSProperties
}) {
  const W = LAPTOP_W
  const hingeX = (W - LID_W) / 2 + 22
  const deckY = HINGE_H
  const faceY = HINGE_H + DECK_H
  const bottom = BASE_H
  const corner = 14
  const scoop = { w: 150, d: 5 }
  const sx = (W - scoop.w) / 2

  return (
    <svg
      aria-hidden
      focusable={false}
      className="absolute"
      style={style}
      viewBox={`0 0 ${W} ${BASE_H}`}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={id("hinge")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: HINGE_LO }} />
          <stop offset="1" style={{ stopColor: HINGE }} />
        </linearGradient>
        <linearGradient id={id("face")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: tone.base }} />
          <stop offset="0.55" style={{ stopColor: tone.lo }} />
          <stop offset="1" style={{ stopColor: tone.shade }} />
        </linearGradient>
        <linearGradient id={id("deck")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: tone.lo }} />
          <stop offset="0.5" style={{ stopColor: tone.hi }} />
          <stop offset="1" style={{ stopColor: tone.lo }} />
        </linearGradient>
      </defs>

      <rect
        x={hingeX}
        y={0}
        width={W - hingeX * 2}
        height={HINGE_H + 1}
        rx={2}
        fill={`url(#${id("hinge")})`}
      />
      <path
        d={`M${corner} ${deckY}H${W - corner}L${W} ${faceY}H0Z`}
        fill={`url(#${id("deck")})`}
      />
      <path
        d={[
          `M0 ${faceY + 2.5}`,
          `Q0 ${faceY} 3 ${faceY}`,
          `H${W - 3}`,
          `Q${W} ${faceY} ${W} ${faceY + 2.5}`,
          `V${faceY + 3}`,
          `Q${W} ${bottom} ${W - corner * 1.6} ${bottom}`,
          `H${corner * 1.6}`,
          `Q0 ${bottom} 0 ${faceY + 3}`,
          "Z",
        ].join("")}
        fill={`url(#${id("face")})`}
      />
      <path
        d={`M${sx} ${faceY}C${sx + 12} ${faceY} ${sx + 14} ${faceY + scoop.d} ${sx + 28} ${faceY + scoop.d}H${sx + scoop.w - 28}C${sx + scoop.w - 14} ${faceY + scoop.d} ${sx + scoop.w - 12} ${faceY} ${sx + scoop.w} ${faceY}Z`}
        style={{ fill: tone.shade }}
      />
      <path
        d={`M3 ${faceY + 0.4}H${W - 3}`}
        strokeWidth={0.8}
        style={{ stroke: tone.hi }}
      />
    </svg>
  )
}

/** A slim neck that widens a little towards a flat foot. */
function DisplayStand({
  id,
  tone,
  style,
}: {
  id: (name: string) => string
  tone: Tone
  style: CSSProperties
}) {
  const W = DISPLAY_W
  const top = 124
  const bottom = 150
  const footW = 380
  const footY = NECK_H

  return (
    <svg
      aria-hidden
      focusable={false}
      className="absolute -z-10"
      style={style}
      viewBox={`0 0 ${W} ${NECK_H + FOOT_H}`}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={id("neck")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: tone.lo }} />
          <stop offset="0.5" style={{ stopColor: tone.base }} />
          <stop offset="1" style={{ stopColor: tone.lo }} />
        </linearGradient>
        <linearGradient id={id("neckShade")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: tone.shade }} stopOpacity="0.9" />
          <stop offset="0.25" style={{ stopColor: tone.shade }} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id("foot")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: tone.hi }} />
          <stop offset="0.3" style={{ stopColor: tone.base }} />
          <stop offset="1" style={{ stopColor: tone.shade }} />
        </linearGradient>
      </defs>
      <path
        d={`M${(W - top) / 2} -2H${(W + top) / 2}L${(W + bottom) / 2} ${footY + 1}H${(W - bottom) / 2}Z`}
        fill={`url(#${id("neck")})`}
      />
      <path
        d={`M${(W - top) / 2} -2H${(W + top) / 2}L${(W + bottom) / 2} ${footY + 1}H${(W - bottom) / 2}Z`}
        fill={`url(#${id("neckShade")})`}
      />
      <rect
        x={(W - footW) / 2}
        y={footY}
        width={footW}
        height={FOOT_H}
        rx={FOOT_H / 2}
        fill={`url(#${id("foot")})`}
      />
    </svg>
  )
}
