// Copy of MacWall-App supabase/functions/approve-community-upload/has_audio.ts
// (keep the two in step). Used by approveCommunityUpload (lib/admin/uploads.ts)
// and tested by tests/has-audio.test.mjs. No imports, so tests load it whole.
//
// `wallpapers.has_audio` for a new catalog wallpaper (ROADMAP C1), read from
// the video's MP4/QuickTime sample tables: no decoding, a few small range
// reads. A track alone doesn't count: some clips carry an AAC track that is
// digital silence (-91 dB, ~2.3 kbps), so a lossy track's very low average
// bitrate proves silence. A higher bitrate doesn't prove sound (a constant-
// bitrate encoder pads silence to its full rate), so those, and formats with
// no usable bitrate (LPCM, ALAC, WebM, fragmented MP4), give null and the
// owner's backfill script (ffmpeg volumedetect,
// `scripts/catalog/has-audio-backfill.py --only-unknown`) decides them.
// Tested by MacWall-App `scripts/test-has-audio.sh` too.

/** Lossy audio formats whose bitrate tells silence apart. */
const LOSSY_AUDIO_FORMATS = new Set(["mp4a", "ac-3", "ec-3", "Opus", ".mp3"])
/** Below this average bitrate a lossy track is digital silence (speech starts around 16 kbps). */
export const SILENT_AUDIO_MAX_BPS = 8_000
/** A moov this large means something odd; leave has_audio unknown. */
const MAX_MOOV_BYTES = 32 * 1024 * 1024

/** Bytes `[start, endInclusive]` of the file and its total size when known. */
export type RangeReader = (
  start: number,
  endInclusive: number
) => Promise<{ bytes: Uint8Array; total: number | null }>

type Box = { type: string; start: number; end: number }

function u32(b: Uint8Array, at: number): number {
  return (
    ((b[at] << 24) >>> 0) + (b[at + 1] << 16) + (b[at + 2] << 8) + b[at + 3]
  )
}

function u64(b: Uint8Array, at: number): number {
  return u32(b, at) * 2 ** 32 + u32(b, at + 4)
}

function fourcc(b: Uint8Array, at: number): string {
  return String.fromCharCode(b[at], b[at + 1], b[at + 2], b[at + 3])
}

/** Child boxes of `[start, end)`; each box's `start`/`end` bound its payload. */
function boxes(b: Uint8Array, start: number, end: number): Box[] {
  const out: Box[] = []
  let at = start
  while (at + 8 <= end) {
    let size = u32(b, at)
    const type = fourcc(b, at + 4)
    let header = 8
    if (size === 1) {
      if (at + 16 > end) break
      size = u64(b, at + 8)
      header = 16
    } else if (size === 0) {
      size = end - at
    }
    if (size < header || at + size > end) break
    out.push({ type, start: at + header, end: at + size })
    at += size
  }
  return out
}

function child(
  b: Uint8Array,
  parent: Box | undefined,
  type: string
): Box | undefined {
  return parent
    ? boxes(b, parent.start, parent.end).find((box) => box.type === type)
    : undefined
}

/** One track: true audible, false silent, null can't tell, "other" not audio. */
function trackVerdict(b: Uint8Array, trak: Box): boolean | null | "other" {
  const mdia = child(b, trak, "mdia")
  const hdlr = child(b, mdia, "hdlr")
  if (!hdlr || hdlr.end - hdlr.start < 12) return null
  if (fourcc(b, hdlr.start + 8) !== "soun") return "other"

  const mdhd = child(b, mdia, "mdhd")
  const stbl = child(b, child(b, mdia, "minf"), "stbl")
  const stsd = child(b, stbl, "stsd")
  const stsz = child(b, stbl, "stsz")
  if (
    !mdhd ||
    !stsd ||
    !stsz ||
    stsd.end - stsd.start < 16 ||
    stsz.end - stsz.start < 12
  )
    return null

  const version = b[mdhd.start]
  const timescale =
    version === 1 ? u32(b, mdhd.start + 20) : u32(b, mdhd.start + 12)
  const duration =
    version === 1 ? u64(b, mdhd.start + 24) : u32(b, mdhd.start + 16)
  const seconds = timescale > 0 ? duration / timescale : 0
  if (!(seconds > 0)) return null

  // stsd: version/flags, entry count, then the first entry's size and format.
  const format = fourcc(b, stsd.start + 12)
  if (!LOSSY_AUDIO_FORMATS.has(format)) return null

  const sampleSize = u32(b, stsz.start + 4)
  const sampleCount = u32(b, stsz.start + 8)
  if (sampleCount === 0) return null // fragmented: sizes live in moof boxes
  let bytes = sampleSize * sampleCount
  if (sampleSize === 0) {
    if (stsz.start + 12 + sampleCount * 4 > stsz.end) return null
    bytes = 0
    for (let i = 0; i < sampleCount; i++)
      bytes += u32(b, stsz.start + 12 + i * 4)
  }
  // Silent for sure, or unknown: never "has sound" from a bitrate alone.
  return (bytes * 8) / seconds < SILENT_AUDIO_MAX_BPS ? false : null
}

/** Audible / silent / unknown from a whole `moov` box (header included). */
export function hasAudioFromMoov(moovBytes: Uint8Array): boolean | null {
  const [moov] = boxes(moovBytes, 0, moovBytes.byteLength)
  if (moov?.type !== "moov") return null
  let sawUnknown = false
  for (const trak of boxes(moovBytes, moov.start, moov.end).filter(
    (box) => box.type === "trak"
  )) {
    const verdict = trackVerdict(moovBytes, trak)
    if (verdict === true) return true
    if (verdict === null) sawUnknown = true
  }
  return sawUnknown ? null : false // no audio track, or only silent ones
}

/** Finds `moov` among the top-level boxes (ftyp, free, mdat, moov…) and judges it. */
export async function probeHasAudio(
  read: RangeReader
): Promise<boolean | null> {
  const head = await read(0, 65_535)
  const total = head.total ?? head.bytes.byteLength
  let at = 0
  for (let step = 0; step < 32 && at + 8 <= total; step++) {
    const header =
      at + 16 <= head.bytes.byteLength
        ? head.bytes.subarray(at, at + 16)
        : (await read(at, Math.min(at + 15, total - 1))).bytes
    if (header.byteLength < 8) return null
    let size = u32(header, 0)
    const type = fourcc(header, 4)
    if (size === 1) {
      if (header.byteLength < 16) return null
      size = u64(header, 8)
    } else if (size === 0) {
      size = total - at
    }
    if (size < 8) return null
    if (type === "moov") {
      if (size > MAX_MOOV_BYTES) return null
      const moov =
        at + size <= head.bytes.byteLength
          ? head.bytes.subarray(at, at + size)
          : (await read(at, at + size - 1)).bytes
      return hasAudioFromMoov(moov)
    }
    at += size
  }
  return null
}
