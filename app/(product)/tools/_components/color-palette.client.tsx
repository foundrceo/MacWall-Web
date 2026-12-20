"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"

import { colorName } from "@/lib/seo/color-name"
import type { ColorCollectionLink } from "@/lib/tools/tools"

import { useColorCollections } from "./color-collections.client"
import {
  ChooseImageButton,
  fineText,
  ImageDropTarget,
  loadImageFile,
  loadImageUrl,
  SAMPLE_IMAGE,
  toolPanel,
} from "./tool-controls.client"

type Swatch = { hex: string; rgb: [number, number, number]; share: number }

const toHex = (rgb: number[]) =>
  `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`

/** Colours shown, at most. */
const SWATCHES = 6

/**
 * Six main colours by k-means on a 96 px wide copy, seeded from evenly spaced
 * pixels so the same image always gives the same palette. Same approach as
 * scripts/generate-wallpaper-palettes.mjs.
 */
function extract(img: HTMLImageElement, k = SWATCHES): Swatch[] {
  const width = 96
  const height = Math.max(
    1,
    Math.round((img.naturalHeight / img.naturalWidth) * width)
  )
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) return []
  ctx.drawImage(img, 0, 0, width, height)
  const data = ctx.getImageData(0, 0, width, height).data
  const pixels: number[][] = []
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue
    pixels.push([data[i], data[i + 1], data[i + 2]])
  }
  if (pixels.length === 0) return []

  let centers = Array.from(
    { length: k },
    (_, i) => pixels[Math.floor(((i + 0.5) * pixels.length) / k)]
  )
  let counts = new Array(k).fill(0)
  for (let iter = 0; iter < 12; iter += 1) {
    const sums = centers.map(() => [0, 0, 0])
    counts = new Array(k).fill(0)
    for (const p of pixels) {
      let best = 0
      let bestDist = Infinity
      for (let c = 0; c < k; c += 1) {
        const q = centers[c]
        const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2
        if (d < bestDist) {
          bestDist = d
          best = c
        }
      }
      sums[best][0] += p[0]
      sums[best][1] += p[1]
      sums[best][2] += p[2]
      counts[best] += 1
    }
    centers = centers.map((c, i) =>
      counts[i] ? sums[i].map((s) => s / counts[i]) : c
    )
  }

  const seen = new Set<string>()
  return centers
    .map((c, i) => ({
      hex: toHex(c),
      rgb: c.map(Math.round) as [number, number, number],
      share: counts[i] / pixels.length,
    }))
    .filter((s) => s.share > 0)
    .sort((a, b) => b.share - a.share)
    .filter((s) => (seen.has(s.hex) ? false : (seen.add(s.hex), true)))
}

const DARK_NAMES = new Set(["black", "charcoal"])

/**
 * Colour collections that fit the palette: the same idea as the catalog's
 * own palette matching. Near-black swatches under half the image are usually
 * letterboxing, so the two leading colours are read after dropping them.
 */
function matchingCollections(
  swatches: readonly Swatch[],
  collections: readonly ColorCollectionLink[]
): ColorCollectionLink[] {
  const leading = swatches
    .map((swatch) => ({ ...swatch, name: colorName(swatch.hex) }))
    .filter((swatch) => !(DARK_NAMES.has(swatch.name) && swatch.share < 0.5))
    .slice(0, 2)
  // "deep blue" and "pale blue" are both blue.
  const words = new Set(
    leading.map((swatch) => swatch.name.replace(/^(?:deep|pale) /, ""))
  )
  return collections.filter((entry) =>
    entry.words.some((word) => words.has(word))
  )
}

function CopyValue({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          setCopied(true)
          setTimeout(() => setCopied(false), 1200)
        } catch {
          setCopied(false)
        }
      }}
      className="rounded-md px-1.5 py-0.5 text-left font-mono text-[13px] text-ink-soft tabular-nums transition-colors duration-200 ease-apple hover:bg-paper-sunk hover:text-ink-strong focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-action"
      aria-label={`Copy ${value}`}
    >
      {copied ? "Copied" : value}
    </button>
  )
}

