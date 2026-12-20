import { Film } from "@/components/product/film.client"
import { Container, Section } from "@/components/product/layout"
import { Stat } from "@/components/product/stat"
import { Em, StoryHeader } from "@/components/product/story-header"
import {
  macwallBatteryPolicy,
  macwallMinimumMacOSRequirementOrLater,
  macwallPlaybackModes,
  macwallSupportedMacOS,
} from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

/**
 * "Performance and battery": Apple's stats-heavy story, then the battery
 * sub-block. Every figure is a setting's own threshold in the shipped app: Lower quality on battery caps playback at 1080p; Pause when
 * windows cover the desktop waits at 75% covered and plays again under
 * 60%; Pause when your Mac is busy waits at 80% load and plays again under
 * 55%. The catalog's "most in 4K" is lib/macwall-site.ts. "0% after you
 * quit" belongs to the Lock Screen story and is not repeated here. No
 * measured-only-in-a-lab or target numbers belong here.
 *
 * The film is the catalog's own "Autumn Train At Golden Sunset", a 16 s
 * seamless cut of its 4K file. It replaced a take of a text window going
 * full screen, which left a blank dark tile for half its length.
 */

const FILM_LABEL =
  "The live wallpaper “Autumn Train At Golden Sunset”: a small train crosses a stone bridge over a lake at sunset"

const SWITCHES = [
  {
    ...macwallBatteryPolicy.pauseBehindFullScreen,
    detail: "Your wallpaper waits while a full-screen app is in front.",
  },
  {
    ...macwallBatteryPolicy.pauseOnBattery,
    detail:
      "Holds the frame whenever your Mac is unplugged, and plays again when you plug in.",
  },
  {
    ...macwallBatteryPolicy.lowerQualityOnBattery,
    detail: "Up to 1080p on battery and in Low Power Mode.",
  },
  {
    /* Shipped in 4.1.1 (MacWall.PauseWhenDesktopCovered, off by default);
       not in macwallBatteryPolicy yet. */
    label: "Pause when windows cover the desktop",
    onByDefault: false,
    detail: "Plays only while you can see most of the desktop.",
  },
  {
    ...macwallBatteryPolicy.pauseWhenBusy,
    detail: "Gives games, exports and builds the full processor.",
  },
] as const

/** Each figure reads with its caption as one sentence. */
const STATS = [
  {
    term: "Resolution",
    value: "4K",
    caption: "for most of the catalog, decoded by your Mac’s video hardware.",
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
          <div className="hidden md:block">
            <Film
              shape="tile"
              ratio="16 / 9"
              label={FILM_LABEL}
              src="/media/home/performance-train-wide.mp4"
              poster="/media/home/performance-train-wide-poster.avif"
            />
          </div>
          <div className="md:hidden">
            <Film
              shape="tile"
              ratio="1 / 1"
              label={FILM_LABEL}
              src="/media/home/performance-train-phone.mp4"
              poster="/media/home/performance-train-phone-poster.avif"
            />
          </div>
          {/* Sits in the play button's row (56px tall), on its left. */}
          <p className="pointer-events-none absolute bottom-0 left-0 flex h-14 max-w-[calc(100%-4.5rem)] items-center font-system text-[14px] leading-[1.29] tracking-[-0.016em] text-pretty text-ink-soft">
            Open a full-screen app and it pauses. Come back and it plays on.
          </p>
        </div>
      </Container>

      <Container className="mt-20 md:mt-28">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_minmax(0,420px)] lg:gap-20">
          <div className="lg:self-center">
            <BatteryIcon className="h-6 w-11 text-ink-strong" />
            <h3 className="mt-5 font-system text-[32px] leading-[1.125] font-semibold text-balance md:text-headline-sm">
              Unplugged.
              <br />
              Unbothered.
            </h3>
            <div className="mt-6 max-w-[34rem] space-y-4 font-system text-[17px] leading-[1.47] font-semibold tracking-[-0.022em] text-pretty text-ink-faint md:text-intro">
              <p>
                Turn on <Em>Pause on battery</Em> and your wallpaper holds its
                frame whenever your Mac is unplugged, even with MacWall
                closed. Plug in and it plays again.
              </p>
              <p>
                Turn on <Em>Pause when your Mac is busy</Em> and games,
                exports and builds get the full processor. And whenever your
                displays sleep, <Em>the wallpaper pauses too</Em>.
              </p>
            </div>
          </div>

          <div>
            <p className="font-system text-[14px] leading-[1.43] font-semibold tracking-[-0.016em] text-ink-soft">
              {macwallBatteryPolicy.settingsPath}
            </p>
            <ul
              aria-label="Battery settings and their defaults"
              className="squircle mt-3 divide-y divide-line rounded-tile bg-paper-alt px-5 md:px-6"
            >
              {SWITCHES.map((item) => (
                <li
                  key={item.label}
                  className="flex items-start justify-between gap-5 py-5"
                >
                  <div className="min-w-0 font-system">
                    <p className="text-[17px] leading-[1.3] font-semibold tracking-[-0.022em] text-ink-strong">
                      {item.label}
                    </p>
                    <p className="mt-1 text-[14px] leading-[1.43] tracking-[-0.016em] text-pretty text-ink-soft">
                      {item.detail}
                    </p>
                  </div>
                  <div className="shrink-0 pt-0.5">
                    <SwitchGlyph on={item.onByDefault} />
                    <span className="sr-only">
                      {item.onByDefault ? "On by default" : "Off by default"}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-3 font-system text-fine text-ink-soft">
              Switches show each setting as it comes.
            </p>
          </div>
        </div>

        <p className="mt-16 border-t border-line pt-6 font-system text-[14px] leading-[1.43] tracking-[-0.016em] text-pretty text-ink-soft md:mt-20">
          A universal app for {macwallSupportedMacOS.architectures}. Requires{" "}
          {macwallMinimumMacOSRequirementOrLater}; the live Lock Screen and
          screen saver need {macwallPlaybackModes.systemWallpaper.minimumMacOS}{" "}
          or later.
        </p>
      </Container>
    </Section>
  )
}

/** A read-only picture of a macOS switch; the text beside it carries the state. */
function SwitchGlyph({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-flex h-[22px] w-[38px] rounded-full",
        on ? "bg-action" : "bg-line"
      )}
    >
      <span
        className={cn(
          "absolute top-[2px] size-[18px] rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.2)]",
          on ? "left-[18px]" : "left-[2px]"
        )}
      />
    </span>
  )
}

/** A small, partly charged battery, drawn for this section. */
function BatteryIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 24"
      fill="none"
      aria-hidden
      focusable={false}
      className={className}
    >
      <rect
        x="1"
        y="1"
        width="37"
        height="22"
        rx="6"
        stroke="currentColor"
        strokeWidth="2"
      />
      <rect x="5" y="5" width="20" height="14" rx="3" fill="currentColor" />
      <path
        d="M41 8.5c1.2.4 2 1.7 2 3.5s-.8 3.1-2 3.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}
