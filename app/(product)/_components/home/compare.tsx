import type { ReactNode } from "react"

import { Action } from "@/components/product/action"
import { FootnoteRef } from "@/components/product/footnote-ref"
import { PlusIcon } from "@/components/product/icons"
import { Container, Section } from "@/components/product/layout"
import { MacFrame } from "@/components/product/mac-frame"
import {
  DownloadAction,
  PricingAction,
} from "@/components/product/tracked-action"
import {
  LICENSE_OFFERS,
  licenseOfferCheckoutPath,
} from "@/lib/license/offers.shared"
import {
  macwall,
  macwallCatalog,
  macwallImportFormatsLabel,
  macwallLockScreenMacOSVersion,
  macwallTrial,
} from "@/lib/macwall-site"
import { MACS_PER_KEY, maxExtraSeats } from "@/lib/pricing/mac-seats"
import { MARKETING_GET_PRO_CTA } from "@/lib/pricing/marketing-pricing"
import { cn } from "@/lib/utils"

import { ComparePicker, type ComparePlanId } from "./compare-picker.client"
import { ComparePrice } from "./compare-price.client"
import { HomePicture } from "./family"

/**
 * "Which MacWall is right for you?": Apple's "Keep exploring" compare tile.
 * The free trial and one Pro license shown at two Mac counts (3 and 10);
 * the pricing page's slider sells any
 * count from 3 to 99. Three columns side by side. Each column is a subgrid of the tile, so every
 * row (picture, name, price, buttons, each spec) lines up across columns
 * while the DOM still reads one whole plan at a time. Below 768px two plans
 * show side by side, each under a menu that picks it (`ComparePicker`), as
 * on Apple's phone compare: no column is ever cut by the card's edge.
 */

const pro = LICENSE_OFFERS.permanent
const tenMacs = LICENSE_OFFERS.permanent_10
const maxMacs = MACS_PER_KEY + maxExtraSeats(1)

/** The live Lock Screen's floor without the release name: "macOS 26". */
const LOCK_SCREEN_MACOS = macwallLockScreenMacOSVersion.replace(
  /\s*\(.*\)$/,
  ""
)

type SpecId = "macs" | "catalog" | "lock" | "import" | "updates" | "price"

/**
 * A two-line caption, or null when the plan doesn't include it. `footnote`
 * marks the detail with the footer note that qualifies it.
 */
type Spec = { title: string; detail: string; footnote?: number } | null

/** A wallpaper on one of the drawn Macs in a plan's picture. */
type Screen = "anime" | "forest-meadow" | "island-cottage" | "nebula" | "ocean"

/** One drawn Mac in a plan's picture, placed in a square box. */
type Device = {
  kind: "laptop" | "display"
  screen: Screen
  /** Width and position inside the square (percent utilities). */
  place: string
}

type Plan = {
  id: ComparePlanId
  name: string
  tagline: string
  /** What the picture shows, read out in place of the drawing. */
  pictureLabel: string
  /** One Mac for the trial, two for Pro on 3 Macs, three for 10 Macs. */
  devices: readonly Device[]
  price: ReactNode
  primary: ReactNode
  learnMore: { href: string; label: string }
  specs: Record<SpecId, Spec>
}

const SPEC_ORDER: readonly SpecId[] = [
  "macs",
  "catalog",
  "lock",
  "import",
  "updates",
  "price",
]

const paidSpecs = (macs: Spec): Record<SpecId, Spec> => ({
  macs,
  catalog: {
    title: `${macwallCatalog.liveCountLabel} live wallpapers`,
    detail: "most in 4K",
  },
  lock: {
    title: "Live Lock Screen",
    detail: `on ${LOCK_SCREEN_MACOS} or later`,
    footnote: 1,
  },
  import: {
    title: "Import your own videos",
    detail: macwallImportFormatsLabel,
  },
  updates: { title: "Every future update", detail: "included" },
  price: { title: "Pay once", detail: "no subscription" },
})

