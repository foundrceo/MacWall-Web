import {
  Cancel01Icon,
  PaintBoardIcon,
  TextFontIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import type { AboutData } from "@/components/company/about-data"
import { bento, bentoPad, type } from "@/components/company/about-parts"
import type { BrandColor } from "@/lib/company/about-press"
import { macwallAppIconSmallPath } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

/*
 * The brand tiles of /about, after CrispStats' /brand page (owner,
 * 2026-12-09): the colours as swatches, the type as a specimen, and the
 * icon rules shown with the real icon. Every value comes from
 * lib/company/about-press.ts (colours sampled from public/MacWall.png, type
 * from app/fonts.ts and --font-system).
 */

function Swatch({ color }: { color: BrandColor }) {
  return (
    <li className="min-w-0">
      <span
        aria-hidden
        className="block aspect-[16/9] rounded-[20px] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)] squircle"
        style={{ backgroundColor: color.hex }}
      />
      <p className="mt-3 text-[14px] leading-[1.29] font-semibold tracking-[-0.016em] text-ink-strong">
        {color.name}
      </p>
      <p className="mt-0.5 font-mono text-[13px] tracking-normal text-ink-soft tabular-nums">
        {color.hex}
      </p>
      <p className={cn("mt-1", type.small, "text-ink-soft")}>{color.use}</p>
    </li>
  )
}

export function BrandColors({ data }: { data: AboutData }) {
  return (
    <li className={cn(bento, bentoPad, "sm:col-span-2 lg:col-span-4")}>
      <HugeiconsIcon
        icon={PaintBoardIcon}
        strokeWidth={1.5}
        aria-hidden
        className="size-7 text-ink-strong"
      />
      <h2 className={cn("mt-5", type.card)}>Colors</h2>
      <p className={cn("mt-6", type.label)}>The icon</p>
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
        {data.iconColors.map((c) => (
          <Swatch key={c.hex} color={c} />
        ))}
      </ul>
      <p className={cn("mt-8", type.label)}>The site</p>
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
        {data.siteColors.map((c) => (
          <Swatch key={c.hex} color={c} />
        ))}
      </ul>
      <p className={cn("mt-6 max-w-[46rem]", type.small, "text-ink-soft")}>
        {data.iconColorsNote}
      </p>
    </li>
  )
}

export function BrandType({ data }: { data: AboutData }) {
  return (
    <li
      className={cn(
        bento,
        bentoPad,
        "grid gap-x-12 sm:col-span-2 lg:col-span-4 lg:grid-cols-2"
      )}
    >
      <div>
        <HugeiconsIcon
          icon={TextFontIcon}
          strokeWidth={1.5}
          aria-hidden
          className="size-7 text-ink-strong"
        />
        <h2 className={cn("mt-5", type.card)}>Type</h2>
        <div className="mt-6 flex items-end gap-6 font-system text-ink-strong">
          <span className="text-[72px] leading-none font-semibold tracking-[-0.02em]">
            Aa
          </span>
          <span className="pb-1.5 text-[15px] leading-[1.6] text-ink-soft">
            <span className="block font-semibold text-ink-strong">
              Semibold 600, headings
            </span>
            <span className="block">Regular 400, text</span>
          </span>
        </div>
      </div>
      <div className="lg:self-end">
        <p className={cn("mt-6", type.body)}>{data.siteType.summary}</p>
        <p className="mt-4 font-mono text-[12px] leading-[1.5] tracking-normal break-words text-ink-soft">
          {data.siteType.stack}
        </p>
      </div>
    </li>
  )
}

const DONT_LOOK: Record<string, string> = {
  stretch: "scale-x-[1.35] scale-y-[0.8]",
  recolor: "hue-rotate-180",
  rotate: "rotate-[18deg]",
  effects:
    "drop-shadow-[0_0_14px_rgb(255_0_200/0.9)] outline-[3px] outline-offset-4 outline-tone-red outline-dashed rounded-[22%]",
  crop: "scale-[1.9] translate-x-[22%] translate-y-[18%]",
}

function RuleCard({
  ok,
  caption,
  dark,
  imgClass,
}: {
  ok: boolean
  caption: string
  dark?: boolean
  imgClass?: string
}) {
  return (
    <li className="min-w-0">
      <div
        className={cn(
          "relative flex aspect-square items-center justify-center overflow-hidden rounded-[24px] squircle",
          dark ? "bg-night" : "bg-paper"
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- the icon itself, shown as an example */}
        <img
          src={macwallAppIconSmallPath}
          alt=""
          width={72}
          height={72}
          className={cn("size-[42%]", imgClass)}
        />
        <span
          aria-hidden
          className={cn(
            "absolute top-3 right-3 flex size-6 items-center justify-center rounded-full text-white",
            ok ? "bg-tone-green" : "bg-tone-red"
          )}
        >
          <HugeiconsIcon
            icon={ok ? Tick02Icon : Cancel01Icon}
            strokeWidth={2.5}
            className="size-3.5"
          />
        </span>
      </div>
      <p className={cn("mt-3", type.small, "text-ink-strong")}>
        <span className="sr-only">{ok ? "Do: " : "Don’t: "}</span>
        {caption}
      </p>
    </li>
  )
}

export function IconRules({ data }: { data: AboutData }) {
  const { do: dos, dont } = data.iconRules
  return (
    <li className={cn(bento, bentoPad, "sm:col-span-2 lg:col-span-4")}>
      <h2 className={type.card}>Do and don’t</h2>
      <p className={cn("mt-2 max-w-[40rem]", type.body)}>
        Please don’t redraw or recolor the icon. Use the file as it is.
      </p>
      <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
        {dos.map((rule) => (
          <RuleCard
            key={rule.id}
            ok
            caption={rule.caption}
            dark={rule.id === "dark"}
          />
        ))}
        {dont.map((rule) => (
          <RuleCard
            key={rule.id}
            ok={false}
            caption={rule.caption}
            imgClass={DONT_LOOK[rule.id]}
          />
        ))}
      </ul>
    </li>
  )
}
