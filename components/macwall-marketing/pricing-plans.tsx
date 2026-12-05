"use client"

import {
  ArrowDataTransferHorizontalIcon,
  ArrowRight01Icon,
  BatteryCharging01Icon,
  ComputerIcon,
  DiscountTag01Icon,
  FileImportIcon,
  GiftIcon,
  InfinityCircleIcon,
  LaptopCheckIcon,
  LaptopIcon,
  Layers01Icon,
  MusicNote01Icon,
  SparklesIcon,
  SquareLock02Icon,
  Tick02Icon,
  Video01Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import { useState, type ReactNode } from "react"

import { TrackedPricingButton } from "@/components/analytics/tracked-marketing-buttons"
import { GiftCreditRow } from "@/components/macwall-marketing/gift-credit-row"
import { useMarketingPricing } from "@/components/marketing/marketing-pricing-context"
import { PricingPriceDisplay } from "@/components/macwall-marketing/pricing-price-display"
import { useMacSeatSummary } from "@/components/macwall-marketing/mac-seat-picker"
import { macwallPricingCopy as p } from "@/lib/macwall-pricing-copy"
import { macwall } from "@/lib/macwall-site"
import {
  freeKeyBonusMacs,
  MACS_PER_KEY,
  maxExtraSeats,
} from "@/lib/pricing/mac-seats"
import { cn } from "@/lib/utils"

/** Lowest Pro+ pack. 3 Macs stays on the Pro card. */
const MIN_MORE_MACS = 5
/** Opens here: 10 paid Macs includes the free 1-Mac license. */
const DEFAULT_MORE_MACS = 10
const MAX_MORE_MACS = MACS_PER_KEY + maxExtraSeats(1)

type Tone = "featured" | "default"

/** Copy-driven so feature lines can change in `macwall-pricing-copy` alone. */
function featureIcon(feature: string): IconSvgElement {
  const line = feature.toLowerCase()
  if (line.includes("switch macs")) return ArrowDataTransferHorizontalIcon
  if (line.includes("lower price")) return DiscountTag01Icon
  if (line.includes("works on up to")) return LaptopCheckIcon
  if (line.includes("bend") || line.includes("lid")) return LaptopIcon
  if (line.includes("wallpaper")) return Video01Icon
  if (line.includes("lock screen") || line.includes("screen saver"))
    return SquareLock02Icon
  if (line.includes("import") || line.includes("your own"))
    return FileImportIcon
  if (line.includes("music")) return MusicNote01Icon
  if (line.includes("display") || line.includes("hardware")) return ComputerIcon
  if (line.includes("battery") || line.includes("pauses"))
    return BatteryCharging01Icon
  if (line.includes("payment") || line.includes("update"))
    return InfinityCircleIcon
  return Tick02Icon
}

/** Bold the Mac count inside a feature line ("Works on up to 10 Macs"). */
function emphasizeMacs(feature: string): ReactNode {
  const match = feature.match(/\d+ Macs?/)
  if (!match || match.index === undefined) return feature
  return (
    <>
      {feature.slice(0, match.index)}
      <span className="font-medium text-white">{match[0]}</span>
      {feature.slice(match.index + match[0].length)}
    </>
  )
}

function withMacCount(features: readonly string[], macs: number): string[] {
  return features.map((feature) =>
    /works on up to \d+ macs?/i.test(feature)
      ? `Works on up to ${macs} Macs`
      : feature
  )
}

/** Cards stay short: drop version qualifiers like "(macOS 26+)". */
function cardFeatures(features: readonly string[]): string[] {
  return features.map((feature) => feature.replace(/\s*\(macOS[^)]*\)/i, ""))
}

function stripColon(label: string): string {
  return label.replace(/:\s*$/, "")
}

/** Hairline with a centred label, like a section break inside the card. */
function LabelledRule({
  children,
  tone,
}: Readonly<{ children: ReactNode; tone: Tone }>) {
  const line = cn(
    "h-px flex-1",
    tone === "featured" ? "bg-blue-400/20" : "bg-white/[0.08]"
  )
  return (
    <div className="flex items-center gap-3 text-[12px] text-zinc-400">
      <span aria-hidden className={line} />
      <span className="shrink-0">{children}</span>
      <span aria-hidden className={line} />
    </div>
  )
}