const PLANS: readonly Plan[] = [
  {
    id: "trial",
    name: "Free trial",
    tagline: "Every live wallpaper, free for a day.",
    pictureLabel:
      "A Mac playing the live wallpaper “Sleepy Rainy Evening”, a city at dusk",
    devices: [
      {
        kind: "laptop",
        screen: "anime",
        place: "inset-x-[3%] top-1/2 -translate-y-1/2",
      },
    ],
    price: (
      <>
        <span className="block text-ink-strong">
          Free for {macwallTrial.hours} hours
          <FootnoteRef n={2} />
        </span>
        <span className="block text-ink-soft">Email only, no card</span>
      </>
    ),
    primary: (
      <DownloadAction location="home_compare_trial" variant="primary" size="md">
        Download
      </DownloadAction>
    ),
    learnMore: { href: "/download", label: "Learn more about the trial" },
    specs: {
      macs: { title: "Any Mac", detail: "one trial per Mac" },
      catalog: {
        title: `${macwallCatalog.liveCountLabel} live wallpapers`,
        detail: `for ${macwallTrial.hours} hours`,
      },
      lock: {
        title: "Live Lock Screen",
        detail: `on ${LOCK_SCREEN_MACOS} or later`,
        footnote: 1,
      },
      import: null,
      updates: { title: "The same app as Pro", detail: "add a key to keep it" },
      price: { title: "Free", detail: "nothing to cancel" },
    },
  },
  {
    id: "pro",
    name: `Pro · ${pro.maxDevices} Macs`,
    tagline: `${macwall.name} for you, on up to ${pro.maxDevices} Macs.`,
    pictureLabel:
      "Two Macs, a display and a laptop, playing the live wallpapers “Astronaut in Nebula Drift” and “Aerial Ocean Waves”",
    devices: [
      { kind: "display", screen: "nebula", place: "left-0 top-[12%] w-[74%]" },
      { kind: "laptop", screen: "ocean", place: "right-0 bottom-[14%] w-[66%]" },
    ],
    price: <ComparePrice plan="pro" />,
    primary: (
      <PricingAction
        href={licenseOfferCheckoutPath("permanent")}
        location="home_compare_pro"
        variant="primary"
        size="md"
      >
        {MARKETING_GET_PRO_CTA}
      </PricingAction>
    ),
    learnMore: { href: "/pricing", label: "Learn more about Pro" },
    specs: paidSpecs({
      title: `Up to ${pro.maxDevices} Macs`,
      detail: "on one license key",
    }),
  },
  {
    id: "pro-plus",
    name: `Pro · ${tenMacs.maxDevices} Macs`,
    tagline: `For a household or studio. One license, any count from ${MACS_PER_KEY} to ${maxMacs}.`,
    pictureLabel:
      "Three Macs, a display and two laptops, each playing a different live wallpaper: a sunlit forest meadow, a cottage on a lake at dawn and ocean surf",
    devices: [
      {
        kind: "display",
        screen: "forest-meadow",
        place: "left-[19%] top-[10%] w-[62%]",
      },
      {
        kind: "laptop",
        screen: "island-cottage",
        place: "left-0 bottom-[16%] w-[48%]",
      },
      {
        kind: "laptop",
        screen: "ocean",
        place: "right-0 bottom-[16%] w-[48%]",
      },
    ],
    price: <ComparePrice plan="pro-plus" />,
    primary: (
      <PricingAction
        href={licenseOfferCheckoutPath("permanent_10")}
        location="home_compare_pro_plus"
        variant="primary"
        size="md"
      >
        {MARKETING_GET_PRO_CTA}
      </PricingAction>
    ),
    learnMore: {
      href: "/pricing",
      label: "Learn more about Pro for more Macs",
    },
    specs: paidSpecs({
      title: `Up to ${tenMacs.maxDevices} Macs`,
      detail: "One license, paid once",
    }),
  },
]

/* Spec glyphs: 36px line drawings, one per row. */

function SpecGlyph({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 36 36"
      className="mx-auto size-9 text-ink-strong"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable={false}
    >
      {children}
    </svg>
  )
}

