import {
  CreditCardAcceptIcon,
  CreditCardNotAcceptIcon,
  FolderVideoIcon,
  Key01Icon,
  LaptopIcon,
  LockComputerIcon,
  MinusSignCircleIcon,
  SystemUpdate01Icon,
  TwentyFourHoursClockIcon,
  WallpaperIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { ReactNode } from "react"

import { Action } from "@/components/product/action"
import { FootnoteRef } from "@/components/product/footnote-ref"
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

import { ComparePrice } from "./compare-price.client"
import { CompareScreen } from "./compare-screen.client"

/**
 * "Free for a day. Yours for good.": Apple's "Keep exploring" compare tile
 * (layout kept; words rewritten on the owner's ask, 2026-12-13).
 * The free trial and Pro for 3 Macs, side by side at every width; the
 * pricing page's slider sells any count from 3 to 99. Only the starting
 * price is shown here (owner, 2026-12-13: the 10-Mac column was removed).
 * Each column is a subgrid of the tile, so every row (picture, name, price,
 * buttons, each spec) lines up across columns while the DOM still reads one
 * whole plan at a time.
 */

const pro = LICENSE_OFFERS.permanent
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
type Screen = "anime" | "nebula" | "ocean"

/** One drawn Mac in a plan's picture, placed in a square box. */
type Device = {
  kind: "laptop" | "display"
  screen: Screen
  /** Width and position inside the square (percent utilities). */
  place: string
}

type Plan = {
  id: "trial" | "pro"
  name: string
  tagline: string
  /** What the picture shows, read out in place of the drawing. */
  pictureLabel: string
  /** One Mac for the trial, two for Pro. */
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
  updates: { title: "Every future update", detail: "included, forever" },
  price: { title: "Pay once", detail: `no subscription, ${macwall.refundWindowDays}-day refund` },
})

const PLANS: readonly Plan[] = [
  {
    id: "trial",
    name: "Free trial",
    tagline: "Everything on, for a whole day.",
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
      macs: { title: "Every Mac", detail: "gets one free trial" },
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
      updates: { title: "The full app", detail: "add a key to keep it" },
      price: { title: "Free", detail: "no card, nothing to cancel" },
    },
  },
  {
    id: "pro",
    name: `Pro · ${pro.maxDevices} Macs`,
    tagline: "Keep everything, on every Mac.",
    pictureLabel:
      "Two Macs, a display and a laptop, playing the live wallpapers “Astronaut in Nebula Drift” and “Aerial Ocean Waves”",
    devices: [
      { kind: "display", screen: "nebula", place: "left-0 top-[12%] w-[74%]" },
      { kind: "laptop", screen: "ocean", place: "right-0 bottom-[14%] w-[66%]" },
    ],
    price: <ComparePrice />,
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
      title: `${pro.maxDevices} Macs to start`,
      detail: `add more, up to ${maxMacs}`,
    }),
  },
]

/*
 * Spec icons: Hugeicons (the site's icon set), 36px, one per row and plan,
 * each chosen for what its own caption says.
 */
type IconData = typeof Key01Icon

const SPEC_ICONS: Record<Plan["id"], Record<SpecId, IconData>> = {
  trial: {
    macs: LaptopIcon,
    catalog: TwentyFourHoursClockIcon,
    lock: LockComputerIcon,
    import: FolderVideoIcon,
    updates: Key01Icon,
    price: CreditCardNotAcceptIcon,
  },
  pro: {
    macs: LaptopIcon,
    catalog: WallpaperIcon,
    lock: LockComputerIcon,
    import: FolderVideoIcon,
    updates: SystemUpdate01Icon,
    price: CreditCardAcceptIcon,
  },
}

function SpecIcon({ icon, muted }: { icon: IconData; muted?: boolean }) {
  return (
    <HugeiconsIcon
      icon={icon}
      strokeWidth={1.5}
      aria-hidden
      className={cn(
        "mx-auto size-9",
        muted ? "text-ink-faint" : "text-ink-strong"
      )}
    />
  )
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
            <CompareScreen file={`compare-screen-${device.screen}`} />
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
      className="row-span-11 grid grid-rows-subgrid px-2 text-center md:px-5"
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
            {spec ? (
              <SpecIcon icon={SPEC_ICONS[plan.id][id]} />
            ) : (
              <SpecIcon icon={MinusSignCircleIcon} muted />
            )}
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
    // Follows the grey incentive band, so it takes no top padding of its own:
    // one band's padding between the two, as on Apple's pages.
    <Section
      tone="alt"
      aria-labelledby="compare-title"
      id="compare"
      className="pt-0 md:pt-0 lg:pt-0"
    >
      <Container width="wide" className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h2
          id="compare-title"
          className="font-system text-[32px] leading-[1.125] font-semibold tracking-[0.004em] text-balance md:text-[48px] md:leading-[1.08] md:tracking-[-0.003em] lg:text-headline"
        >
          Free for a day. Yours for good.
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
          className="rounded-bento bg-paper squircle"
        >
          <div className="mx-auto grid grid-cols-2 px-1 pt-10 pb-12 font-system md:px-5 md:pt-16 md:pb-20 lg:max-w-[50rem]">
            {PLANS.map((plan) => (
              <PlanColumn key={plan.id} plan={plan} />
            ))}
          </div>
        </div>

        <p className="mx-auto mt-6 max-w-[40rem] text-center font-system text-fine text-balance text-ink-soft">
          Need more Macs? One license covers {MACS_PER_KEY} to {maxMacs}, with
          every feature on each, and each extra Mac costs less. Paid once,
          shown in your own currency.
        </p>
      </Container>
    </Section>
  )
}
