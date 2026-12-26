/**
 * Reads what a wallpaper file is from its own bytes: the type from its
 * signature, and for MP4 and MOV the picture size, codec, length and frame
 * rate from the movie header. No DOM, so tests load it.
 */

export type MediaKind =
  | "jpeg"
  | "png"
  | "gif"
  | "webp"
  | "heic"
  | "avif"
  | "tiff"
  | "mp4"
  | "mov"
  | "webm"
  | "unknown"

export const MEDIA_LABELS: Record<MediaKind, string> = {
  jpeg: "JPEG picture",
  png: "PNG picture",
  gif: "GIF",
  webp: "WebP picture",
  heic: "HEIC picture",
  avif: "AVIF picture",
  tiff: "TIFF picture",
  mp4: "MP4 video",
  mov: "MOV video",
  webm: "WebM or MKV video",
  unknown: "Unknown file",
}

const text = (bytes: Uint8Array, from: number, to: number) =>
  String.fromCharCode(...bytes.subarray(from, to))

/** The file's real type, whatever its extension says. Give it 64 bytes. */
export function sniffMedia(head: Uint8Array): MediaKind {
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return "jpeg"
  if (head[0] === 0x89 && text(head, 1, 4) === "PNG") return "png"
  if (text(head, 0, 4) === "GIF8") return "gif"
  if (text(head, 0, 4) === "RIFF" && text(head, 8, 12) === "WEBP") return "webp"
  if (["II*\0", "MM\0*"].includes(text(head, 0, 4))) return "tiff"
  if (
    head[0] === 0x1a &&
    head[1] === 0x45 &&
    head[2] === 0xdf &&
    head[3] === 0xa3
  )
    return "webm"
  const box = text(head, 4, 8)
  if (box === "ftyp") {
    const brand = text(head, 8, 12)
    // The main brand can be a general one; the compatible brands say more.
    const size = new DataView(head.buffer, head.byteOffset).getUint32(0)
    const brands = [brand]
    for (let at = 16; at + 4 <= Math.min(size, head.length); at += 4) {
      brands.push(text(head, at, at + 4))
    }
    if (brands.some((b) => b === "avif" || b === "avis")) return "avif"
    if (/^(hei[cxms]|hev[cxms]|mif1|msf1)$/.test(brand)) return "heic"
    return brand === "qt  " ? "mov" : "mp4"
  }
  // Older QuickTime files start straight with one of these.
  if (["moov", "mdat", "wide", "free", "skip"].includes(box)) return "mov"
  return "unknown"
}

export type VideoInfo = {
  width: number
  height: number
  /** Four-letter sample type, e.g. "hvc1". */
  codec: string
  durationSeconds: number | null
  fps: number | null
  hasAudio: boolean
}

const CODEC_LABELS: Record<string, string> = {
  avc1: "H.264",
  avc3: "H.264",
  hvc1: "HEVC (H.265)",
  hev1: "HEVC (H.265)",
  dvh1: "HEVC (Dolby Vision)",
  dvhe: "HEVC (Dolby Vision)",
  av01: "AV1",
  vp08: "VP8",
  vp09: "VP9",
  apch: "ProRes 422 HQ",
  apcn: "ProRes 422",
  apcs: "ProRes 422 LT",
  apco: "ProRes 422 Proxy",
  ap4h: "ProRes 4444",
  ap4x: "ProRes 4444 XQ",
  mp4v: "MPEG-4 Part 2",
}

export function codecLabel(codec: string): string {
  return CODEC_LABELS[codec] ?? codec.trim()
}

type Box = { type: string; start: number; end: number }

function boxes(view: DataView, start: number, end: number): Box[] {
  const found: Box[] = []
  let at = start
  while (at + 8 <= end) {
    let size = view.getUint32(at)
    let header = 8
    if (size === 1 && at + 16 <= end) {
      size = Number(view.getBigUint64(at + 8))
      header = 16
    } else if (size === 0) size = end - at
    if (size < header || at + size > end) break
    const type = String.fromCharCode(
      view.getUint8(at + 4),
      view.getUint8(at + 5),
      view.getUint8(at + 6),
      view.getUint8(at + 7)
    )
    found.push({ type, start: at + header, end: at + size })
    at += size
  }
  return found
}

function child(view: DataView, parent: Box, ...path: string[]): Box | null {
  let box: Box | undefined = parent
  for (const type of path) {
    box = boxes(view, box.start, box.end).find((entry) => entry.type === type)
    if (!box) return null
  }
  return box
}

