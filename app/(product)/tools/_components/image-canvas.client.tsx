"use client"

import { useEffect, useRef, useState } from "react"

import { dragFocus, type Focus, type Size } from "@/lib/tools/geometry"
import { cn } from "@/lib/utils"

import {
  loadImageFile,
  loadImageUrl,
  SAMPLE_IMAGE,
} from "./tool-controls.client"

/** Image state and canvas helpers shared by the framing tools. */

const CENTER: Focus = { x: 0.5, y: 0.5 }

/** The chosen image (a sample until there is one) and where it's framed. */
export function useToolImage() {
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [name, setName] = useState(SAMPLE_IMAGE.name)
  const [focus, setFocus] = useState<Focus>(CENTER)
  const [error, setError] = useState<string | null>(null)
  const chosen = useRef(false)

  useEffect(() => {
    loadImageUrl(SAMPLE_IMAGE.src)
      .then((sample) => {
        // A file picked while the sample was loading wins.
        if (!chosen.current) setImage(sample)
      })
      .catch((e: Error) => setError(e.message))
  }, [])

  const onFile = async (file: File) => {
    chosen.current = true
    setError(null)
    try {
      setImage(await loadImageFile(file))
      setName(file.name)
      setFocus(CENTER)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return { image, name, focus, setFocus, error, setError, onFile }
}

export const naturalSize = (image: HTMLImageElement): Size => ({
  width: image.naturalWidth,
  height: image.naturalHeight,
})

/**
 * A canvas the image is dragged around in, or moved with the arrow keys.
 * `draw` paints at the canvas's own size; `frame` is the shape it shows.
 */
export function FramedCanvas({
  image,
  frame,
  focus,
  onFocus,
  draw,
  label,
  className,
}: {
  image: HTMLImageElement | null
  frame: Size
  focus: Focus
  onFocus: (focus: Focus) => void
  draw: (ctx: CanvasRenderingContext2D, image: HTMLImageElement) => void
  label: string
  className?: string
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ x: number; y: number; focus: Focus } | null>(null)

  // Every render: whatever changed in the parent changes the picture.
  useEffect(() => {
    const render = () => {
      const el = canvas.current
      if (!el || !image || !el.clientWidth) return
      const width = Math.round(el.clientWidth * (window.devicePixelRatio || 1))
      el.width = width
      el.height = Math.round((width * frame.height) / frame.width)
      const ctx = el.getContext("2d")
      if (!ctx) return
      ctx.imageSmoothingQuality = "high"
      draw(ctx, image)
    }
    render()
    window.addEventListener("resize", render)
    return () => window.removeEventListener("resize", render)
  })

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={label}
      tabIndex={0}
      style={{ aspectRatio: `${frame.width} / ${frame.height}` }}
      className={cn(
        "block w-full cursor-grab touch-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action active:cursor-grabbing",
        className
      )}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        drag.current = { x: event.clientX, y: event.clientY, focus }
      }}
      onPointerMove={(event) => {
        const start = drag.current
        if (!start || !image) return
        onFocus(
          dragFocus(
            start.focus,
            event.clientX - start.x,
            event.clientY - start.y,
            naturalSize(image),
            frame,
            event.currentTarget.clientWidth
          )
        )
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      onKeyDown={(event) => {
        const step = event.shiftKey ? 0.1 : 0.02
        const move = {
          ArrowLeft: [-step, 0],
          ArrowRight: [step, 0],
          ArrowUp: [0, -step],
          ArrowDown: [0, step],
        }[event.key]
        if (!move) return
        event.preventDefault()
        const clamp = (n: number) => Math.min(1, Math.max(0, n))
        onFocus({ x: clamp(focus.x + move[0]), y: clamp(focus.y + move[1]) })
      }}
    />
  )
}

/** Saves a blob under `name`. */
export function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

/** Draws at full size and saves it as a file. */
export async function saveCanvas(
  size: Size,
  draw: (ctx: CanvasRenderingContext2D) => void,
  name: string,
  type: "image/jpeg" | "image/png"
) {
  const out = document.createElement("canvas")
  out.width = size.width
  out.height = size.height
  const ctx = out.getContext("2d")
  if (!ctx) throw new Error("Your browser couldn't create the picture.")
  ctx.imageSmoothingQuality = "high"
  draw(ctx)
  const blob = await new Promise<Blob | null>((resolve) =>
    out.toBlob(resolve, type, 0.92)
  )
  if (!blob) throw new Error("Your browser couldn't create the picture.")
  saveBlob(blob, name)
}
