import { MacWallAppIcon } from "@/components/brand/app-icon"
import { Faq } from "@/components/product/faq"
import { GetMacWall } from "@/components/product/get-macwall"
import { Container, RenderWhenNear, Section } from "@/components/product/layout"
import { PricingAction } from "@/components/product/tracked-action"
import { macwallHomeFaq } from "@/lib/macwall-pricing-copy"
import { macwallTrial } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

import { Compare } from "./compare"
import { Family } from "./family"
import { Highlights } from "./highlights"
import { Incentives } from "./incentives"
import { StoryBend } from "./story-bend"
import { StoryCatalog } from "./story-catalog"
import { StoryDepth } from "./story-depth"
import { StoryLockScreen } from "./story-lock-screen"
import { StoryMusic } from "./story-music"
import { StoryNotch } from "./story-notch"
import { StoryBattery, StoryPerformance } from "./story-performance"

/**
 * Everything on the landing page after the hero, shared by the home and the
 * paid-traffic /tiktok page (owner, 2026-12-13: /tiktok uses the same
 * landing page with its own hero text). Bands below the first screens
 * render as they near the view (`RenderWhenNear`).
 */
export function LandingSections() {
  return (
    <>
      {/* Bands end on part of a pixel and `RenderWhenNear` clips to whole ones,
          so the white page showed as a line between two dark bands. Bands of
          one colour share a backing of it. */}
      <div className="bg-night">
        <Highlights />
        {/* Everything below the first screens renders as it nears the view. */}
        <RenderWhenNear>
          <StoryCatalog />
        </RenderWhenNear>
        <RenderWhenNear>
          <StoryLockScreen />
        </RenderWhenNear>
        <RenderWhenNear>
          <StoryDepth />
        </RenderWhenNear>
      </div>
      <RenderWhenNear>
        <StoryBend />
      </RenderWhenNear>
      <RenderWhenNear>
        <StoryMusic />
      </RenderWhenNear>
      <RenderWhenNear>
        <StoryNotch />
      </RenderWhenNear>
      <RenderWhenNear>
        <StoryPerformance />
        <StoryBattery />
      </RenderWhenNear>
      <div className="bg-paper-alt">
        <RenderWhenNear>
          <Family />
        </RenderWhenNear>
        <RenderWhenNear>
          <Incentives />
        </RenderWhenNear>
        <RenderWhenNear>
          <Compare />
        </RenderWhenNear>
      </div>
      <RenderWhenNear>
        <Faq
          items={macwallHomeFaq}
          more={{
            lead: "Still wondering about something?",
            label: "Read the full FAQ",
            href: "/faq",
          }}
        />
      </RenderWhenNear>
      <LandingCta />
    </>
  )
}

function LandingCta() {
  const pill =
    "h-12 px-5 text-[15px] tracking-[-0.016em] max-[375px]:w-56 md:h-[52px] md:px-7"

  return (
    <Section
      tone="light"
      space="none"
      aria-labelledby="landing-cta-title"
      data-closing-cta=""
      className="pb-24 md:pb-36"
    >
      <Container width="page" className="flex flex-col items-center text-center">
        <MacWallAppIcon size={88} />
        <h2
          id="landing-cta-title"
          className="mt-8 text-[32px] leading-[1.125] font-semibold tracking-[0.004em] text-balance md:text-headline-sm"
        >
          Ready to bring your desktop to life?
        </h2>
        <p className="mt-4 text-lede text-balance text-ink-soft md:text-[19px] md:leading-[1.42] md:tracking-[0.012em]">
          Try MacWall free for {macwallTrial.days}&nbsp;days.{" "}
          <span className="max-sm:block">Pay once to keep it.</span>
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3 font-semibold">
          <GetMacWall location="landing_closing" size="lg" className={pill}>
            Download for macOS
          </GetMacWall>
          <PricingAction
            location="landing_closing"
            size="lg"
            className={cn(pill, "bg-wash-deep text-link hover:bg-wash active:bg-wash-deep")}
          >
            See pricing
          </PricingAction>
        </div>
      </Container>
    </Section>
  )
}