/**
 * Two-layer card: a thin outer shell holding a raised glass panel (plan,
 * price, CTA) above a plain feature list.
 */
function PlanCard({
  id,
  tone,
  icon,
  title,
  subtitle,
  headerAside,
  price,
  priceMajor,
  currency,
  locale,
  localPriceHint,
  control,
  action,
  offer,
  featuresLabel,
  features,
}: Readonly<{
  id: string
  tone: Tone
  icon: IconSvgElement
  title: string
  subtitle: string
  headerAside?: ReactNode
  price: string
  priceMajor: number
  currency: string
  locale: string
  localPriceHint: string | null
  /** Thin slider under the title. Stepper sits in the title row, so this stays one line tall. */
  control?: ReactNode
  offer?: ReactNode
  action: ReactNode
  featuresLabel: string
  features: readonly string[]
}>) {
  const featured = tone === "featured"

  return (
    <article
      aria-labelledby={id}
      className={cn(
        "relative flex h-full flex-col rounded-2xl border p-1.5 backdrop-blur-xl",
        "md:row-span-6 md:grid md:h-auto md:grid-rows-subgrid",
        featured
          ? "border-blue-500/25 bg-blue-950/[0.08] shadow-[0_40px_120px_-50px_rgba(37,99,235,0.7)]"
          : "border-white/[0.08] bg-white/[0.012] shadow-xl"
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border p-5 sm:p-6",
          "md:row-span-5 md:grid md:grid-rows-subgrid",
          featured
            ? "border-blue-400/20 bg-[linear-gradient(180deg,rgba(37,99,235,0.16)_0%,rgba(37,99,235,0.04)_100%)]"
            : "border-white/[0.07] bg-white/[0.03]"
        )}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-40"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.02) 45%, rgba(0,0,0,0) 100%)",
          }}
        />
        {featured ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-blue-300/70 to-transparent"
          />
        ) : null}

        <div className="relative md:contents">
          <div className="relative">
            <div className="flex min-h-7 items-center justify-between gap-3">
              <h2
                id={id}
                className="flex items-center gap-2 text-[15px] leading-none font-medium text-zinc-200"
              >
                <HugeiconsIcon
                  icon={icon}
                  size={17}
                  strokeWidth={1.75}
                  className={featured ? "text-blue-300" : "text-zinc-400"}
                  aria-hidden
                />
                {title}
              </h2>
              {headerAside}
            </div>
            {control ? (
              <div className="absolute inset-x-0 top-full z-10 mt-2.5">{control}</div>
            ) : null}
          </div>

          <div className="mt-8">
            <PricingPriceDisplay
              price={price}
              priceMajor={priceMajor}
              currency={currency}
              locale={locale}
              className="font-display text-[52px] leading-[0.9] font-normal tracking-tight text-white"
            />
            <p className="mt-2 min-h-4 text-[13px] leading-4 text-zinc-400 tabular-nums">
              {localPriceHint}
            </p>
          </div>
          {/* Every plan is paid once; say so at the price so nobody reads it as monthly. */}
          <p className="mt-3 text-[13px] leading-5 font-medium text-zinc-200">
            One-time payment · No subscription
          </p>
          <p className="mt-1 text-[13px] leading-5 text-zinc-400">{subtitle}</p>

          <div className="mt-4">
            {action}
            {offer}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-5 px-4 pt-5 pb-5 sm:px-5">
        <LabelledRule tone={tone}>{featuresLabel}</LabelledRule>
        <ul role="list" className="space-y-3">
          {features.map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-3 text-[14px] leading-5 text-zinc-300"
            >
              <HugeiconsIcon
                icon={featureIcon(feature)}
                size={17}
                strokeWidth={1.75}
                className={cn(
                  "mt-px shrink-0",
                  featured ? "text-blue-400" : "text-zinc-500"
                )}
                aria-hidden
              />
              <span className="min-w-0">{emphasizeMacs(feature)}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}

type MacCountProps = Readonly<{
  macs: number
  min: number
  max: number
  onChange: (macs: number) => void
}>