const SPEC_GLYPHS: Record<SpecId, ReactNode> = {
  macs: (
    <SpecGlyph>
      <rect x="4" y="9" width="20" height="13" rx="2" />
      <path d="M2 26h24" />
      <rect x="22" y="14" width="12" height="9" rx="1.5" />
      <path d="M28 23v4M25 27h6" />
    </SpecGlyph>
  ),
  catalog: (
    <SpecGlyph>
      <rect x="4" y="6" width="12" height="10" rx="2" />
      <rect x="20" y="6" width="12" height="10" rx="2" />
      <rect x="4" y="20" width="12" height="10" rx="2" />
      <rect x="20" y="20" width="12" height="10" rx="2" />
      <path d="M24.5 22.5v5l4-2.5z" />
    </SpecGlyph>
  ),
  lock: (
    <SpecGlyph>
      <rect x="8" y="16" width="20" height="15" rx="3" />
      <path d="M12 16v-4a6 6 0 0 1 12 0v4M18 22v3" />
    </SpecGlyph>
  ),
  import: (
    <SpecGlyph>
      <path d="M18 4v15m0 0-5-5m5 5 5-5" />
      <path d="M5 20v7a3 3 0 0 0 3 3h20a3 3 0 0 0 3-3v-7" />
    </SpecGlyph>
  ),
  updates: (
    <SpecGlyph>
      <path d="M29 15a11 11 0 0 0-20-4M7 21a11 11 0 0 0 20 4" />
      <path d="M8 5v6h6M28 31v-6h-6" />
    </SpecGlyph>
  ),
  price: (
    <SpecGlyph>
      <path d="M5 18V7a2 2 0 0 1 2-2h11l13 13-13 13z" />
      <circle cx="12" cy="12" r="2" />
    </SpecGlyph>
  ),
}

/** "Not in this plan": a ringed minus on the spec glyphs' grid and stroke. */
function NotIncluded() {
  return (
    <svg
      viewBox="0 0 36 36"
      className="mx-auto size-9 text-ink-faint"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      aria-hidden
      focusable={false}
    >
      <circle cx="18" cy="18" r="12" />
      <path d="M12.5 18h11" />
    </svg>
  )
}

/**
 * Below md only the two plans picked in `ComparePicker` show, the second one
 * last. Whole class strings, so Tailwind sees each one.
 */
const PHONE_VISIBILITY: Record<ComparePlanId, string> = {
  trial:
    "max-md:hidden max-md:group-data-[a=trial]/compare:grid max-md:group-data-[b=trial]/compare:grid max-md:group-data-[b=trial]/compare:order-last",
  pro: "max-md:hidden max-md:group-data-[a=pro]/compare:grid max-md:group-data-[b=pro]/compare:grid max-md:group-data-[b=pro]/compare:order-last",
  "pro-plus":
    "max-md:hidden max-md:group-data-[a=pro-plus]/compare:grid max-md:group-data-[b=pro-plus]/compare:grid max-md:group-data-[b=pro-plus]/compare:order-last",
}

/**
 * A plan's picture: our own drawn Macs (never a product photo), each
 * playing a real MacWall wallpaper. More Macs as the plan covers more.
 */
function PlanPicture({ plan }: { plan: Plan }) {
  return (
    <div
      role="img"
      aria-label={plan.pictureLabel}
      data-media-slot="filled"
      className="relative mx-auto aspect-square w-full max-w-[11rem] md:max-w-[13rem]"
    >
      {plan.devices.map((device, index) => (
        <div key={index} className={cn("absolute", device.place)}>
          <MacFrame
            kind={device.kind}
            screen={device.kind === "display" ? "16 / 9" : undefined}
          >
            <HomePicture
              file={`compare-screen-${device.screen}`}
              width={640}
              height={415}
              half={false}
              sizes="(min-width: 768px) 9rem, 7.5rem"
              alt=""
            />
          </MacFrame>
        </div>
      ))}
    </div>
  )
}

