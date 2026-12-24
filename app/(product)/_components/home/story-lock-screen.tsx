import { Section } from "@/components/product/layout"
import { StoryHeader } from "@/components/product/story-header"

import { LockStage } from "./lock-stage.client"

/** The Mac opens as you scroll, then turns for each pill beside it (owner, 2026-12-24). */
export function StoryLockScreen() {
  return (
    <Section tone="dark" space="tight" aria-labelledby="lock-screen-title">
      <LockStage
        header={
          <StoryHeader
            eyebrow="Lock Screen and screen saver"
            title={<span id="lock-screen-title">Locked. Still live.</span>}
          />
        }
      />
    </Section>
  )
}
