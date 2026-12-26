"use client"

import { useEffect, useRef, useState } from "react"

import { displayResolutionLabel, macDisplays } from "@/lib/seo/mac-displays"
import {
  cellAt,
  COLLAGE_MAX,
  COLLAGE_MIN,
  collageCells,
  type CollageLayout,
} from "@/lib/tools/collage"
import {
  coverCrop,
  dragFocus,
  notchStripHeight,
  type Focus,
} from "@/lib/tools/geometry"
import { cn } from "@/lib/utils"

import { naturalSize, saveCanvas } from "./image-canvas.client"
import {
  ChooseImageButton,
  fieldLabel,
  fineText,
  ImageDropTarget,
  inlineLink,
  loadImageFile,
  primaryButton,
  Segmented,
  SelectChevron,
  selectClass,
  toolPanel,
} from "./tool-controls.client"

type Photo = { id: number; name: string; image: HTMLImageElement; focus: Focus }

/** Space between photos, as a share of the screen's width. */
const GAPS = { none: 0, thin: 0.005, wide: 0.012 } as const
const BACKGROUNDS = { white: "#fff", black: "#000" } as const

const clamp = (n: number) => Math.min(1, Math.max(0, n))

/** Puts two to nine photos on one wallpaper at a Mac's exact size. */
export function CollageMaker() {
  const [displayId, setDisplayId] = useState(macDisplays[0].id)
  const [photos, setPhotos] = useState<Photo[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [layout, setLayout] = useState<CollageLayout>("even")
  const [gap, setGap] = useState<keyof typeof GAPS>("thin")
  const [background, setBackground] =
    useState<keyof typeof BACKGROUNDS>("white")
  const [problems, setProblems] = useState<string[]>([])
  const [status, setStatus] = useState("")
  const [busy, setBusy] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ x: number; y: number; focus: Focus } | null>(null)
  const nextId = useRef(1)
  const held = useRef<Photo[]>([])

  const display = macDisplays.find((d) => d.id === displayId) ?? macDisplays[0]
  const cells = collageCells({
    width: display.width,
    height: display.height,
    top: notchStripHeight(display),
    gap: Math.round(display.width * GAPS[gap]),
    count: photos.length,
    layout,
  })
  const selectedIndex = photos.findIndex((photo) => photo.id === selected)

  const paint = (ctx: CanvasRenderingContext2D) => {
    const scale = ctx.canvas.width / display.width
    ctx.fillStyle = BACKGROUNDS[background]
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
    cells.forEach((cell, i) => {
      const { image, focus } = photos[i]
      const crop = coverCrop(naturalSize(image), cell, focus)
      ctx.drawImage(
        image,
        crop.x,
        crop.y,
        crop.width,
        crop.height,
        cell.x * scale,
        cell.y * scale,
        cell.width * scale,
        cell.height * scale
      )
    })
  }

  // Every render: any control changes the picture.
  useEffect(() => {
    const render = () => {
      const el = canvas.current
      if (!el?.clientWidth) return
      el.width = Math.round(el.clientWidth * (window.devicePixelRatio || 1))
      el.height = Math.round((el.width * display.height) / display.width)
      const ctx = el.getContext("2d")
      if (!ctx) return
      ctx.imageSmoothingQuality = "high"
      paint(ctx)
      const cell = cells[selectedIndex]
      if (!cell || photos.length < 2) return
      // The preview only: which photo the arrow keys move.
      const scale = el.width / display.width
      const line = 3 * (window.devicePixelRatio || 1)
      ctx.lineWidth = line
      ctx.strokeStyle = getComputedStyle(el).getPropertyValue("--color-action")
      ctx.strokeRect(
        cell.x * scale + line / 2,
        cell.y * scale + line / 2,
        cell.width * scale - line,
        cell.height * scale - line
      )
    }
    render()
    window.addEventListener("resize", render)
    return () => window.removeEventListener("resize", render)
  })

  // Lets go of the pictures' memory on leaving the page.
  useEffect(() => {
    held.current = photos
  }, [photos])
  useEffect(
    () => () => {
      for (const photo of held.current) URL.revokeObjectURL(photo.image.src)
    },
    []
  )

  const addPhotos = async (files: File[]) => {
    const issues: string[] = []
    const added: Photo[] = []
    for (const file of files) {
      try {
        added.push({
          id: nextId.current++,
          name: file.name,
          image: await loadImageFile(file),
          focus: { x: 0.5, y: 0.5 },
        })
      } catch {
        issues.push(`${file.name} couldn't be opened.`)
      }
    }
    const room = COLLAGE_MAX - held.current.length
    for (const extra of added.slice(room)) URL.revokeObjectURL(extra.image.src)
    if (added.length > room)
      issues.push("A collage holds nine photos. The rest weren't added.")
    const kept = added.slice(0, room)
    setPhotos((now) => [...now, ...kept].slice(0, COLLAGE_MAX))
    if (kept.length) {
      setSelected(kept[0].id)
      setStatus(
        `${kept.length} ${kept.length === 1 ? "photo" : "photos"} added.`
      )
    }
    setProblems(issues)
  }

  const move = (index: number, by: -1 | 1) => {
    const next = [...photos]
    const [photo] = next.splice(index, 1)
    next.splice(index + by, 0, photo)
    setPhotos(next)
    setSelected(photo.id)
    setStatus(`${photo.name} is now photo ${index + by + 1}.`)
  }

  const remove = (index: number) => {
    const photo = photos[index]
    URL.revokeObjectURL(photo.image.src)
    setPhotos(photos.filter((other) => other.id !== photo.id))
    setStatus(`${photo.name} removed.`)
  }

  const setFocus = (index: number, focus: Focus) =>
    setPhotos(
      photos.map((photo, i) => (i === index ? { ...photo, focus } : photo))
    )

  const download = async () => {
    setBusy(true)
    setProblems([])
    try {
      await saveCanvas(
        display,
        paint,
        `collage-wallpaper-${display.width}x${display.height}.jpg`,
        "image/jpeg"
      )
    } catch (e) {
      setProblems([(e as Error).message])
    }
    setBusy(false)
  }

  const soft = photos.flatMap((photo, i) => {
    const crop = coverCrop(naturalSize(photo.image), cells[i], photo.focus)
    const upscale = cells[i].width / crop.width
    return upscale > 1.05 ? [{ name: photo.name, upscale }] : []
  })

  return (
    <section aria-label="Wallpaper collage maker" className={toolPanel}>
      <div className="flex flex-col gap-2">
        <label htmlFor="collage-mac" className={fieldLabel}>
          Mac
        </label>
        <div className="relative">
          <select
            id="collage-mac"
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

      <ImageDropTarget onFiles={addPhotos} hint="Drop to add these photos">
        {photos.length ? (
          <canvas
            ref={canvas}
            role="img"
            aria-label={`Collage of ${photos.length} ${photos.length === 1 ? "photo" : "photos"} for ${display.name}`}
            tabIndex={0}
            style={{ aspectRatio: `${display.width} / ${display.height}` }}
            className="block w-full cursor-grab touch-none rounded-media squircle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action active:cursor-grabbing"
            onPointerDown={(event) => {
              const box = event.currentTarget.getBoundingClientRect()
              const scale = display.width / box.width
              const index = cellAt(
                {
                  x: (event.clientX - box.left) * scale,
                  y: (event.clientY - box.top) * scale,
                },
                cells
              )
              if (index === null) return
              event.currentTarget.setPointerCapture(event.pointerId)
              setSelected(photos[index].id)
              drag.current = {
                x: event.clientX,
                y: event.clientY,
                focus: photos[index].focus,
              }
            }}
            onPointerMove={(event) => {
              const start = drag.current
              const cell = cells[selectedIndex]
              if (!start || !cell) return
              setFocus(
                selectedIndex,
                dragFocus(
                  start.focus,
                  event.clientX - start.x,
                  event.clientY - start.y,
                  naturalSize(photos[selectedIndex].image),
                  cell,
                  (event.currentTarget.clientWidth * cell.width) / display.width
                )
              )
            }}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
            onKeyDown={(event) => {
              const photo = photos[selectedIndex]
              const step = event.shiftKey ? 0.1 : 0.02
              const by = {
                ArrowLeft: [-step, 0],
                ArrowRight: [step, 0],
                ArrowUp: [0, -step],
                ArrowDown: [0, step],
              }[event.key]
              if (!by || !photo) return
              event.preventDefault()
              setFocus(selectedIndex, {
                x: clamp(photo.focus.x + by[0]),
                y: clamp(photo.focus.y + by[1]),
              })
            }}
          />
        ) : (
          <div className="grid aspect-[16/10] place-items-center rounded-media bg-paper p-6 text-center squircle">
            <p className="max-w-[18rem] text-[17px] leading-[1.47] tracking-[-0.022em] text-balance text-ink-soft">
              Drop two to nine photos here, or choose them below.
            </p>
          </div>
        )}
      </ImageDropTarget>

      <p role="status" className="sr-only">
        {status}
      </p>
      {photos.length === 1 ? (
        <p className={fineText}>
          Add at least one more photo to make a collage.
        </p>
      ) : photos.length ? (
        <p className={fineText}>
          Drag a photo to frame it, or choose one below and use the arrow keys
          on the preview.
        </p>
      ) : null}
      {soft.length ? (
        <ul className="space-y-1 rounded-tile-sm bg-paper px-4 py-3 text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-strong squircle">
          {soft.map((photo, i) => (
            <li key={i} className="break-words">
              {photo.name} is enlarged {photo.upscale.toFixed(1)}× and will look
              softer.
            </li>
          ))}
        </ul>
      ) : null}
      {problems.length ? (
        <div role="alert" className="text-[14px] text-red-700">
          {problems.map((problem) => (
            <p key={problem}>{problem}</p>
          ))}
        </div>
      ) : null}

      {photos.length ? (
        <ol aria-label="Photos in the collage" className="flex flex-col">
          {photos.map((photo, i) => (
            <li
              key={photo.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line py-2.5 first:border-t-0"
            >
              <button
                type="button"
                aria-pressed={photo.id === selected}
                onClick={() => setSelected(photo.id)}
                className={cn(
                  "min-w-0 flex-1 basis-40 truncate rounded-sm text-left text-[14px] leading-8 tracking-[-0.016em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action",
                  photo.id === selected
                    ? "font-semibold text-ink-strong"
                    : "text-ink-soft hover:text-ink-strong"
                )}
              >
                <span className="tabular-nums">{i + 1}.</span> {photo.name}
              </button>
              <span className="flex gap-4 text-[14px] leading-8 tracking-[-0.016em]">
                {(
                  [
                    ["Move earlier", i === 0, () => move(i, -1)],
                    ["Move later", i === photos.length - 1, () => move(i, 1)],
                    ["Remove", false, () => remove(i)],
                  ] as const
                ).map(([label, disabled, onClick]) => (
                  <button
                    key={label}
                    type="button"
                    disabled={disabled}
                    aria-label={`${label}: ${photo.name}`}
                    onClick={onClick}
                    className={cn(
                      inlineLink,
                      "disabled:pointer-events-none disabled:opacity-40"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </span>
            </li>
          ))}
        </ol>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label="Layout"
          value={layout}
          onChange={setLayout}
          options={[
            { value: "even", label: "Even" },
            { value: "large", label: "One large" },
          ]}
        />
        <Segmented
          label="Space between photos"
          value={gap}
          onChange={setGap}
          options={[
            { value: "none", label: "No gap" },
            { value: "thin", label: "Thin" },
            { value: "wide", label: "Wide" },
          ]}
        />
        <Segmented
          label="Background"
          value={background}
          onChange={setBackground}
          options={[
            { value: "white", label: "White" },
            { value: "black", label: "Black" },
          ]}
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className={primaryButton}
          disabled={busy || photos.length < COLLAGE_MIN}
          onClick={download}
        >
          {busy ? "Saving…" : `Download ${displayResolutionLabel(display)}`}
        </button>
        <ChooseImageButton onFiles={addPhotos} label="Add photos" />
      </div>
    </section>
  )
}
