/**
 * A small GIF89a decoder: frames, delays, transparency, interlacing and
 * disposal, enough to redraw an animation on a canvas. Written here because
 * `ImageDecoder` isn't in every browser. No DOM, so tests load it.
 */

export type GifFrame = {
  x: number
  y: number
  width: number
  height: number
  /** How long the frame shows. */
  delayMs: number
  /** 2 clears the frame's area afterwards, 3 restores what was under it. */
  disposal: number
  interlaced: boolean
  palette: Uint8Array
  transparentIndex: number | null
  minCodeSize: number
  data: Uint8Array
}

export type Gif = { width: number; height: number; frames: GifFrame[] }

/** Browsers play delays of 10 ms and less at 100 ms; so does this. */
const DEFAULT_DELAY_MS = 100

export function parseGif(bytes: Uint8Array): Gif {
  const signature = String.fromCharCode(...bytes.subarray(0, 6))
  if (signature !== "GIF87a" && signature !== "GIF89a") {
    throw new Error("This file isn't a GIF.")
  }
  let at = 6
  const byte = () => {
    if (at >= bytes.length) throw new Error("This GIF is cut short.")
    return bytes[at++]
  }
  const word = () => byte() | (byte() << 8)
  const take = (length: number) => {
    if (at + length > bytes.length) throw new Error("This GIF is cut short.")
    const part = bytes.subarray(at, at + length)
    at += length
    return part
  }
  const blocks = () => {
    const parts: Uint8Array[] = []
    let total = 0
    for (let size = byte(); size > 0; size = byte()) {
      parts.push(take(size))
      total += size
    }
    const joined = new Uint8Array(total)
    let offset = 0
    for (const part of parts) {
      joined.set(part, offset)
      offset += part.length
    }
    return joined
  }

  const width = word()
  const height = word()
  if (!width || !height) throw new Error("This GIF has no size.")
  const flags = byte()
  at += 2
  const globalPalette =
    flags & 0x80 ? take(3 * (1 << ((flags & 7) + 1))) : new Uint8Array(0)

  const frames: GifFrame[] = []
  let delayMs = DEFAULT_DELAY_MS
  let disposal = 0
  let transparentIndex: number | null = null

  while (at < bytes.length) {
    const marker = byte()
    if (marker === 0x3b) break
    // Stray zero bytes between blocks are common, and harmless.
    if (marker === 0) continue
    if (marker === 0x21) {
      const label = byte()
      const data = blocks()
      if (label === 0xf9 && data.length >= 4) {
        const delay = (data[1] | (data[2] << 8)) * 10
        delayMs = delay > 10 ? delay : DEFAULT_DELAY_MS
        disposal = (data[0] >> 2) & 7
        transparentIndex = data[0] & 1 ? data[3] : null
      }
      continue
    }
    if (marker !== 0x2c) throw new Error("This GIF is damaged.")
    const x = word()
    const y = word()
    const w = word()
    const h = word()
    const local = byte()
    const palette =
      local & 0x80 ? take(3 * (1 << ((local & 7) + 1))) : globalPalette
    const minCodeSize = byte()
    frames.push({
      x,
      y,
      width: w,
      height: h,
      delayMs,
      disposal,
      interlaced: (local & 0x40) !== 0,
      palette,
      transparentIndex,
      minCodeSize,
      data: blocks(),
    })
    delayMs = DEFAULT_DELAY_MS
    disposal = 0
    transparentIndex = null
  }
  if (frames.length === 0) throw new Error("This GIF has no frames.")
  return { width, height, frames }
}

