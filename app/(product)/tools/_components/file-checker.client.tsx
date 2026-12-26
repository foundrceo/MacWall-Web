"use client"

import Link from "next/link"
import { useRef, useState } from "react"

import { displayResolutionLabel, macDisplays } from "@/lib/seo/mac-displays"
import {
  codecLabel,
  MEDIA_LABELS,
  readVideoInfo,
  sniffMedia,
  wallpaperFindings,
  type FileFacts,
} from "@/lib/tools/media-info"
import { cn } from "@/lib/utils"

import {
  fieldLabel,
  fineText,
  inlineLink,
  loadImageFile,
  primaryButton,
  SelectChevron,
  selectClass,
  toolPanel,
} from "./tool-controls.client"

type Checked = FileFacts & { name: string; bytes: number }

async function check(file: File): Promise<Checked> {
  const kind = sniffMedia(new Uint8Array(await file.slice(0, 64).arrayBuffer()))
  const video =
    kind === "mp4" || kind === "mov" ? await readVideoInfo(file) : null
  if (video && video.durationSeconds === null) {
    video.durationSeconds = await playerSeconds(file)
  }
  let width = video?.width ?? null
  let height = video?.height ?? null
  if (!video && !["mp4", "mov", "webm", "unknown"].includes(kind)) {
    // Some pictures (HEIC outside Safari) can't be opened: no size then.
    const image = await loadImageFile(file).catch(() => null)
    width = image?.naturalWidth ?? null
    height = image?.naturalHeight ?? null
    if (image) URL.revokeObjectURL(image.src)
  }
  return { kind, video, width, height, name: file.name, bytes: file.size }
}

/** The player's own reading, for headers that leave the length out. */
function playerSeconds(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const video = document.createElement("video")
    const done = (seconds: number | null) => {
      clearTimeout(timer)
      URL.revokeObjectURL(url)
      resolve(seconds)
    }
    const timer = setTimeout(() => done(null), 3000)
    video.preload = "metadata"
    video.onloadedmetadata = () =>
      done(Number.isFinite(video.duration) ? video.duration : null)
    video.onerror = () => done(null)
    video.src = url
  })
}

function sizeLabel(bytes: number): string {
  return bytes >= 1e6
    ? `${(bytes / 1e6).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1e3))} KB`
}

const TONES = {
  good: { mark: "✓", label: "Good", className: "bg-ink-strong text-white" },
  fix: { mark: "!", label: "Fix", className: "bg-action text-white" },
  note: {
    mark: "i",
    label: "Note",
    className: "bg-paper-sunk text-ink-strong",
  },
} as const

/** Reads a picture or video's header and says how it does as a wallpaper. */
export function FileChecker() {
  const current = macDisplays.filter((d) => d.current)
  const [displayId, setDisplayId] = useState(current[0].id)
  const [file, setFile] = useState<Checked | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [over, setOver] = useState(false)
  const [reading, setReading] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const latest = useRef(0)
  const display = macDisplays.find((d) => d.id === displayId) ?? current[0]

  const onFile = async (next: File) => {
    // A second file chosen while the first is being read wins.
    const id = (latest.current += 1)
    setError(null)
    setReading(true)
    const checked = await check(next).catch(() => null)
    if (latest.current !== id) return
    setReading(false)
    setFile(checked)
    if (!checked) setError("This file couldn't be read.")
  }

  const findings = file
    ? wallpaperFindings(file, {
        name: display.shortName,
        width: display.width,
        height: display.height,
      })
    : []
  const rows = file
    ? [
        ["Type", MEDIA_LABELS[file.kind]],
        [
          "Size",
          file.width ? `${file.width} × ${file.height}` : "Couldn't be read",
        ],
        ...(file.video
          ? [
              ["Codec", codecLabel(file.video.codec)],
              [
                "Length",
                file.video.durationSeconds
                  ? `${file.video.durationSeconds.toFixed(1)} s`
                  : "Not listed",
              ],
              [
                "Frame rate",
                file.video.fps
                  ? `${Math.round(file.video.fps)} fps`
                  : "Not listed",
              ],
              ["Sound", file.video.hasAudio ? "Yes" : "None"],
            ]
          : []),
        ["File size", sizeLabel(file.bytes)],
      ]
    : []

  return (
    <section aria-label="Wallpaper file checker" className={toolPanel}>
      <div className="flex flex-col gap-2">
        <label htmlFor="checker-mac" className={fieldLabel}>
          Mac
        </label>
        <div className="relative">
          <select
            id="checker-mac"
            value={displayId}
            onChange={(event) => setDisplayId(event.target.value)}
            className={selectClass}
          >
            {macDisplays.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}, {displayResolutionLabel(d)}
              </option>
            ))}
          </select>
          <SelectChevron />
        </div>
      </div>

      <div
        onDragOver={(event) => {
          if (!event.dataTransfer.types.includes("Files")) return
          event.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault()
          setOver(false)
          const dropped = event.dataTransfer.files[0]
          if (dropped) onFile(dropped)
        }}
        className={cn(
          "flex flex-col items-center gap-4 rounded-tile-sm bg-paper px-6 py-10 text-center transition-shadow duration-200 ease-apple squircle md:py-14",
          over && "ring-2 ring-action ring-inset"
        )}
      >
        <p className="max-w-[30rem] text-[17px] leading-[1.47] tracking-[-0.022em] text-balance text-ink-soft">
          {file ? file.name : "Drop a picture or video here, or choose one."}
        </p>
        <button
          type="button"
          className={primaryButton}
          disabled={reading}
          onClick={() => input.current?.click()}
        >
          {reading
            ? "Reading the file…"
            : file
              ? "Check another file"
              : "Choose a file"}
        </button>
        <input
          ref={input}
          type="file"
          accept="image/*,video/*,.mkv"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(event) => {
            const picked = event.target.files?.[0]
            if (picked) onFile(picked)
            event.target.value = ""
          }}
        />
      </div>

      {error ? (
        <p role="alert" className="text-[14px] text-red-700">
          {error}
        </p>
      ) : null}

      <div aria-live="polite" className="flex flex-col gap-5 empty:hidden">
        {file ? (
          <>
            <ul className="flex flex-col gap-3">
              {findings.map((finding) => {
                const tone = TONES[finding.tone]
                return (
                  <li key={finding.text} className="flex gap-3">
                    <span
                      aria-hidden
                      className={cn(
                        "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[12px] font-semibold",
                        tone.className
                      )}
                    >
                      {tone.mark}
                    </span>
                    <p className="text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-strong">
                      <span className="sr-only">{tone.label}: </span>
                      {finding.text}
                    </p>
                  </li>
                )
              })}
            </ul>
            <dl className="divide-y divide-line rounded-tile-sm bg-paper px-4 squircle sm:px-5">
              {rows.map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-baseline justify-between gap-4 py-3.5"
                >
                  <dt className="text-[14px] tracking-[-0.016em] text-ink-soft">
                    {label}
                  </dt>
                  <dd className="text-right text-[17px] font-semibold tracking-[-0.022em] tabular-nums">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </>
        ) : null}
      </div>

      <p className={fineText}>
        Pictures too small or the wrong shape can go through the{" "}
        <Link
          href="/tools/wallpaper-resizer"
          prefetch={false}
          className={inlineLink}
        >
          wallpaper resizer
        </Link>
        . An animated GIF can become a video with the{" "}
        <Link
          href="/tools/gif-to-video-wallpaper"
          prefetch={false}
          className={inlineLink}
        >
          GIF converter
        </Link>
        .
      </p>
    </section>
  )
}