/** Palette from any image, worked out in the browser. */
export function ColorPalette() {
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [imageName, setImageName] = useState(SAMPLE_IMAGE.name)
  const [error, setError] = useState<string | null>(null)
  const collections = useColorCollections()

  useEffect(() => {
    loadImageUrl(SAMPLE_IMAGE.src)
      .then(setImage)
      .catch((e: Error) => setError(e.message))
  }, [])

  // Images only exist in the browser, so this never runs during server render.
  const swatches = useMemo<Swatch[]>(
    () => (image ? extract(image) : []),
    [image]
  )
  const reading = !image && !error
  const matches = useMemo(
    () => matchingCollections(swatches, collections),
    [swatches, collections]
  )

  const handleFile = async (file: File) => {
    setError(null)
    try {
      setImage(await loadImageFile(file))
      setImageName(file.name)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <section aria-label="Color palette extractor" className={toolPanel}>
      <ImageDropTarget onFile={handleFile}>
        <div className="overflow-hidden rounded-media bg-black squircle">
          {image ? (
            // A local object URL or the bundled sample; next/image can't take either.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image.src}
              alt={`Image being analysed: ${imageName}`}
              width={image.naturalWidth}
              height={image.naturalHeight}
              className="block aspect-video w-full object-cover"
            />
          ) : (
            <div className="aspect-video w-full" />
          )}
          <div aria-hidden className="flex h-4 w-full">
            {swatches.map((s) => (
              <span
                key={s.hex}
                style={{ backgroundColor: s.hex, flexGrow: s.share }}
              />
            ))}
          </div>
        </div>
      </ImageDropTarget>

      <p className={fineText}>
        {imageName} · Drop another image on the preview to replace it.
      </p>

      {error ? (
        <p role="alert" className="text-[14px] text-red-700">
          {error}
        </p>
      ) : null}

      <ul
        aria-live="polite"
        aria-label="Colors in the image"
        className="divide-y divide-line rounded-tile-sm bg-paper px-3 squircle sm:px-4"
      >
        {/* Rows of the same height while the sample loads: nothing moves. */}
        {reading
          ? Array.from({ length: SWATCHES }, (_, index) => (
              <li
                key={index}
                aria-hidden
                className="flex h-[67px] items-center"
              >
                <span className="size-10 rounded-full bg-paper-alt" />
              </li>
            ))
          : null}
        {swatches.map((s) => (
          <li key={s.hex} className="flex min-h-[67px] items-center gap-3 py-3">
            <span
              aria-hidden
              className="size-10 shrink-0 rounded-full ring-1 ring-black/10"
              style={{ backgroundColor: s.hex }}
            />
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] leading-[1.3] font-semibold tracking-[-0.022em] capitalize">
                {colorName(s.hex)}
              </span>
              <span className="block text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft tabular-nums">
                {Math.round(s.share * 100)}% of the image
              </span>
            </span>
            <span className="flex flex-col items-end sm:flex-row sm:items-center sm:gap-1">
              <CopyValue value={s.hex.toUpperCase()} />
              <CopyValue value={`rgb(${s.rgb.join(", ")})`} />
            </span>
          </li>
        ))}
      </ul>

      {reading ? <div aria-hidden className="h-[4.25rem]" /> : null}
      {matches.length > 0 ? (
        <div className="flex flex-col gap-3">
          <p className={fineText}>Live wallpapers in these colors:</p>
          <ul className="flex flex-wrap gap-2">
            {matches.map((entry) => (
              <li key={entry.href}>
                <Link
                  href={entry.href}
                  prefetch={false}
                  className="inline-flex h-9 items-center rounded-full bg-paper px-4 text-[14px] tracking-[-0.016em] text-ink-strong transition-colors duration-200 ease-apple hover:bg-paper-sunk focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
                >
                  {entry.name} live wallpapers
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <ChooseImageButton onFile={handleFile} />
      </div>
    </section>
  )
}
