import { Film } from "@/components/product/film.client"
import { Container, Section } from "@/components/product/layout"
import { Stat } from "@/components/product/stat"
import { Em, StoryHeader } from "@/components/product/story-header"
import { Tile } from "@/components/product/tile"
import {
  macwallBatteryPolicy,
  macwallMinimumMacOSRequirementOrLater,
  macwallPlaybackModes,
  macwallSupportedMacOS,
} from "@/lib/macwall-site"
import { productFilms } from "@/lib/marketing-assets-urls"

/**
 * "Performance and battery": Apple's stats-heavy story, then the battery
 * sub-block. Every figure is a setting's own threshold in the shipped app: Lower quality on battery caps playback at 1080p; Pause when
 * windows cover the desktop waits at 75% covered and plays again under
 * 60%; Pause when your Mac is busy waits at 80% load and plays again under
 * 55%. The catalog's "most labeled 4K" is lib/macwall-site.ts. "0% after you
 * quit" belongs to the Lock Screen story and is not repeated here. No
 * measured-only-in-a-lab or target numbers belong here.
 */

/** Each figure reads with its caption as one sentence. */
const STATS = [
  {
    term: "Resolution",
    value: "4K",
    caption: "is the label on most of the catalog. Your Mac’s video hardware decodes it.",
  },
  {
    term: "On battery",
    value: "1080p",
    caption: "at most on battery, when you turn on Lower quality on battery.",
  },
  {
    term: "Windows over the desktop",
    value: "75%",
    caption: "of the desktop under windows and it waits, if you turn that on.",
  },
  {
    term: "Processor load",
    value: "80%",
    caption: "processor load and it steps aside, if you turn that on.",
  },
] as const

export function StoryPerformance() {
  return (
    <Section tone="light" aria-labelledby="performance-title">
      <Container>
        <StoryHeader
          eyebrow="Performance and battery"
          title={
            <span
              id="performance-title"
              className="max-md:text-[clamp(28px,8.6vw,40px)]"
            >
              <span className="block text-balance">Always moving.</span>
              <span className="block text-balance">Never in the way.</span>
            </span>
          }
          intro={
            <p className="max-md:text-left">
              MacWall hands video decoding to{" "}
              <Em>your Mac’s video hardware</Em> and steps aside when your
              work needs the screen. With {macwallPlaybackModes.systemWallpaper.setting}{" "}
              on {macwallPlaybackModes.systemWallpaper.minimumMacOS} or later,
              you can
              even <Em>quit MacWall and keep the desktop playing</Em>, because
              macOS plays it for you.
            </p>
          }
        />

        {/* Four figures, each a setting's real threshold; two by two on
            phones, one row from lg. */}
        <dl className="mx-auto mt-14 grid max-w-[60rem] grid-cols-2 gap-x-6 gap-y-10 text-center md:mt-20 lg:grid-cols-4 lg:gap-x-8">
          {STATS.map((stat) => (
            <div key={stat.value}>
              <dt className="sr-only">{stat.term}</dt>
              <dd className="mx-auto max-w-[14rem]">
                <Stat value={stat.value} caption={stat.caption} />
              </dd>
            </div>
          ))}
        </dl>
      </Container>

      <Container width="wide" className="mt-14 md:mt-20">
        <div className="relative">
          <Film {...productFilms.sunset} ratio="16 / 9" />
          {/* Sits in the play button's row (56px tall), on its left. */}
          <p className="pointer-events-none absolute bottom-0 left-0 flex h-14 max-w-[calc(100%-4.5rem)] items-center font-system text-[14px] leading-[1.29] tracking-[-0.016em] text-pretty text-ink-soft">
            Open a full-screen app and it pauses. Come back and it plays on.
          </p>
        </div>
      </Container>

      <Container>
        <p className="mt-8 border-t border-line pt-6 font-system text-[14px] leading-[1.43] tracking-[-0.016em] text-pretty text-ink-soft md:mt-12">
          A universal app for {macwallSupportedMacOS.architectures}. Requires{" "}
          {macwallMinimumMacOSRequirementOrLater}; the live Lock Screen and
          screen saver need {macwallPlaybackModes.systemWallpaper.minimumMacOS}{" "}
          or later.
        </p>
      </Container>
    </Section>
  )
}

export function StoryBattery() {
  return (
    <Section
      id="battery"
      tone="light"
      space="tight"
      aria-labelledby="battery-title"
    >
      <Container>
        <Tile
          tone="alt"
          padding="none"
          className="px-6 py-10 max-md:rounded-tile-sm sm:px-10 md:py-16 lg:px-20 lg:py-20"
        >
          <div aria-hidden className="mx-auto flex items-center gap-1">
            <div className="h-11 w-[76px] rounded-xl bg-linear-to-b from-charge-light to-charge shadow-[0_0_40px] shadow-charge/25 md:h-[60px] md:w-[100px] md:rounded-2xl" />
            <div className="h-4 w-1.5 rounded-r-full bg-charge md:h-5 md:w-2" />
          </div>
          <h2
            id="battery-title"
            className="mt-6 text-center text-[32px] leading-[1.125] font-semibold tracking-[0.004em] text-balance md:mt-8 md:text-headline-sm lg:text-headline"
          >
            Easy on your Mac.
          </h2>

          <div className="mt-8 grid gap-7 font-semibold text-ink-soft md:mt-12 md:grid-cols-2 md:gap-12 lg:gap-16">
            <p className="text-lede text-pretty lg:text-[19px] lg:leading-[1.42] lg:tracking-[-0.012em]">
              MacWall pauses your wallpaper behind full-screen apps and while
              your display sleeps. Turn on {macwallBatteryPolicy.pauseOnBattery.label}{" "}
              to hold the last frame when you unplug.{" "}
              <Em>Plug back in and it plays again.</Em>
            </p>
            <div>
              <h3 className="text-lede">
                {macwallBatteryPolicy.lowerQualityOnBattery.label}
              </h3>
              <p className="mt-2 text-[28px] leading-[1.14] tracking-[0.007em] text-pretty text-ink-strong md:text-[32px] md:tracking-[0.004em] lg:text-[36px] lg:leading-[1.1]">
                Up to 1080p on battery or in Low Power Mode.
              </p>
            </div>
          </div>
        </Tile>
      </Container>
    </Section>
  )
}