function PlanColumn({ plan }: { plan: Plan }) {
  const titleId = `compare-plan-${plan.id}`
  return (
    // Spans 11 rows of the tile: media, name, price, actions, rule and the
    // six SPEC_ORDER rows. Update the span if a row is added.
    <div
      role="group"
      aria-labelledby={titleId}
      className={cn(
        "row-span-11 grid grid-rows-subgrid px-2 text-center md:px-5",
        PHONE_VISIBILITY[plan.id]
      )}
    >
      <PlanPicture plan={plan} />
      <div className="pt-8">
        <h3
          id={titleId}
          className="text-[21px] leading-[1.19] font-semibold tracking-[0.011em] md:text-[24px] md:leading-[1.17] md:tracking-[0.009em]"
        >
          {plan.name}
        </h3>
        <p className="mx-auto mt-2 max-w-[16rem] text-[14px] leading-[1.43] tracking-[-0.016em] text-balance text-ink-strong md:text-[17px] md:leading-[1.47] md:tracking-[-0.022em]">
          {plan.tagline}
        </p>
      </div>
      <p className="pt-4 text-[14px] leading-[1.43] font-semibold tracking-[-0.016em]">
        {plan.price}
      </p>
      {/* content-start: when one plan's buttons wrap to two lines, the
          others' single line stays level with its first line. */}
      <div className="flex flex-wrap content-start items-center justify-center gap-x-5 gap-y-3 pt-6">
        {plan.primary}
        <Action
          href={plan.learnMore.href}
          variant="link"
          size="md"
          chevron
          aria-label={plan.learnMore.label}
        >
          Learn more
        </Action>
      </div>
      <div aria-hidden className="mt-10 mb-2 border-t border-line" />
      {SPEC_ORDER.map((id) => {
        const spec = plan.specs[id]
        return (
          <div key={id} className="pt-8">
            {spec ? SPEC_GLYPHS[id] : <NotIncluded />}
            <p className="mx-auto mt-3 max-w-[14rem] text-[14px] leading-[1.43] tracking-[-0.016em] text-balance">
              {spec ? (
                <>
                  <span className="block font-semibold text-ink-strong">
                    {spec.title}
                  </span>
                  <span className="block text-ink-soft">
                    {spec.detail}
                    {spec.footnote ? <FootnoteRef n={spec.footnote} /> : null}
                  </span>
                </>
              ) : (
                <span className="block text-ink-soft">
                  {id === "import"
                    ? "Importing your own videos needs Pro"
                    : "Not included"}
                </span>
              )}
            </p>
          </div>
        )
      })}
    </div>
  )
}

export function Compare() {
  return (
    <Section tone="alt" aria-labelledby="compare-title" id="compare">
      <Container width="wide" className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h2
          id="compare-title"
          className="font-system text-[32px] leading-[1.125] font-semibold tracking-[0.004em] text-balance md:text-[48px] md:leading-[1.08] md:tracking-[-0.003em] lg:text-headline"
        >
          Which {macwall.name} is right for you?
        </h2>
        <PricingAction
          location="home_compare"
          variant="link"
          chevron
          className="self-start md:mb-2 md:self-auto"
        >
          Compare all plans
        </PricingAction>
      </Container>

      {/* On the 1260 column with its title, so both share one left edge. */}
      <Container width="wide" className="mt-10 md:mt-12">
        <div
          role="region"
          aria-label="Plan comparison"
          className="rounded-tile bg-paper squircle"
        >
          <ComparePicker
            plans={PLANS.map(({ id, name }) => ({ id, name }))}
            initial={["trial", "pro"]}
          >
            <div className="grid grid-cols-2 px-1 pt-10 pb-12 font-system md:grid-cols-3 md:px-5 md:pt-16 md:pb-20">
              {PLANS.map((plan) => (
                <PlanColumn key={plan.id} plan={plan} />
              ))}
            </div>
          </ComparePicker>
        </div>

        <p className="mx-auto mt-6 max-w-[40rem] text-center font-system text-fine text-balance text-ink-soft">
          One Pro license, any number of Macs from {MACS_PER_KEY} to {maxMacs},
          with the same features at every count. Prices are one-time and may
          show in your local currency.
        </p>

        {/* Apple's dark "compare all" pill closes the tile. It stays put:
            floating over the card, it covered the spec rows. */}
        <div className="mt-8 flex justify-center md:mt-10">
          <PricingAction
            location="home_compare_sticky"
            variant="ink"
            size="lg"
            className="gap-2.5 pr-3"
          >
            Compare all plans
            <span
              aria-hidden
              className="flex size-6 items-center justify-center rounded-full border border-white/70"
            >
              <PlusIcon className="size-3" />
            </span>
          </PricingAction>
        </div>
      </Container>
    </Section>
  )
}