/** The − / readout / + pill on the Pro+ card. */
function PillStepper({
  readout,
  atMin,
  atMax,
  onDecrease,
  onIncrease,
  decreaseLabel,
  increaseLabel,
  readoutWidth = "4.75rem",
}: Readonly<{
  readout: string
  atMin: boolean
  atMax: boolean
  onDecrease: () => void
  onIncrease: () => void
  decreaseLabel: string
  increaseLabel: string
  readoutWidth?: string
}>) {
  return (
    <div className="flex shrink-0 items-center rounded-full border border-white/[0.08] bg-black/30 p-0.5">
      <button
        type="button"
        aria-label={decreaseLabel}
        disabled={atMin}
        onClick={onDecrease}
        className="flex size-7 items-center justify-center rounded-full text-[16px] leading-none text-zinc-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:text-zinc-600 disabled:hover:bg-transparent"
      >
        −
      </button>
      <span
        className="text-center text-[12px] leading-4 font-medium text-white tabular-nums"
        style={{ minWidth: readoutWidth }}
      >
        {readout}
      </span>
      <button
        type="button"
        aria-label={increaseLabel}
        disabled={atMax}
        onClick={onIncrease}
        className="flex size-7 items-center justify-center rounded-full text-[16px] leading-none text-zinc-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:text-zinc-600 disabled:hover:bg-transparent"
      >
        +
      </button>
    </div>
  )
}

/** Sits on the title row. */
function MacStepper({ macs, min, max, onChange }: MacCountProps) {
  return (
    <PillStepper
      readout={`${macs} Macs`}
      atMin={macs <= min}
      atMax={macs >= max}
      onDecrease={() => onChange(macs - 1)}
      onIncrease={() => onChange(macs + 1)}
      decreaseLabel="Fewer Macs"
      increaseLabel="More Macs"
    />
  )
}

/** One thin line under the title. Keeps the price row level with the other card. */
function MacSlider({ macs, min, max, onChange }: MacCountProps) {
  return (
    <label className="flex items-center gap-3">
      <span className="shrink-0 text-[13px] leading-none text-zinc-400">
        How many Macs
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={macs}
        aria-label="Number of Macs"
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-1.5 min-w-0 flex-1 cursor-pointer appearance-none rounded-full bg-white/15 accent-white"
      />
    </label>
  )
}

const ctaBase =
  "inline-flex h-11 w-full items-center justify-center rounded-xl px-5 text-[15px] font-semibold no-underline transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-black"

const offerShell =
  "mt-3 flex w-full items-center gap-3 rounded-xl border border-white/[0.14] bg-white/[0.06] px-3 py-3 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"

const offerInteractive =
  "no-underline transition-colors hover:border-white/20 hover:bg-white/[0.06]"

function OfferMark({ icon }: Readonly<{ icon: IconSvgElement }>) {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-blue-500 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]">
      <HugeiconsIcon icon={icon} size={16} strokeWidth={1.75} aria-hidden />
    </span>
  )
}

function OfferCopy({
  title,
  detail,
}: Readonly<{ title: string; detail: string }>) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block text-[13px] leading-4 font-medium text-white">
        {title}
      </span>
      <span className="mt-0.5 block text-[12px] leading-4 text-zinc-400">
        {detail}
      </span>
    </span>
  )
}

/**
 * Two cards. The left one is Pro for 3 Macs. The right one opens on 10
 * Macs, which includes one free Mac for a friend, and can be set from 5 up.
 */
