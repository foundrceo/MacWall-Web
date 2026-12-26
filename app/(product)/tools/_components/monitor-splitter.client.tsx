"use client"

import { useState } from "react"

import { displayResolutionLabel, macDisplays } from "@/lib/seo/mac-displays"
import {
  coverCrop,
  deskLayout,
  minimumImage,
  ppiOf,
  splitCrops,
  type SplitAlign,
  type SplitDisplay,
} from "@/lib/tools/geometry"

import {
  FramedCanvas,
  naturalSize,
  saveCanvas,
  useToolImage,
} from "./image-canvas.client"
import {
  ChooseImageButton,
  fieldLabel,
  fineText,
  ImageDropTarget,
  primaryButton,
  secondaryButton,
  Segmented,
  SelectChevron,
  selectClass,
  toolPanel,
} from "./tool-controls.client"

type Choice = SplitDisplay & { id: string; name: string }

const monitor = (inches: number, width: number, height: number): Choice => ({
  id: `monitor-${inches}-${width}x${height}`,
  name: `${inches}-inch monitor`,
  width,
  height,
  ppi: ppiOf({ width, height }, inches),
})

const MONITORS: readonly Choice[] = [
  monitor(24, 1920, 1080),
  monitor(27, 2560, 1440),
  monitor(27, 3840, 2160),
  monitor(32, 3840, 2160),
  monitor(34, 3440, 1440),
]
const CHOICES: readonly Choice[] = [...macDisplays, ...MONITORS]
const byId = (id: string) => CHOICES.find((c) => c.id === id) ?? CHOICES[0]

const POSITIONS = {
  2: ["Left", "Right"],
  3: ["Left", "Middle", "Right"],
} as const
const GAPS = { none: 0, thin: 0.6, wide: 1.6 } as const

