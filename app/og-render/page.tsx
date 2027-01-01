import type { Metadata } from "next"
import { notFound } from "next/navigation"
import type { ReactNode } from "react"

import { MARKETING_GALLERY_WALLPAPERS_FALLBACK } from "@/lib/marketing-gallery-wallpapers"
import { macwall, macwallAppIconPath, macwallCatalog } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

/**
 * Source for the site's share image (`/public/og-share.jpg`), drawn in the
 * product pages' type and colour (the Mac system face, ink on paper) and
 * captured at 1200 × 630 by headless Chrome on a Mac:
 *
 *   "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless \
 *     --hide-scrollbars --window-size=1200,630 --force-device-scale-factor=2 \
 *     --virtual-time-budget=8000 --screenshot=og@2x.png \
 *     "http://localhost:3000/og-render"
 *
 * then scaled to 1200 × 630. The default is the live image; `?v=poster` and
 * `?v=wall` are the alternatives. Not for visitors: it only renders under
 * `next dev`, and production answers 404.
 */
export const metadata: Metadata = {
  title: "Share image",
  robots: { index: false, follow: false },
}

const DESKTOP = "/og/bmw-desktop.jpg"
const HEADLINE = "font-system font-semibold tracking-[-0.015em]"

function Frame({
  dark,
  children,
}: Readonly<{ dark?: boolean; children: ReactNode }>) {
  return (
    <div className="flex min-h-screen items-start justify-start bg-night">
      {/* Keeps the dev-mode Next.js indicator out of the capture. */}
      <style>{"nextjs-portal{display:none!important}"}</style>
      <div
        className={cn(
          "relative isolate h-[630px] w-[1200px] shrink-0 overflow-hidden font-system antialiased",
          dark ? "bg-night text-night-ink" : "bg-paper-alt text-ink-strong"
        )}
      >
        {children}
      </div>
    </div>
  )
}

function Brand({
  size = 44,
  dark,
}: Readonly<{ size?: number; dark?: boolean }>) {
  return (
    <div className="flex items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element -- static capture */}
      <img
        src={macwallAppIconPath}
        alt=""
        width={size}
        height={size}
        className={cn(
          "rounded-[22.37%]",
          dark
            ? "shadow-[0_6px_20px_rgb(0_0_0/0.5)]"
            : "shadow-[0_6px_18px_rgb(0_0_0/0.14)]"
        )}
        style={{ width: size, height: size }}
      />
      <span
        className="font-semibold tracking-[-0.01em]"
        style={{ fontSize: Math.round(size * 0.6) }}
      >
        {macwall.name}
      </span>
    </div>
  )
}

/* Split: words left on paper, the Mac screen running off the right edge */

function Split() {
  return (
    <Frame>
      <div className="absolute top-[72px] left-[72px] w-[470px]">
        <Brand />
        <p className={`${HEADLINE} mt-10 text-[62px] leading-[1.05]`}>
          Cinematic 4K
          <br />
          live wallpapers.
          <br />
          <span className="text-ink-faint">Built for Mac.</span>
        </p>
        <p className="mt-7 text-[22px] leading-[1.36] tracking-[0.004em] text-ink-soft">
          Catalog of {macwallCatalog.liveCountLabel} live wallpaper entries for
          your desktop,
          <br />
          Lock Screen and screen saver.
        </p>
      </div>

      <div className="absolute top-[92px] left-[590px] w-[820px] rounded-[26px] bg-ink-strong p-[10px] shadow-[0_30px_80px_-20px_rgb(0_0_0/0.35)]">
        {/* eslint-disable-next-line @next/next/no-img-element -- static capture */}
        <img
          src={DESKTOP}
          alt=""
          className="block aspect-[2000/1298] w-full rounded-[17px] object-cover"
        />
      </div>
    </Frame>
  )
}

/* Poster: the desktop fills the card; the words sit in the night sky */

function Poster() {
  return (
    <Frame dark>
      {/* The wallpaper alone: menu bar and Dock cropped away. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- static capture */}
      <img
        src={DESKTOP}
        alt=""
        className="absolute -z-10 max-w-none"
        style={{ width: 1420, top: -92, left: -150 }}
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-black/70 via-transparent via-45% to-black/60" />

      <div className="flex flex-col items-center pt-[52px] text-center">
        <Brand size={40} dark />
        <p
          className={`${HEADLINE} mt-6 text-[58px] leading-[1.05] [text-shadow:0_2px_30px_rgb(0_0_0/0.6)]`}
        >
          Cinematic 4K live wallpapers.
          <br />
          <span className="text-night-soft">Built for Mac.</span>
        </p>
      </div>

      <div className="absolute inset-x-[56px] bottom-[40px] flex items-end justify-between text-[20px] tracking-[0.004em] text-night-ink/85 [text-shadow:0_1px_12px_rgb(0_0_0/0.7)]">
        <span>
          Catalog of {macwallCatalog.liveCountLabel} live wallpaper entries ·
          Desktop and Lock Screen
        </span>
        <span className="font-semibold text-night-ink">macwall.app</span>
      </div>
    </Frame>
  )
}

/* Wall: a tilted mosaic of real wallpapers around the brand */

function Wall() {
  const all = MARKETING_GALLERY_WALLPAPERS_FALLBACK
  const rows = [0, 6, 12, 3].map((offset) =>
    Array.from({ length: 7 }, (_, i) => all[(offset + i) % all.length]!)
  )
  return (
    <Frame>
      <div className="absolute top-1/2 left-1/2 -z-10 flex w-[1700px] -translate-x-1/2 -translate-y-1/2 -rotate-[8deg] flex-col gap-4">
        {rows.map((row, index) => (
          <div
            key={index}
            className="flex gap-4"
            style={{ marginLeft: index % 2 ? -120 : 0 }}
          >
            {row.map((w, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- static capture
              <img
                key={`${w.id}-${i}`}
                src={w.posterUrl}
                alt=""
                className="aspect-[16/10] w-[240px] shrink-0 rounded-[16px] object-cover"
              />
            ))}
          </div>
        ))}
      </div>
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(46%_56%_at_50%_50%,rgb(245_245_247/0.97)_32%,rgb(245_245_247/0.6)_66%,rgb(245_245_247/0.1))]" />

      <div className="flex h-full flex-col items-center justify-center text-center">
        <Brand size={52} />
        <p className={`${HEADLINE} mt-7 text-[60px] leading-[1.05]`}>
          Cinematic 4K live wallpapers.
          <br />
          <span className="text-ink-faint">Built for Mac.</span>
        </p>
      </div>
    </Frame>
  )
}

export default async function OgRenderPage({
  searchParams,
}: Readonly<{
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}>) {
  if (process.env.NODE_ENV === "production") notFound()
  const { v } = await searchParams
  if (v === "poster") return <Poster />
  if (v === "wall") return <Wall />
  // The live share image.
  return <Split />
}