/** Time scale and length of an `mvhd`/`mdhd` box. */
function timing(view: DataView, box: Box): { scale: number; ticks: number } {
  const long = view.getUint8(box.start) === 1
  return {
    scale: view.getUint32(box.start + (long ? 20 : 12)),
    ticks: long
      ? Number(view.getBigUint64(box.start + 24))
      : view.getUint32(box.start + 16),
  }
}

/** The first video track of a `moov` box's contents; null when there's none. */
export function parseMoov(moov: Uint8Array): VideoInfo | null {
  const view = new DataView(moov.buffer, moov.byteOffset, moov.byteLength)
  const root: Box = { type: "moov", start: 0, end: moov.byteLength }
  try {
    let video: VideoInfo | null = null
    let hasAudio = false
    // With `mvex` the clip comes in pieces, as browsers record it, and this
    // header describes at most the first one: its length would be wrong.
    const inPieces = Boolean(child(view, root, "mvex"))
    for (const track of boxes(view, 0, root.end)) {
      if (track.type !== "trak") continue
      const handler = child(view, track, "mdia", "hdlr")
      if (!handler) continue
      const kind = text(moov, handler.start + 8, handler.start + 12)
      if (kind === "soun") hasAudio = true
      if (kind !== "vide" || video) continue

      const table = child(view, track, "mdia", "minf", "stbl")
      const description = table && child(view, table, "stsd")
      if (!table || !description) continue
      const entry = description.start + 8
      const clock = child(view, track, "mdia", "mdhd")
      const time = clock ? timing(view, clock) : null
      const seconds =
        !inPieces && time && time.scale > 0 && time.ticks > 0
          ? time.ticks / time.scale
          : null

      let frames = 0
      const counts = child(view, table, "stts")
      if (counts) {
        const entries = view.getUint32(counts.start + 4)
        for (let i = 0; i < entries; i += 1) {
          const at = counts.start + 8 + i * 8
          if (at + 8 > counts.end) break
          frames += view.getUint32(at)
        }
      }
      const header = child(view, track, "tkhd")
      const matrixAt =
        header && header.start + (view.getUint8(header.start) === 1 ? 52 : 40)
      video = {
        codec: text(moov, entry + 4, entry + 8),
        ...displaySize(
          {
            width: view.getUint16(entry + 32),
            height: view.getUint16(entry + 34),
          },
          matrixAt
            ? { a: view.getInt32(matrixAt), b: view.getInt32(matrixAt + 4) }
            : { a: 1, b: 0 }
        ),
        durationSeconds: seconds,
        fps: seconds && frames > 1 ? frames / seconds : null,
        hasAudio: false,
      }
    }
    return video && { ...video, hasAudio }
  } catch {
    // A box that points outside the file.
    return null
  }
}

/**
 * The size a track shows at. Phones store portrait video sideways with a
 * matrix that turns it, so a quarter turn swaps the sides.
 */
export function displaySize(
  coded: { width: number; height: number },
  matrix: { a: number; b: number }
): { width: number; height: number } {
  return Math.abs(matrix.b) > Math.abs(matrix.a)
    ? { width: coded.height, height: coded.width }
    : { width: coded.width, height: coded.height }
}

type FileLike = {
  size: number
  slice(start: number, end: number): { arrayBuffer(): Promise<ArrayBuffer> }
}

/** Movie headers are kilobytes; one bigger than this isn't a real one. */
const MAX_MOOV_BYTES = 64 * 1024 * 1024

/** Finds `moov` by hopping over the boxes, so a large video isn't read whole. */
export async function readVideoInfo(file: FileLike): Promise<VideoInfo | null> {
  let at = 0
  // A file has a handful of top-level boxes; fragmented ones have more.
  for (let hop = 0; hop < 4096 && at + 8 <= file.size; hop += 1) {
    const head = new DataView(await file.slice(at, at + 16).arrayBuffer())
    let size = head.getUint32(0)
    let header = 8
    if (size === 1 && head.byteLength >= 16) {
      size = Number(head.getBigUint64(8))
      header = 16
    } else if (size === 0) size = file.size - at
    if (size < header) return null
    const isMoov = head.getUint32(4) === 0x6d6f6f76
    if (isMoov) {
      if (size > MAX_MOOV_BYTES) return null
      return parseMoov(
        new Uint8Array(await file.slice(at + header, at + size).arrayBuffer())
      )
    }
    at += size
  }
  return null
}

