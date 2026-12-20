import { Action } from "@/components/product/action"
import { PlusIcon } from "@/components/product/icons"
import { Container, Section } from "@/components/product/layout"
import { StoryHeader } from "@/components/product/story-header"

import { CLOSER_LOOK_ITEMS } from "./closer-look-data"
import { CloserLook } from "./closer-look.client"

export function StoryLockScreen() {
  return (
    <Section tone="dark" space="tight" aria-labelledby="lock-screen-title">
      <Container width="page">
        <StoryHeader
          eyebrow="Lock Screen and screen saver"
          title={<span id="lock-screen-title">Locked. Still live.</span>}
        />
      </Container>

      <CloserLook items={CLOSER_LOOK_ITEMS} />

      <Container className="mt-6 flex flex-wrap items-center justify-center gap-3 max-sm:w-[96%] md:mt-9 md:gap-6">
        <Action
          href="/docs/live-lock-screen-and-screen-saver"
          size="lg"
          className="h-[52px] gap-3 bg-wash-deep pr-2 pl-5 text-[14px] font-semibold tracking-[-0.016em] text-ink-strong hover:bg-paper focus-visible:outline-link-night active:bg-wash md:h-14 md:pl-6 md:text-[17px] md:tracking-[-0.022em]"
        >
          Explore Lock Screen
          <span className="grid size-9 place-items-center rounded-full bg-action text-white md:size-10">
            <PlusIcon className="size-5" />
          </span>
        </Action>
        <Action
          href="#compare"
          variant="link-night"
          chevron
          className="py-3 focus-visible:outline-link-night max-md:text-[14px] max-md:tracking-[-0.016em]"
        >
          Compare
        </Action>
      </Container>
    </Section>
  )
}
