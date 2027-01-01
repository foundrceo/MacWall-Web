"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

import {
  DISPLAY_PAGES_PATH,
  displayPagePathFor,
  displayResolutionLabel,
  macDisplayPagePath,
  macDisplays,
  macDisplaysAtResolution,
  type MacDisplay,
} from "@/lib/seo/mac-displays"
import { cn } from "@/lib/utils"

import {
  fineText,
  inlineLink,
  primaryButton,
  toolPanel,
} from "./tool-controls.client"

type WallpaperLink = { href: string; label: string }

/**
 * Where to find wallpapers for the screen this page is on: the Mac whose
 * native resolution it renders at, else an ultrawide or 4K monitor by shape
 * and size, else the list of every display page.
 */
function wallpaperLinks(
  rendered: { width: number; height: number },
  native: readonly MacDisplay[]
): WallpaperLink[] {
  if (native.length > 0) {
    const byPage = new Map<string, MacDisplay>()
    for (const display of native) {
      if (!byPage.has(display.page)) byPage.set(display.page, display)
    }
    return [...byPage.values()].map((display) => ({
      href: macDisplayPagePath(display),
      label: `Wallpapers that fit your ${display.shortName}`,
    }))
  }
  const long = Math.max(rendered.width, rendered.height)
  const short = Math.min(rendered.width, rendered.height)
  if (long / short >= 2.3) {
    return [
      {
        href: displayPagePathFor("ultrawide"),
        label: "Wallpapers for ultrawide monitors",
      },
    ]
  }
  if (long >= 3840 && short >= 2160) {
    return [
      {
        href: displayPagePathFor("4k"),
        label: "Wallpapers labeled 4K for this screen",
      },
    ]
  }
  return [{ href: DISPLAY_PAGES_PATH, label: "Find wallpapers for your Mac" }]
}

type Reading = {
  width: number
  height: number
  dpr: number
  colorDepth: number
  windowWidth: number
  windowHeight: number
}

function read(): Reading {
  return {
    width: window.screen.width,
    height: window.screen.height,
    dpr: window.devicePixelRatio || 1,
    colorDepth: window.screen.colorDepth,
    windowWidth: window.innerWidth,
    windowHeight: window.innerHeight,
  }
}

/**
 * What the browser reports about the screen this page is on, compared with
 * Apple's native resolutions. Nothing is stored or sent.
 */
export function ScreenResolution() {
  const [reading, setReading] = useState<Reading | null>(null)

  useEffect(() => {
    const update = () => setReading(read())
    update()
    window.addEventListener("resize", update)
    // devicePixelRatio changes when the window moves to another display.
    const media = window.matchMedia(
      `(resolution: ${window.devicePixelRatio}dppx)`
    )
    media.addEventListener("change", update)
    return () => {
      window.removeEventListener("resize", update)
      media.removeEventListener("change", update)
    }
  }, [])

  const rendered = reading
    ? {
        width: Math.round(reading.width * reading.dpr),
        height: Math.round(reading.height * reading.dpr),
      }
    : null
  const native = rendered
    ? macDisplaysAtResolution(rendered.width, rendered.height)
    : []
  const links = rendered ? wallpaperLinks(rendered, native) : []

  // Every row is there from the start, so the reading fills them in place.
  const rows = [
    {
      label: "Looks like",
      value: reading && `${reading.width} × ${reading.height}`,
    },
    {
      label: "Pixel density",
      value: reading && `${reading.dpr}×${reading.dpr >= 2 ? " (Retina)" : ""}`,
    },
    {
      label: "Rendered pixels",
      value: rendered && `${rendered.width} × ${rendered.height}`,
    },
    {
      label: "Browser window",
      value: reading && `${reading.windowWidth} × ${reading.windowHeight}`,
    },
    { label: "Color depth", value: reading && `${reading.colorDepth}-bit` },
  ]

  return (
    <section aria-label="Your screen" aria-live="polite" className={toolPanel}>
      <div className="flex flex-col items-center gap-2 py-6 text-center md:py-10">
        <p className="text-[17px] leading-[1.24] font-semibold tracking-[-0.022em] text-ink-soft">
          This screen renders
        </p>
        <p className="text-[40px] leading-[1.1] font-semibold tracking-[0em] tabular-nums md:text-[64px] md:leading-[1.0625] md:tracking-[-0.009em] lg:text-[80px] lg:leading-[1.05] lg:tracking-[-0.015em]">
          {rendered ? `${rendered.width} × ${rendered.height}` : "Reading…"}
        </p>
        <p className="mt-2 max-w-[30rem] text-[17px] leading-[1.47] tracking-[-0.022em] text-balance text-ink-soft">
          {!rendered
            ? "Your browser reports the size. Nothing is stored or sent."
            : native.length > 0
              ? `That's the native resolution of the ${native.map((d) => d.name).join(" and the ")}, so this screen is at its default setting.`
              : "That doesn't match a Mac's native resolution, so this is a scaled setting or a non-Apple display."}
        </p>
        {!rendered ? <div aria-hidden className="mt-4 h-9" /> : null}
        {links.length > 0 ? (
          <ul className="mt-4 flex flex-wrap justify-center gap-3">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  prefetch={false}
                  className={primaryButton}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <dl className="divide-y divide-line rounded-tile-sm bg-paper px-4 squircle sm:px-5">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-baseline justify-between gap-4 py-3.5"
          >
            <dt className="text-[14px] tracking-[-0.016em] text-ink-soft">
              {row.label}
            </dt>
            <dd className="text-[17px] font-semibold tracking-[-0.022em] tabular-nums">
              {row.value ?? "–"}
            </dd>
          </div>
        ))}
      </dl>

      <p className={cn(fineText, !rendered && "invisible")}>
        To make a wallpaper for this exact setting, use {rendered?.width ?? 0} ×{" "}
        {rendered?.height ?? 0}. For any setting, use the native resolution in
        the table below, or{" "}
        <Link
          href="/tools/wallpaper-resizer"
          prefetch={false}
          className={inlineLink}
        >
          crop an image to it
        </Link>
        .
      </p>

      <p className={fineText}>
        On several displays, drag this window to the one you want and the
        numbers update. Current Macs:{" "}
        {macDisplays
          .filter((d) => d.current)
          .slice(0, 4)
          .map((d) => `${d.shortName} ${displayResolutionLabel(d)}`)
          .join(", ")}
        .
      </p>
    </section>
  )
}
