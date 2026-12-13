import { Faq } from "@/components/product/faq"
import { RenderWhenNear } from "@/components/product/layout"
import { macwallHomeFaq } from "@/lib/macwall-pricing-copy"

import { CloserLook } from "./closer-look.client"
import { Compare } from "./compare"
import { Family } from "./family"
import { Highlights } from "./highlights"
import { Incentives } from "./incentives"
import { StoryBend } from "./story-bend"
import { StoryCatalog } from "./story-catalog"
import { StoryLockScreen } from "./story-lock-screen"
import { StoryMusic } from "./story-music"
import { StoryNotch } from "./story-notch"
import { StoryPerformance } from "./story-performance"

/**
 * Everything on the landing page after the hero, shared by the home and the
 * paid-traffic /tiktok page (owner, 2026-12-13: /tiktok uses the same
 * landing page with its own hero text). Bands below the first screens
 * render as they near the view (`RenderWhenNear`).
 */
export function LandingSections() {
  return (
    <>
      <Highlights />
      {/* Everything below the first screens renders as it nears the view. */}
      <RenderWhenNear>
        <StoryCatalog />
      </RenderWhenNear>
      <RenderWhenNear>
        <CloserLook />
      </RenderWhenNear>
      <RenderWhenNear>
        <StoryLockScreen />
      </RenderWhenNear>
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
      </RenderWhenNear>
      <RenderWhenNear>
        <Family />
      </RenderWhenNear>
      <RenderWhenNear>
        <Incentives />
      </RenderWhenNear>
      <RenderWhenNear>
        <Compare />
      </RenderWhenNear>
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
    </>
  )
}