/** Cuts one image into a wallpaper per display, matched in physical size. */
export function MonitorSplitter() {
  const tool = useToolImage()
  const { image, focus } = tool
  const [ids, setIds] = useState([
    "macbook-pro-14-m5",
    "monitor-27-3840x2160",
    "monitor-27-3840x2160",
  ])
  const [count, setCount] = useState<"2" | "3">("2")
  const [align, setAlign] = useState<SplitAlign>("bottom")
  const [gap, setGap] = useState<keyof typeof GAPS>("thin")
  const [busy, setBusy] = useState(false)

  const positions = POSITIONS[count]
  const displays = ids.slice(0, positions.length).map(byId)
  const { desk, screens } = deskLayout(displays, GAPS[gap], align)

  const draw = (ctx: CanvasRenderingContext2D, img: HTMLImageElement) => {
    const { width, height } = ctx.canvas
    const crop = coverCrop(naturalSize(img), desk, focus)
    const paint = () =>
      ctx.drawImage(
        img,
        crop.x,
        crop.y,
        crop.width,
        crop.height,
        0,
        0,
        width,
        height
      )
    ctx.clearRect(0, 0, width, height)
    // What falls off the screens stays visible, faintly.
    ctx.globalAlpha = 0.22
    paint()
    ctx.globalAlpha = 1
    const scale = width / desk.width
    ctx.save()
    ctx.beginPath()
    for (const s of screens) {
      ctx.roundRect(
        s.x * scale,
        s.y * scale,
        s.width * scale,
        s.height * scale,
        0.18 * scale
      )
    }
    ctx.clip()
    paint()
    ctx.restore()
  }

  const crops = image
    ? splitCrops(naturalSize(image), displays, {
        gapInches: GAPS[gap],
        align,
        focus,
      })
    : []
  const upscale = Math.max(
    1,
    ...crops.map((crop, i) => displays[i].width / crop.width)
  )

  const needed = minimumImage(displays, GAPS[gap], align)

  const save = async (index: number) => {
    const crop = crops[index]
    const display = displays[index]
    if (!image || !crop) return
    await saveCanvas(
      display,
      (ctx) =>
        ctx.drawImage(
          image,
          crop.x,
          crop.y,
          crop.width,
          crop.height,
          0,
          0,
          display.width,
          display.height
        ),
      `wallpaper-${index + 1}-${positions[index].toLowerCase()}-${display.width}x${display.height}.jpg`,
      "image/jpeg"
    )
  }

  const run = async (indexes: number[]) => {
    setBusy(true)
    tool.setError(null)
    try {
      for (const index of indexes) {
        await save(index)
        // Browsers drop a second download fired in the same moment.
        if (indexes.length > 1) await new Promise((r) => setTimeout(r, 400))
      }
    } catch (e) {
      tool.setError((e as Error).message)
    }
    setBusy(false)
  }

  return (
    <section aria-label="Monitor splitter" className={toolPanel}>
      <div className="flex">
        <Segmented
          label="Number of displays"
          value={count}
          onChange={setCount}
          options={[
            { value: "2", label: "Two displays" },
            { value: "3", label: "Three displays" },
          ]}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
        {positions.map((position, i) => (
          <div key={position} className="flex min-w-0 flex-col gap-2">
            <label htmlFor={`splitter-${i}`} className={fieldLabel}>
              {position}
            </label>
            <div className="relative">
              <select
                id={`splitter-${i}`}
                value={displays[i].id}
                onChange={(event) =>
                  setIds(
                    ids.map((id, at) => (at === i ? event.target.value : id))
                  )
                }
                className={selectClass}
              >
                {CHOICES.map((choice) => (
                  <option key={choice.id} value={choice.id}>
                    {choice.name}, {displayResolutionLabel(choice)}
                  </option>
                ))}
              </select>
              <SelectChevron />
            </div>
          </div>
        ))}
      </div>

      <ImageDropTarget onFile={tool.onFile}>
        <FramedCanvas
          image={image}
          frame={desk}
          focus={focus}
          onFocus={tool.setFocus}
          draw={draw}
          label={`Preview of ${tool.name} across ${displays.map((d) => d.name).join(" and ")}`}
        />
      </ImageDropTarget>

      <p className={fineText}>
        {tool.name}
        {image ? ` · ${image.naturalWidth} × ${image.naturalHeight}` : ""} ·
        Drag the preview, or use the arrow keys, to frame it.
      </p>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Segmented
          label="How the displays line up"
          value={align}
          onChange={setAlign}
          options={[
            { value: "top", label: "Top" },
            { value: "middle", label: "Middle" },
            { value: "bottom", label: "Bottom" },
          ]}
        />
        <Segmented
          label="Gap between the pictures"
          value={gap}
          onChange={setGap}
          options={[
            { value: "none", label: "No gap" },
            { value: "thin", label: "Thin bezels" },
            { value: "wide", label: "Wide gap" },
          ]}
        />
      </div>

      <p
        className={
          upscale > 1.05
            ? "rounded-tile-sm bg-paper px-4 py-3 text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-strong squircle"
            : fineText
        }
      >
        {upscale > 1.05
          ? `Spread over these displays, the image is enlarged ${upscale.toFixed(1)}× and will look softer. `
          : null}
        For full sharpness, use an image at least{" "}
        {displayResolutionLabel(needed)}.
      </p>
      {tool.error ? (
        <p role="alert" className="text-[14px] text-red-700">
          {tool.error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className={primaryButton}
          disabled={!image || busy}
          onClick={() => run(positions.map((_, i) => i))}
        >
          {busy
            ? "Saving…"
            : positions.length === 2
              ? "Download both"
              : "Download all three"}
        </button>
        {positions.map((position, i) => (
          <button
            key={position}
            type="button"
            className={secondaryButton}
            disabled={!image || busy}
            onClick={() => run([i])}
          >
            {position} only
          </button>
        ))}
        <ChooseImageButton onFile={tool.onFile} />
      </div>
    </section>
  )
}
