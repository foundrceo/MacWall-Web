import {
  CreditCardAcceptIcon,
  CreditCardNotAcceptIcon,
  FolderVideoIcon,
  Key01Icon,
  LaptopIcon,
  LockComputerIcon,
  SystemUpdate01Icon,
  Calendar03Icon,
  WallpaperIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { ReactNode } from "react"

import { Action } from "@/components/product/action"
import { GetMacWall } from "@/components/product/get-macwall"
import { Container, Section } from "@/components/product/layout"
import { DesktopCapture } from "@/components/product/desktop-capture"
import { PricingAction } from "@/components/product/tracked-action"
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

import { ComparePrice } from "./compare-price.client"

/**
 * "Free for 3 days. Yours for good.": Apple's "Keep exploring" compare tile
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

type Spec = { title: string; detail: string }

type Plan = {
  id: "trial" | "pro"
  name: string
  tagline: string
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
    title: `Catalog of ${macwallCatalog.liveCountLabel} live wallpaper entries`,
    detail: "most labeled 4K",
  },
  lock: {
    title: "Live Lock Screen",
    detail: `on ${LOCK_SCREEN_MACOS} or later`,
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
    tagline: "Try your own videos for 3 days.",
    price: (
      <>
        <span className="block text-ink-strong">
          Free for {macwallTrial.days} days
        </span>
        <span className="block text-ink-soft">Email only, no card</span>
      </>
    ),
    primary: (
      <GetMacWall location="home_compare_trial" variant="primary" size="md">
        Download
      </GetMacWall>
    ),
    learnMore: { href: "/download", label: "Learn more about the trial" },
    specs: {
      macs: { title: "Every Mac", detail: "gets one free trial" },
      catalog: {
        title: `Catalog of ${macwallCatalog.liveCountLabel} live wallpaper entries`,
        detail: `for ${macwallTrial.days} days`,
      },
      lock: {
        title: "Live Lock Screen",
        detail: `on ${LOCK_SCREEN_MACOS} or later`,
      },
      import: {
        title: "Import your own videos",
        detail: macwallImportFormatsLabel,
      },
      updates: { title: "Private Library", detail: "public uploads need Pro" },
      price: { title: "Free", detail: "no card, nothing to cancel" },
    },
  },
  {
    id: "pro",
    name: `Pro · ${pro.maxDevices} Macs`,
    tagline: "Keep everything, on every Mac.",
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
    catalog: Calendar03Icon,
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

function SpecIcon({ icon }: { icon: IconData }) {
  return (
    <HugeiconsIcon
      icon={icon}
      strokeWidth={1.5}
      aria-hidden
      className="mx-auto size-9 text-ink-strong"
    />
  )
}

function PlanPicture({ plan }: { plan: Plan }) {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[11rem] md:max-w-[13rem]">
      {plan.id === "trial" ? (
        <DesktopCapture name="StillLock" className="absolute top-1/2 w-full -translate-y-1/2" />
      ) : (
        <>
          <DesktopCapture name="StillLock1" className="absolute top-[18%] left-0 w-1/2" />
          <DesktopCapture name="StillLock2" className="absolute top-[18%] right-0 w-1/2" />
          <DesktopCapture name="StillHome2" className="absolute bottom-[18%] left-1/2 w-2/3 -translate-x-1/2" />
        </>
      )}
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
            <SpecIcon icon={SPEC_ICONS[plan.id][id]} />
            <p className="mx-auto mt-3 max-w-[14rem] text-[14px] leading-[1.43] tracking-[-0.016em] text-balance">
              <span className="block font-semibold text-ink-strong">
                {spec.title}
              </span>
              <span className="block text-ink-soft">{spec.detail}</span>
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
          Free for {macwallTrial.days} days. Yours for good.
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
