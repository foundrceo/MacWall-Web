import {
  Layers01Icon,
  MoveIcon,
  PaintBoardIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { tallFallback } from "@/app/fonts"
import { Container, Section } from "@/components/product/layout"
import { MacBookPro } from "@/components/product/macbook-pro"
import { Em, StoryHeader } from "@/components/product/story-header"
import { macwallLockScreenMacOSVersion } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

import { TallWords } from "./tall-words.client"

/**
 * Depth Effect (4.5.0): the owner's own Lock Screen, a real screenshot with
 * only the menu bar's items painted out. Keep that strip of sky: without it
 * the frame's camera covers the date.
 *
 * "First" is said of live wallpapers on the Mac only. A notch app and a music
 * one had a clock behind a subject before it, and neither says it does so for
 * live wallpapers (checked 2026-12-24), so never shorten it to "first ever".
 *
 * Facts, from the app (LockClockLook, LockScreenSettingsSection): off until
 * turned on; Pro or the trial; System Wallpaper only; live wallpapers and
 * stills; the subject is found on the Mac.
 */

const SHOT = "/media/home/depth-effect-lock-screen"

/** The pricing page's feature cards (`all-features.tsx`), as night tiles on this black band. */
const facts: {
  icon: IconSvgElement
  accent: string
  title: string
  body: string
}[] = [
  {
    icon: MoveIcon,
    accent: "text-link-night",
    title: "Put it anywhere",
    body: "Drag it, resize it. It stays exactly there.",
  },
  {
    icon: PaintBoardIcon,
    accent: "text-accent-violet",
    title: "Make it yours",
    body: "Six fonts, any color, clear or frosted glass.",
  },
  {
    icon: Layers01Icon,
    accent: "text-accent-orange",
    title: "It follows the action",
    body: "Finds the subject in live wallpapers and stills.",
  },
]

export function StoryDepth() {
  return (
    <Section tone="dark" id="depth-effect" aria-labelledby="depth-title">
      <Container width="page">
        <StoryHeader
          eyebrow="Introducing Depth Effect"
          title={
            <span id="depth-title" className={cn("block", tallFallback.variable)}>
              <span className="block text-[7.1vw] leading-[1.1] tracking-[-0.022em] whitespace-nowrap md:text-[clamp(44px,4.2vw,60px)]">
                Depth comes alive for the
              </span>{" "}
              <TallWords>first time</TallWords>
            </span>
          }
        />
      </Container>

      <Container width="page" className="mt-12 max-md:w-[96%] md:mt-16">
        <MacBookPro>
          <picture>
            <source
              type="image/avif"
              srcSet={`${SHOT}-1408.avif 1408w, ${SHOT}.avif 2816w`}
              sizes="(max-width: 767px) 80vw, min(73vw, 812px)"
            />
            <img
              src={`${SHOT}-1408.jpg`}
              alt="The Mac Lock Screen with Depth Effect: a tall glass clock reads 9:56 in a blue sky, and the nose of a rocket lifting off stands in front of its digits"
              width={1408}
              height={914}
              loading="lazy"
              decoding="async"
              className="block size-full object-cover"
            />
          </picture>
        </MacBookPro>
      </Container>

      <Container width="copy" className="mt-10 md:mt-14">
        <p className="text-center font-system text-[17px] leading-[1.47] tracking-[-0.022em] text-balance text-night-faint md:text-[21px] md:leading-[1.381] md:tracking-[0.011em]">
          <Em>Your wallpaper steps in front of the clock. And keeps moving.</Em>{" "}
          It’s the first Depth Effect made for live wallpapers on Mac.
        </p>
      </Container>

      <Container width="page" className="mt-12 md:mt-16">
        <ul className="grid gap-2.5 font-system sm:gap-4 md:grid-cols-3 lg:gap-5">
          {facts.map(({ icon, accent, title, body }) => (
            <li
              key={title}
              className="rounded-tile-sm bg-night-tile p-5 squircle sm:rounded-tile sm:p-7"
            >
              <HugeiconsIcon
                icon={icon}
                strokeWidth={2}
                aria-hidden
                className={cn(
                  "size-8 sm:size-10 [&_path]:fill-current [&_path]:[fill-opacity:0.14]",
                  accent
                )}
              />
              <h3 className="mt-4 text-[17px] leading-[1.4] font-semibold tracking-[-0.022em] text-night-ink sm:mt-5">
                {title}
              </h3>
              <p className="text-[17px] leading-[1.4] font-semibold tracking-[-0.022em] text-pretty text-night-soft">
                {body}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-center text-fine text-balance text-night-soft md:mt-10">
          Depth Effect is in beta. Turn it on in Settings › Lock Screen. Needs{" "}
          {macwallLockScreenMacOSVersion} or later, System Wallpaper, and
          MacWall Pro or the free trial.
        </p>
      </Container>
    </Section>
  )
}
