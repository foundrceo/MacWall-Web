"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"

import {
  evenSize,
  gifDurationMs,
  gifPictures,
  loopsFor,
  parseGif,
  type Gif,
} from "@/lib/tools/gif"

import { saveBlob } from "./image-canvas.client"
import {
  fineText,
  inlineLink,
  primaryButton,
  secondaryButton,
  Segmented,
  toolPanel,
} from "./tool-controls.client"

/** Larger GIFs need more memory than a tab should take. */
const MAX_FILE_BYTES = 60 * 1024 * 1024
const MAX_SECONDS = 60
/** Two frames of the 30 fps recording. */
const LAST_DRAW_MS = 66
const MP4_TYPES = [
  "video/mp4;codecs=avc1.640028",
  "video/mp4;codecs=avc1.42E01E",
  "video/mp4",
]

const mp4Type = () =>
  typeof MediaRecorder === "undefined"
    ? null
    : (MP4_TYPES.find((type) => MediaRecorder.isTypeSupported(type)) ?? null)

const wait = (ms: number) => new Promise((r) => setTimeout(r, Math.max(0, ms)))

type Loaded = { gif: Gif; name: string }

/** Plays a GIF on a canvas and records it as an H.264 MP4, in the browser. */
export function GifToVideo() {
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [seconds, setSeconds] = useState<"5" | "10" | "20">("10")
  const [progress, setProgress] = useState<number | null>(null)
  const [result, setResult] = useState<{ blob: Blob; url: string } | null>(null)
  const [supported, setSupported] = useState(true)
  const canvas = useRef<HTMLCanvasElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const run = useRef(0)

  useEffect(() => {
    // Known only in the browser, after hydration.
    const frame = requestAnimationFrame(() => setSupported(mp4Type() !== null))
    const active = run
    return () => {
      cancelAnimationFrame(frame)
      active.current += 1
    }
  }, [])

  useEffect(() => {
    if (!result) return
    return () => URL.revokeObjectURL(result.url)
  }, [result])

  const animated = loaded ? loaded.gif.frames.length > 1 : true
  const loopMs = loaded ? gifDurationMs(loaded.gif) : 0
  const loops = loaded ? loopsFor(loopMs, Number(seconds) * 1000) : 1
  const clipMs = loopMs * loops

  const painter = (gif: Gif) => {
    const el = canvas.current
    const ctx = el?.getContext("2d")
    if (!el || !ctx) throw new Error("Your browser couldn't draw the GIF.")
    const size = evenSize(gif)
    el.width = size.width
    el.height = size.height
    const full = document.createElement("canvas")
    full.width = gif.width
    full.height = gif.height
    const layer = full.getContext("2d")
    if (!layer) throw new Error("Your browser couldn't draw the GIF.")
    return (rgba: Uint8ClampedArray<ArrayBuffer>) => {
      layer.putImageData(new ImageData(rgba, gif.width, gif.height), 0, 0)
      // Video has no transparency; clear parts turn black.
      ctx.fillStyle = "#000"
      ctx.fillRect(0, 0, el.width, el.height)
      ctx.drawImage(full, 0, 0)
    }
  }

  const onFile = async (file: File) => {
    run.current += 1
    setError(null)
    setResult(null)
    setProgress(null)
    try {
      if (file.size > MAX_FILE_BYTES)
        throw new Error("This GIF is over 60 MB. Try a smaller one.")
      const gif = parseGif(new Uint8Array(await file.arrayBuffer()))
      const { width, height } = evenSize(gif)
      if (width < 16 || height < 16) throw new Error("This GIF is too small.")
      if (gif.width * gif.height > 3840 * 2160)
        throw new Error("This GIF is larger than 4K. Try a smaller one.")
      if (gifDurationMs(gif) > MAX_SECONDS * 1000)
        throw new Error("This GIF is over a minute long. Try a shorter one.")
      setLoaded({ gif, name: file.name })
      const paint = painter(gif)
      for (const picture of gifPictures(gif)) {
        paint(picture.rgba)
        break
      }
    } catch (e) {
      setLoaded(null)
      setError((e as Error).message)
    }
  }

  const convert = async () => {
    const type = mp4Type()
    const el = canvas.current
    if (!loaded || !type || !el) return
    const id = (run.current += 1)
    const active = () => run.current === id
    setError(null)
    setResult(null)
    setProgress(0)
    let stream: MediaStream | null = null
    try {
      const paint = painter(loaded.gif)
      const pictures = () => gifPictures(loaded.gif)
      stream = el.captureStream(30)
      const recorder = new MediaRecorder(stream, {
        mimeType: type,
        videoBitsPerSecond: Math.min(
          20_000_000,
          Math.max(4_000_000, el.width * el.height * 8)
        ),
      })
      const parts: Blob[] = []
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) parts.push(event.data)
      }
      const stopped = new Promise<void>((resolve, reject) => {
        recorder.onstop = () => resolve()
        recorder.onerror = () =>
          reject(new Error("Your browser stopped the recording. Try again."))
      })
      paint(pictures().next().value!.rgba)
      recorder.start()
      const start = performance.now()
      let due = 0
      // Each frame is timed from the start, so small delays never add up.
      for (let loop = 0; loop < loops && active(); loop += 1) {
        for (const picture of pictures()) {
          if (!active()) break
          // Browsers slow the timers of a hidden tab, and the video with them.
          if (document.hidden)
            throw new Error(
              "The tab was hidden, so the video would play too slowly. Keep it in front and convert again."
            )
          paint(picture.rgba)
          due += picture.delayMs
          setProgress(Math.min(1, due / clipMs))
          if (due >= clipMs) {
            // The recorder drops the time after the last drawing, so the last
            // frame is drawn again just before the end.
            await wait(start + due - LAST_DRAW_MS - performance.now())
            paint(picture.rgba)
          }
          await wait(start + due - performance.now())
        }
      }
      recorder.stop()
      await stopped
      if (!active()) return
      const blob = new Blob(parts, { type: "video/mp4" })
      if (blob.size === 0)
        throw new Error("Your browser made an empty video. Try again.")
      setResult({ blob, url: URL.createObjectURL(blob) })
    } catch (e) {
      if (active()) setError((e as Error).message)
    } finally {
      stream?.getTracks().forEach((track) => track.stop())
      if (active()) setProgress(null)
    }
  }

  const busy = progress !== null
  const fileName = loaded
    ? `${loaded.name.replace(/\.gif$/i, "")}-wallpaper.mp4`
    : "wallpaper.mp4"

  return (
    <section aria-label="GIF to video converter" className={toolPanel}>
      <div
        onDragOver={(event) => {
          if (event.dataTransfer.types.includes("Files")) event.preventDefault()
        }}
        onDrop={(event) => {
          event.preventDefault()
          const file = event.dataTransfer.files[0]
          if (file && !busy) onFile(file)
        }}
        className="relative grid min-h-[16rem] place-items-center overflow-hidden rounded-media bg-paper squircle md:min-h-[24rem]"
      >
        <canvas
          ref={canvas}
          role="img"
          aria-label={loaded ? `First frame of ${loaded.name}` : "No GIF yet"}
          hidden={!loaded || result !== null}
          className="max-h-[32rem] w-full bg-black object-contain"
        />
        {result ? (
          <video
            src={result.url}
            autoPlay={
              !window.matchMedia("(prefers-reduced-motion: reduce)").matches
            }
            loop
            muted
            playsInline
            controls
            aria-label={`${fileName}, the converted video`}
            className="max-h-[32rem] w-full bg-black object-contain"
          />
        ) : null}
        {loaded ? null : (
          <p className="px-6 text-center text-[17px] leading-[1.47] tracking-[-0.022em] text-balance text-ink-soft">
            Drop an animated GIF here, or choose one.
          </p>
        )}
      </div>

      <p aria-live="polite" className={fineText}>
        {loaded
          ? `${loaded.name} · ${loaded.gif.width} × ${loaded.gif.height} · ${loaded.gif.frames.length} frames, ${(loopMs / 1000).toFixed(1)} s a loop. The video plays ${loops === 1 ? "one loop" : `${loops} loops`}, ${(clipMs / 1000).toFixed(1)} s in all, and takes that long to make.`
          : "Converting plays the GIF through once in real time. Keep this tab in front while it runs."}
      </p>

      <p role="status" className="sr-only">
        {busy
          ? "Converting. This takes as long as the video."
          : result
            ? "The MP4 is ready to download."
            : ""}
      </p>

      {animated ? null : (
        <p role="alert" className="text-[14px] text-red-700">
          This GIF has one frame, so there&apos;s nothing to loop. Use it as a
          picture instead.
        </p>
      )}
      {loaded && animated && loaded.gif.width < 1920 ? (
        <p className="rounded-tile-sm bg-paper px-4 py-3 text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-strong squircle">
          This GIF is {loaded.gif.width} pixels wide and a Mac screen is at
          least 2408, so it will look soft full screen. The video can&apos;t add
          detail the GIF doesn&apos;t have.
        </p>
      ) : null}
      {supported ? null : (
        <p role="alert" className="text-[14px] text-red-700">
          This browser can&apos;t record MP4. Open this page in Safari or a
          current version of Chrome.
        </p>
      )}
      {error ? (
        <p role="alert" className="text-[14px] text-red-700">
          {error}
        </p>
      ) : null}

      <div className="flex">
        <Segmented
          label="Shortest video length"
          value={seconds}
          onChange={(value) => {
            if (busy) return
            setSeconds(value)
            setResult(null)
          }}
          options={[
            { value: "5", label: "5 s" },
            { value: "10", label: "10 s" },
            { value: "20", label: "20 s" },
          ]}
        />
      </div>

      <div className="flex flex-wrap gap-3">
        {result ? (
          <button
            type="button"
            className={primaryButton}
            onClick={() => saveBlob(result.blob, fileName)}
          >
            Download MP4
          </button>
        ) : loaded ? (
          <button
            type="button"
            className={primaryButton}
            disabled={busy || !supported || !animated}
            onClick={convert}
          >
            {busy
              ? `Converting… ${Math.round((progress ?? 0) * 100)}%`
              : "Convert to MP4"}
          </button>
        ) : null}
        {busy ? (
          <button
            type="button"
            className={secondaryButton}
            onClick={() => {
              run.current += 1
              setProgress(null)
            }}
          >
            Cancel
          </button>
        ) : null}
        <button
          type="button"
          className={loaded ? secondaryButton : primaryButton}
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          {loaded ? "Choose another GIF" : "Choose a GIF"}
        </button>
        <input
          ref={input}
          type="file"
          accept="image/gif"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) onFile(file)
            event.target.value = ""
          }}
        />
      </div>

      <p className={fineText}>
        Next, add the MP4 to MacWall:{" "}
        <Link
          href="/docs/import-your-own-videos"
          prefetch={false}
          className={inlineLink}
        >
          how to import your own video
        </Link>
        .
      </p>
    </section>
  )
}
