/**
 * Reads duration and pixel size from an ISO BMFF file (MP4, MOV, M4V)
 * and dimensions from a JPEG, without decoding the picture.
 */

export type ProbedVideo = {
  durationSeconds: number
  width: number
  height: number
}

const CONTAINERS = new Set(["moov", "trak", "mdia", "minf", "stbl", "edts"])

function u32(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] << 24) >>> 0) +
    ((bytes[offset + 1] << 16) >>> 0) +
    ((bytes[offset + 2] << 8) >>> 0) +
    bytes[offset + 3]
  )
}

function u64(bytes: Uint8Array, offset: number): number {
  const high = u32(bytes, offset)
  const low = u32(bytes, offset + 4)
  return high * 0x100000000 + low
}

function fourcc(bytes: Uint8Array, offset: number): string {
  return String.fromCharCode(
    bytes[offset],
    bytes[offset + 1],
    bytes[offset + 2],
    bytes[offset + 3]
  )
}

function fixed16(bytes: Uint8Array, offset: number): number {
  return u32(bytes, offset) / 65536
}

type Box = { type: string; start: number; header: number; end: number }

function readBox(bytes: Uint8Array, offset: number): Box | null {
  if (offset + 8 > bytes.length) return null
  let size = u32(bytes, offset)
  const type = fourcc(bytes, offset + 4)
  let header = 8
  if (size === 1) {
    if (offset + 16 > bytes.length) return null
    size = u64(bytes, offset + 8)
    header = 16
  }
  if (size === 0) size = bytes.length - offset
  if (!Number.isFinite(size) || size < header) return null
  const end = offset + size
  if (end > bytes.length) return null
  return { type, start: offset, header, end }
}

function parseMvhd(bytes: Uint8Array, box: Box): number | null {
  const body = box.start + box.header
  if (body >= bytes.length) return null
  const version = bytes[body]
  const timescaleAt = body + (version === 1 ? 20 : 12)
  const durationAt = timescaleAt + 4
  const durationBytes = version === 1 ? 8 : 4
  if (durationAt + durationBytes > box.end) return null
  const timescale = u32(bytes, timescaleAt)
  if (timescale <= 0) return null
  const duration =
    version === 1 ? u64(bytes, durationAt) : u32(bytes, durationAt)
  if (duration <= 0) return null
  return duration / timescale
}

function parseTkhd(
  bytes: Uint8Array,
  box: Box
): { width: number; height: number } | null {
  const body = box.start + box.header
  if (body >= bytes.length) return null
  const version = bytes[body]
  const widthAt = body + (version === 1 ? 88 : 76)
  if (widthAt + 8 > box.end) return null
  const width = Math.round(fixed16(bytes, widthAt))
  const height = Math.round(fixed16(bytes, widthAt + 4))
  if (width <= 0 || height <= 0) return null
  return { width, height }
}

function walk(
  bytes: Uint8Array,
  start: number,
  end: number,
  found: { duration: number | null; width: number; height: number }
) {
  let offset = start
  while (offset + 8 <= end) {
    const box = readBox(bytes, offset)
    if (!box || box.end <= offset) break
    if (box.type === "mvhd" && found.duration === null) {
      found.duration = parseMvhd(bytes, box)
    } else if (box.type === "tkhd") {
      const size = parseTkhd(bytes, box)
      if (size && size.width * size.height > found.width * found.height) {
        found.width = size.width
        found.height = size.height
      }
    } else if (CONTAINERS.has(box.type)) {
      walk(bytes, box.start + box.header, box.end, found)
    }
    offset = box.end
  }
}

/** Parse a buffer that contains a complete moov atom, or a whole file. */
export function probeIsoBmffBuffer(bytes: Uint8Array): ProbedVideo | null {
  if (bytes.length < 16) return null
  if (fourcc(bytes, 4) !== "ftyp" && fourcc(bytes, 4) !== "moov") return null
  const found = { duration: null as number | null, width: 0, height: 0 }
  walk(bytes, 0, bytes.length, found)
  if (found.duration === null || found.width <= 0 || found.height <= 0)
    return null
  return {
    durationSeconds: found.duration,
    width: found.width,
    height: found.height,
  }
}

/**
 * Locate moov from box headers, then parse just that atom.
 * `read` is inclusive on the end byte, matching HTTP Range.
 */
export async function probeIsoBmff(
  fileSize: number,
  read: (start: number, endInclusive: number) => Promise<Uint8Array>
): Promise<ProbedVideo | null> {
  if (!Number.isFinite(fileSize) || fileSize < 16) return null
  let offset = 0
  while (offset + 8 <= fileSize) {
    const header = await read(offset, Math.min(fileSize - 1, offset + 15))
    if (header.length < 8) return null
    let size = u32(header, 0)
    const type = fourcc(header, 4)
    let headerLen = 8
    if (size === 1) {
      if (header.length < 16) return null
      size = u64(header, 8)
      headerLen = 16
    }
    if (size === 0) size = fileSize - offset
    if (
      !Number.isFinite(size) ||
      size < headerLen ||
      offset + size > fileSize + 1
    ) {
      return null
    }
    if (type === "moov") {
      if (size > 8 * 1024 * 1024) return null
      const atom = await read(offset, offset + size - 1)
      if (atom.length < size) return null
      const found = { duration: null as number | null, width: 0, height: 0 }
      walk(atom, 0, atom.length, found)
      if (found.duration === null || found.width <= 0 || found.height <= 0)
        return null
      return {
        durationSeconds: found.duration,
        width: found.width,
        height: found.height,
      }
    }
    offset += size
  }
  return null
}

export function looksLikeIsoBmff(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 8 &&
    (fourcc(bytes, 4) === "ftyp" || fourcc(bytes, 4) === "moov")
  )
}

/** SOF dimensions. Returns null when the buffer is not a JPEG. */
export function probeJpeg(
  bytes: Uint8Array
): { width: number; height: number } | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null
  let offset = 2
  while (offset + 4 < bytes.length) {
    if (bytes[offset] !== 0xff) return null
    const marker = bytes[offset + 1]
    if (
      marker === 0xd8 ||
      marker === 0x01 ||
      (marker >= 0xd0 && marker <= 0xd9)
    ) {
      offset += 2
      continue
    }
    if (offset + 4 > bytes.length) return null
    const length = (bytes[offset + 2] << 8) + bytes[offset + 3]
    if (length < 2 || offset + 2 + length > bytes.length) return null
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      if (length < 7) return null
      const height = (bytes[offset + 5] << 8) + bytes[offset + 6]
      const width = (bytes[offset + 7] << 8) + bytes[offset + 8]
      if (width <= 0 || height <= 0) return null
      return { width, height }
    }
    offset += 2 + length
  }
  return null
}