/** GIF's variable-width LZW, to `count` colour indexes. */
export function lzwDecode(
  data: Uint8Array,
  minCodeSize: number,
  count: number
): Uint8Array {
  if (minCodeSize < 1 || minCodeSize > 11) {
    throw new Error("This GIF is damaged.")
  }
  const out = new Uint8Array(count)
  const prefix = new Uint16Array(4096)
  const suffix = new Uint8Array(4096)
  const stack = new Uint8Array(4097)
  const clear = 1 << minCodeSize
  const end = clear + 1
  for (let i = 0; i < clear; i += 1) suffix[i] = i
  let size = minCodeSize + 1
  let next = end + 1
  let previous = -1
  let first = 0
  let bits = 0
  let held = 0
  let at = 0
  let written = 0

  while (written < count) {
    while (held < size) {
      if (at >= data.length) return out
      bits |= data[at++] << held
      held += 8
    }
    let code = bits & ((1 << size) - 1)
    bits >>>= size
    held -= size
    if (code === end) break
    if (code === clear) {
      size = minCodeSize + 1
      next = end + 1
      previous = -1
      continue
    }
    if (previous < 0) {
      if (code >= clear) return out
      out[written++] = first = code
      previous = code
      continue
    }
    if (code > next) return out
    const current = code
    let depth = 0
    if (code === next) {
      stack[depth++] = first
      code = previous
    }
    while (code > end) {
      stack[depth++] = suffix[code]
      code = prefix[code]
    }
    first = suffix[code]
    stack[depth++] = first
    while (depth > 0 && written < count) out[written++] = stack[--depth]
    if (next < 4096) {
      prefix[next] = previous
      suffix[next] = first
      next += 1
      if (next === 1 << size && size < 12) size += 1
    }
    previous = current
  }
  return out
}

/** Row order of an interlaced frame: every 8th, then the rows between. */
function interlacedRows(height: number): number[] {
  const rows: number[] = []
  for (const [start, step] of [
    [0, 8],
    [4, 8],
    [2, 4],
    [1, 2],
  ]) {
    for (let y = start; y < height; y += step) rows.push(y)
  }
  return rows
}

/**
 * The full picture after each frame, as RGBA. The same buffer is reused, so
 * draw it before asking for the next one.
 */
export function* gifPictures(
  gif: Gif
): Generator<{ rgba: Uint8ClampedArray<ArrayBuffer>; delayMs: number }> {
  const { width, height } = gif
  const rgba = new Uint8ClampedArray(width * height * 4)
  for (const frame of gif.frames) {
    const before = frame.disposal === 3 ? rgba.slice() : null
    const indexes = lzwDecode(
      frame.data,
      frame.minCodeSize,
      frame.width * frame.height
    )
    const rows = frame.interlaced ? interlacedRows(frame.height) : null
    for (let row = 0; row < frame.height; row += 1) {
      const y = frame.y + (rows ? rows[row] : row)
      if (y >= height) continue
      for (let column = 0; column < frame.width; column += 1) {
        const x = frame.x + column
        if (x >= width) break
        const index = indexes[row * frame.width + column]
        if (index === frame.transparentIndex) continue
        const to = (y * width + x) * 4
        rgba[to] = frame.palette[index * 3]
        rgba[to + 1] = frame.palette[index * 3 + 1]
        rgba[to + 2] = frame.palette[index * 3 + 2]
        rgba[to + 3] = 255
      }
    }
    yield { rgba, delayMs: frame.delayMs }
    if (before) rgba.set(before)
    else if (frame.disposal === 2) {
      const right = Math.min(width, frame.x + frame.width)
      const bottom = Math.min(height, frame.y + frame.height)
      for (let y = frame.y; y < bottom; y += 1) {
        rgba.fill(0, (y * width + frame.x) * 4, (y * width + right) * 4)
      }
    }
  }
}

export function gifDurationMs(gif: Gif): number {
  return gif.frames.reduce((total, frame) => total + frame.delayMs, 0)
}

/** H.264 needs even sides, so an odd one loses its last pixel line. */
export function evenSize({ width, height }: { width: number; height: number }) {
  return { width: width - (width % 2), height: height - (height % 2) }
}

/** Whole loops that make a clip of at least `targetMs`. */
export function loopsFor(durationMs: number, targetMs: number): number {
  return Math.max(1, Math.ceil(targetMs / Math.max(1, durationMs)))
}