export function PricingPlans({
  checkoutUrl,
}: Readonly<{ checkoutUrl: string }>) {
  const pricing = useMarketingPricing()
  const plans = p.plans
  const [macs, setMacs] = useState(DEFAULT_MORE_MACS)
  const count = Math.min(MAX_MORE_MACS, Math.max(MIN_MORE_MACS, macs))
  const seat = useMacSeatSummary(1, count - MACS_PER_KEY, checkoutUrl)
  const ten = useMacSeatSummary(1, 10 - MACS_PER_KEY, checkoutUrl)
  const seatBonus = freeKeyBonusMacs(1, count)
  const licensedMacs = count + seatBonus

  return (
    <div className="mx-auto max-w-[46rem]">
      <GiftCreditRow />
      <div className="mt-4 grid grid-cols-1 items-stretch gap-4 sm:gap-5 md:grid-cols-2 md:grid-rows-[auto_auto_auto_auto_auto_1fr] md:gap-x-5 md:gap-y-0">
      <PlanCard
        id="tier-pro"
        tone="featured"
        icon={SparklesIcon}
        title={plans.pro.title}
        subtitle={plans.pro.subtitle}
        headerAside={
          <span className="flex shrink-0 items-center gap-1.5">
            <span className="rounded-full border border-white/[0.08] bg-white/[0.12] px-2.5 py-1 text-[12px] leading-none text-white">
              3 Macs
            </span>
            <span className="rounded-full border border-blue-400/30 bg-blue-500/10 px-2.5 py-1 text-[11px] leading-none text-blue-200">
              {plans.pro.badge}
            </span>
          </span>
        }
        price={pricing.permanentPrice}
        priceMajor={pricing.permanentPriceMajor}
        currency={pricing.currency}
        locale={pricing.locale}
        localPriceHint={pricing.permanentLocalHint}
        featuresLabel={stripColon(plans.pro.featuresPrefix)}
        features={cardFeatures(p.pro.features)}
        action={
          <TrackedPricingButton
            href={checkoutUrl}
            location="pricing_card_permanent"
            ariaLabel={pricing.buyProAria}
            size="pill"
            className={cn(
              ctaBase,
              "bg-gradient-to-b from-blue-500 to-blue-600 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_28px_-6px_rgba(37,99,235,0.55)] hover:from-blue-400 hover:to-blue-600 focus-visible:ring-blue-400"
            )}
          >
            {pricing.getProCta}
          </TrackedPricingButton>
        }
      />

      <PlanCard
        id="tier-pro-plus"
        tone="default"
        icon={Layers01Icon}
        title={plans.proPlus.title}
        subtitle={plans.proPlus.subtitle}
        headerAside={
          <MacStepper
            macs={count}
            min={MIN_MORE_MACS}
            max={MAX_MORE_MACS}
            onChange={setMacs}
          />
        }
        control={
          <MacSlider
            macs={count}
            min={MIN_MORE_MACS}
            max={MAX_MORE_MACS}
            onChange={setMacs}
          />
        }
        price={seat.charge}
        priceMajor={seat.chargeMajor}
        currency={seat.currency}
        locale={seat.locale}
        localPriceHint={seat.usdHint}
        featuresLabel={stripColon(plans.proPlus.featuresPrefix)}
        features={cardFeatures(withMacCount(p.proPlus.features, licensedMacs))}
        action={
          <TrackedPricingButton
            href={seat.href}
            location={`pricing_multi_mac_${seat.macs}`}
            ariaLabel={`Get ${macwall.name} Pro+ for ${seat.macs} Macs at ${seat.charge}, one-time purchase${
              seatBonus > 0
                ? ". Includes 1 free 1-Mac license for a friend"
                : ""
            }`}
            size="pill"
            className={cn(
              ctaBase,
              "bg-gradient-to-b from-white/[0.14] to-white/[0.06] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] ring-1 ring-white/10 ring-inset hover:from-white/[0.2] hover:to-white/[0.08] focus-visible:ring-white/60"
            )}
          >
            {pricing.getProPlusCta}
          </TrackedPricingButton>
        }
        offer={
          seatBonus > 0 ? (
            <p className={offerShell}>
              <OfferMark icon={Tick02Icon} />
              <OfferCopy
                title="1 free license for a friend"
                detail="1 Mac. They can share it with anyone."
              />
            </p>
          ) : (
            <button
              type="button"
              onClick={() => setMacs(10)}
              aria-label={`10 or more Macs includes 1 free 1-Mac license for a friend. They can share it with anyone. 10 Macs for ${ten.charge}`}
              className={cn(offerShell, offerInteractive)}
            >
              <OfferMark icon={GiftIcon} />
              <OfferCopy
                title="10+ Macs"
                detail="1 free license for a friend"
              />
              <span className="flex shrink-0 items-center gap-1 text-[13px] font-medium text-white tabular-nums">
                {ten.charge}
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  size={14}
                  strokeWidth={1.75}
                  className="text-zinc-500"
                  aria-hidden
                />
              </span>
            </button>
          )
        }
      />
      </div>
    </div>
  )
}
