"use client"

import { useState } from "react"

import { displayResolutionLabel, macDisplays } from "@/lib/seo/mac-displays"
import { coverCrop, notchStripHeight } from "@/lib/tools/geometry"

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
  Segmented,
  SelectChevron,
  selectClass,
  toolPanel,
} from "./tool-controls.client"

// The PROLED XDR models have a Dynamic Island, and the strip hasn't been
// checked on one, so they aren't offered.
const NOTCHED = macDisplays.filter((d) => d.cutout === "notch")

/** Corner radius under the strip, as a share of the screen's width. */
const CORNER = 0.012

/** Puts a black strip behind the menu bar so the notch disappears into it. */
export function NotchHider() {
  const tool = useToolImage()
  const { image, focus } = tool
  const [id, setId] = useState(NOTCHED[0].id)
  const [corners, setCorners] = useState<"round" | "square">("round")
  const [busy, setBusy] = useState(false)
  const display = NOTCHED.find((d) => d.id === id) ?? NOTCHED[0]
  const strip = notchStripHeight(display)

  // The picture fills what's under the strip, so nothing is hidden behind it.
  const paint = (ctx: CanvasRenderingContext2D, img: HTMLImageElement) => {
    const { width, height } = ctx.canvas
    const top = Math.round((strip / display.height) * height)
    const crop = coverCrop(
      naturalSize(img),
      { width: display.width, height: display.height - strip },
      focus
    )
    ctx.fillStyle = "#000"
    ctx.fillRect(0, 0, width, height)
    ctx.save()
    if (corners === "round") {
      const r = width * CORNER
      ctx.beginPath()
      ctx.roundRect(0, top, width, height - top, [r, r, 0, 0])
      ctx.clip()
    }
    ctx.drawImage(
      img,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      0,
      top,
      width,
      height - top
    )
    ctx.restore()
  }

  const download = async () => {
    if (!image) return
    setBusy(true)
    tool.setError(null)
    try {
      // PNG keeps the strip pure black; JPEG would smear its edge.
      await saveCanvas(
        { width: display.width, height: display.height },
        (ctx) => paint(ctx, image),
        `notch-wallpaper-${display.id}-${display.width}x${display.height}.png`,
        "image/png"
      )
    } catch (e) {
      tool.setError((e as Error).message)
    }
    setBusy(false)
  }

  return (
    <section aria-label="Notch hider" className={toolPanel}>
      <div className="flex flex-col gap-2">
        <label htmlFor="notch-mac" className={fieldLabel}>
          MacBook
        </label>
        <div className="relative">
          <select
            id="notch-mac"
            value={id}
            onChange={(event) => setId(event.target.value)}
            className={selectClass}
          >
            {NOTCHED.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}, {displayResolutionLabel(d)}
              </option>
            ))}
          </select>
          <SelectChevron />
        </div>
      </div>

      <ImageDropTarget onFile={tool.onFile}>
        <FramedCanvas
          image={image}
          frame={display}
          focus={focus}
          onFocus={tool.setFocus}
          draw={paint}
          label={`Preview of ${tool.name} with a black strip behind the menu bar`}
          className="rounded-media bg-black squircle"
        />
      </ImageDropTarget>

      <p className={fineText}>
        {tool.name}
        {image ? ` · ${image.naturalWidth} × ${image.naturalHeight}` : ""} ·
        Drag the preview, or use the arrow keys, to frame it. The strip is{" "}
        {strip} pixels tall on this screen.
      </p>
      {tool.error ? (
        <p role="alert" className="text-[14px] text-red-700">
          {tool.error}
        </p>
      ) : null}

      <div className="flex">
        <Segmented
          label="Corners under the strip"
          value={corners}
          onChange={setCorners}
          options={[
            { value: "round", label: "Rounded corners" },
            { value: "square", label: "Square corners" },
          ]}
        />
      </div>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className={primaryButton}
          disabled={!image || busy}
          onClick={download}
        >
          {busy ? "Saving…" : `Download ${displayResolutionLabel(display)}`}
        </button>
        <ChooseImageButton onFile={tool.onFile} />
      </div>
    </section>
  )
}
