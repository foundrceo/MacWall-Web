/**
 * Pure geometry for the /tools islands: covering a frame with an image,
 * splitting one image across displays, the strip beside a notch, and aspect
 * ratios. No DOM, so tests load it.
 */

export type Size = { width: number; height: number }
export type Rect = { x: number; y: number; width: number; height: number }
/** Where a crop sits, 0..1 on each axis (0.5 = centred). */
export type Focus = { x: number; y: number }

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

/** The largest part of `image` with the frame's shape, placed by `focus`. */
export function coverCrop(image: Size, frame: Size, focus: Focus): Rect {
  const scale = Math.max(frame.width / image.width, frame.height / image.height)
  const width = frame.width / scale
  const height = frame.height / scale
  return {
    x: (image.width - width) * clamp01(focus.x),
    y: (image.height - height) * clamp01(focus.y),
    width,
    height,
  }
}

/**
 * The focus after dragging the image by `dx`, `dy` over a frame drawn
 * `shownWidth` wide. An axis with nothing spare stays where it was.
 */
export function dragFocus(
  start: Focus,
  dx: number,
  dy: number,
  image: Size,
  frame: Size,
  shownWidth: number
): Focus {
  const crop = coverCrop(image, frame, start)
  const perPixel = crop.width / shownWidth
  const spareX = image.width - crop.width
  const spareY = image.height - crop.height
  return {
    x: spareX > 0.5 ? clamp01(start.x - (dx * perPixel) / spareX) : start.x,
    y: spareY > 0.5 ? clamp01(start.y - (dy * perPixel) / spareY) : start.y,
  }
}

export type SplitDisplay = Size & { ppi: number }
export type SplitAlign = "top" | "middle" | "bottom"

/**
 * Displays side by side on a desk, in inches, left to right. Working in inches
 * rather than pixels is what keeps a line straight across a 254 ppi MacBook
 * and a 109 ppi monitor. `gap` is what separates two pictures: both bezels.
 */
export function deskLayout(
  displays: readonly SplitDisplay[],
  gapInches: number,
  align: SplitAlign
): { desk: Size; screens: Rect[] } {
  const sizes = displays.map((d) => ({
    width: d.width / d.ppi,
    height: d.height / d.ppi,
  }))
  const height = Math.max(...sizes.map((s) => s.height))
  let x = 0
  const screens = sizes.map((size) => {
    const spare = height - size.height
    const y = align === "top" ? 0 : align === "bottom" ? spare : spare / 2
    const rect = { x, y, ...size }
    x += size.width + gapInches
    return rect
  })
  return { desk: { width: x - gapInches, height }, screens }
}

/** The smallest image that stays sharp on every display it's spread over. */
export function minimumImage(
  displays: readonly SplitDisplay[],
  gapInches: number,
  align: SplitAlign
): Size {
  const { desk } = deskLayout(displays, gapInches, align)
  const ppi = Math.max(...displays.map((d) => d.ppi))
  // A hair under the next pixel is rounding, not another pixel.
  const pixels = (inches: number) => Math.ceil(inches * ppi - 0.01)
  return { width: pixels(desk.width), height: pixels(desk.height) }
}

/** The part of the image each display shows, in image pixels. */
export function splitCrops(
  image: Size,
  displays: readonly SplitDisplay[],
  options: { gapInches: number; align: SplitAlign; focus: Focus }
): Rect[] {
  const { desk, screens } = deskLayout(
    displays,
    options.gapInches,
    options.align
  )
  const crop = coverCrop(image, desk, options.focus)
  const scale = crop.width / desk.width
  return screens.map((screen) => ({
    x: crop.x + screen.x * scale,
    y: crop.y + screen.y * scale,
    width: screen.width * scale,
    height: screen.height * scale,
  }))
}

/** Pixels per inch from a resolution and a diagonal. */
export function ppiOf({ width, height }: Size, diagonalInches: number): number {
  return Math.hypot(width, height) / diagonalInches
}

/**
 * Height in native pixels of the strip at the top of a MacBook screen. A
 * MacBook with a notch has a 16:10 screen with the strip added on top, so it's
 * what is left above 16:10. 0 when the screen has none. The PROLED XDR screens
 * (Dynamic Island) also have a strip above 16:10, but nobody has checked it
 * against the island on a real one: see `MacDisplay.cutout`.
 */
export function notchStripHeight({ width, height }: Size): number {
  const strip = height - Math.round((width * 10) / 16)
  return strip > 16 && strip < height * 0.08 ? strip : 0
}

/** Percent of an image that falls outside a frame it fills, and from where. */
export function cropLoss(
  image: Size,
  frame: Size
): { percent: number; from: "sides" | "top and bottom" | null } {
  const a = image.width / image.height
  const b = frame.width / frame.height
  const percent = Math.round((1 - Math.min(a, b) / Math.max(a, b)) * 100)
  return {
    percent,
    from: percent === 0 ? null : a > b ? "sides" : "top and bottom",
  }
}