export type FileFacts = {
  kind: MediaKind
  width: number | null
  height: number | null
  video: VideoInfo | null
}

export type Finding = { tone: "good" | "fix" | "note"; text: string }

const PICTURES: readonly MediaKind[] = [
  "jpeg",
  "png",
  "heic",
  "webp",
  "avif",
  "tiff",
]
const HARDWARE_CODECS = /^(avc1|hvc1)$/
const CONVERTED_CODECS = /^(ap4[hx]|apc[hnso]|av01|vp09)$/

/**
 * What the file means as a wallpaper on a screen of `screen` pixels. Import
 * rules are the ones in /docs/import-your-own-videos.
 */
export function wallpaperFindings(
  facts: FileFacts,
  screen: { name: string; width: number; height: number }
): Finding[] {
  const { kind, video, width, height } = facts
  const findings: Finding[] = []
  const size = `${screen.width} × ${screen.height}`

  if (kind === "unknown") {
    return [
      {
        tone: "fix",
        text: "This doesn't look like a picture or video file. If it plays elsewhere, export it as MP4 or JPEG and check again.",
      },
    ]
  }
  if (kind === "webm") {
    return [
      {
        tone: "fix",
        text: "MacWall imports MP4, MOV and M4V, not WebM or MKV. Convert the clip to MP4 with H.264 or HEVC first.",
      },
    ]
  }
  if (kind === "gif") {
    findings.push({
      tone: "fix",
      text: "macOS and MacWall treat a GIF as a still picture. Convert it to MP4 to keep the motion.",
    })
  } else if (PICTURES.includes(kind)) {
    findings.push({
      tone: "good",
      text: "A still picture. Set it in System Settings → Wallpaper → Add Photo.",
    })
  } else if (!video) {
    findings.push({
      tone: "fix",
      text: "No video track could be read. The file may be cut short; export it again.",
    })
  } else if (HARDWARE_CODECS.test(video.codec)) {
    findings.push({
      tone: "good",
      text: `${codecLabel(video.codec)} in ${kind.toUpperCase()}: MacWall plays it as it is, on Apple's media hardware.`,
    })
  } else if (video.codec === "hev1" || video.codec === "avc3") {
    // The same video under the label Apple's player doesn't take.
    const [name, tag] =
      video.codec === "hev1" ? ["HEVC", "hvc1"] : ["H.264", "avc1"]
    findings.push({
      tone: "fix",
      text: `This ${name} file is labelled ${video.codec}, which Apple's player may refuse. Export it again as ${name} with the ${tag} label.`,
    })
  } else if (CONVERTED_CODECS.test(video.codec)) {
    findings.push({
      tone: "note",
      text: `${codecLabel(video.codec)}: export H.264 or HEVC if you can. MacWall converts this when you set it, which takes a while.`,
    })
  } else {
    findings.push({
      tone: "fix",
      text: `${codecLabel(video.codec)} isn't on MacWall's list. Export the clip as H.264 or HEVC.`,
    })
  }

  if (width && height) {
    if (height > width) {
      findings.push({
        tone: "fix",
        text: "It's portrait. Filling a Mac screen keeps only a wide band across the middle.",
      })
    }
    const scale = Math.max(screen.width / width, screen.height / height)
    if (scale > 1.05) {
      findings.push({
        tone: "fix",
        text: `Smaller than the ${screen.name} screen (${size}), so it's enlarged ${scale.toFixed(1)}× and looks softer.`,
      })
    } else {
      findings.push({
        tone: "good",
        text: `Large enough to stay sharp on the ${screen.name} screen (${size}).`,
      })
    }
    if (video && scale < 0.6) {
      findings.push({
        tone: "note",
        text: "Much larger than this screen. A smaller export looks the same here and takes less work to play.",
      })
    }
  }

  if (video?.fps && video.fps > 31) {
    findings.push({
      tone: "note",
      text: `${Math.round(video.fps)} frames a second. 24 to 30 is enough for a wallpaper and takes less power.`,
    })
  }
  if (video?.durationSeconds && video.durationSeconds > 60) {
    findings.push({
      tone: "note",
      text: "Over a minute long. A clean 5 to 30 second loop is smaller, and the repeat is easier to hide.",
    })
  }
  // What needs doing comes before what is fine.
  const order = { fix: 0, good: 1, note: 2 }
  return findings.sort((a, b) => order[a.tone] - order[b.tone])
}
