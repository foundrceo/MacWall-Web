import type { ReactNode } from "react"

import { Container, Section } from "@/components/product/layout"
import { Em, StoryHeader } from "@/components/product/story-header"
import { Tile } from "@/components/product/tile"
import { cn } from "@/lib/utils"

import { CompareScreen } from "./compare-screen.client"

/**
 * Notch Hub, new in MacWall 4.2.
 *
 * Every picture is the app's own drawing: the hub's production views
 * rendered offscreen by the app's NotchRenderTests (demo song "Midnight
 * Echoes" by MacWall Demo, its own drawn cover), laid at 2x onto real
 * wallpaper captures from `public/media/home` at the top centre of the
 * screen, where the hub sits. The Timer page is the test's idle Timer chips
 * set into the open hub with the Timer page selected. Nothing here is
 * mocked up in HTML, and no calendar or weather data is shown (the app's
 * tests never ask for those permissions).
 *
 * Facts, from the app (Core/Preferences/Keys/PreferenceKeys+NotchHub.swift
 * and PreferenceKeys+Music.swift): off until turned on; opens on hover
 * (0.25 s) or click; pages Now Playing, Calendar, Weather, Timer; peeks for
 * a new song, headphones and the charger; peeks wait during a Focus; a
 * floating pill on displays without a notch; Timer 5, 10 and 25 min and
 * Focus 25/5 x 4; Keep Awake; hidden behind full-screen apps by default.
 */

const M = "/media/home"

/** A composite with a phone cut: AVIF first, JPEG for everyone else. */
function NotchPicture({
  file,
  alt,
  className,
  imgClassName,
  priority = false,
}: {
  /** Name without extension; `<file>-phone` exists beside it. */
  file: string
  alt: string
  /** On the <picture>: its place in the tile. */
  className?: string
  /** On the <img>: aspect classes for the phone and desktop cuts. */
  imgClassName: string
  priority?: boolean
}) {
  const phone = "(max-width: 767px)"
  return (
    <picture className={cn("block", className)}>
      <source media={phone} type="image/avif" srcSet={`${M}/${file}-phone.avif`} />
      <source media={phone} srcSet={`${M}/${file}-phone.jpg`} />
      <source type="image/avif" srcSet={`${M}/${file}.avif`} />
      <img
        src={`${M}/${file}.jpg`}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={cn("block w-full object-cover", imgClassName)}
      />
    </picture>
  )
}

function CardText({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="font-system">
      <h3 className="text-[21px] leading-[1.19] font-semibold tracking-[0.011em] text-balance text-ink-strong md:text-[24px] md:leading-[1.167] md:tracking-[0.009em]">
        {title}
      </h3>
      <p className="mt-2 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft">
        {children}
      </p>
    </div>
  )
}

export function StoryNotch() {
  return (
    <Section tone="alt" space="loose" aria-labelledby="notch-title">
      <Container width="page">
        <StoryHeader
          eyebrow="Notch Hub"
          title={
            <span
              id="notch-title"
              className="max-md:text-[clamp(28px,8.6vw,40px)]"
            >
              <span className="block text-balance">Point at the notch.</span>
              <span className="block text-balance">Your music opens up.</span>
            </span>
          }
          intro={
            <p className="max-md:text-left">
              Notch Hub turns the space around your Mac’s camera into a
              small player. Point at it for{" "}
              <Em>the cover, the controls and the line being sung,</Em> with{" "}
              <Em>Calendar, Weather and a Timer</Em> a swipe away.
            </p>
          }
        />
      </Container>

      <Container width="wide" className="mt-12 md:mt-20">
        {/* A loop of the real Notch Hub opening over the house wallpaper
            (Mac OS Tahoe), recorded on a Mac with only MacWall in frame. */}
        <div
          role="img"
          aria-label="The top of a Mac screen: the Notch Hub opens from the camera over the blue Mac OS Tahoe wallpaper, showing the cover, the song, its progress and the controls, then closes again"
          className="relative aspect-[1000/1250] overflow-hidden rounded-media squircle md:aspect-[1920/1200]"
        >
          <CompareScreen file="notch-hub-loop" />
        </div>
      </Container>

      <Container width="wide" className="mt-6 md:mt-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
          <Tile tone="paper" padding="none">
            <div className="p-7 md:p-10">
              <CardText title="Peeks, then gets out of the way.">
                When a new song starts, headphones connect or you plug in the
                charger, the hub peeks out for a moment and tuck back in.
                Peeks can wait while a Focus is on.
              </CardText>
            </div>
            <NotchPicture
              file="notch-peek"
              alt="A new-song peek below the notch over a sunlit forest wallpaper: the cover, “Midnight Echoes”, “MacWall Demo” and live bars"
              className="mt-auto"
              imgClassName="aspect-[840/800] md:aspect-[1230/800]"
            />
          </Tile>

          <Tile tone="paper" padding="none">
            <div className="p-7 md:p-10">
              <CardText title="No notch? A floating pill.">
                On a display without a notch, Notch Hub floats as a pill
                just under the top edge, with the same player inside.
              </CardText>
            </div>
            <NotchPicture
              file="notch-pill"
              alt="Notch Hub open as a floating pill at the top of an external display over a night city wallpaper, with the same player: the page icons, the cover, the line being sung, the scrubber and the controls"
              className="mt-auto"
              imgClassName="aspect-[840/800] md:aspect-[1230/800]"
            />
          </Tile>

          <Tile
            tone="paper"
            padding="none"
            className="md:col-span-2 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
          >
            <div className="p-7 md:self-center md:p-10 lg:p-14">
              <CardText title="A timer, Focus rounds and Keep Awake.">
                Start a 5, 10 or 25 minute timer, or Focus rounds of 25
                minutes with 5 minute breaks, and watch it count down beside
                the notch. Keep Awake keeps your Mac from sleeping until
                you turn it off.
              </CardText>
            </div>
            <NotchPicture
              file="notch-timer"
              alt="Notch Hub open on its Timer page over a wallpaper of white surf: chips for 5 min, 10 min, 25 min and Focus, and the line “Focus: 25 min, 5 min break, 4 rounds”"
              className="md:relative md:min-h-[420px]"
              imgClassName="aspect-[840/800] object-top md:absolute md:inset-0 md:aspect-auto md:h-full"
            />
          </Tile>
        </div>

        <p className="mt-8 font-system text-[14px] leading-[1.43] tracking-[-0.016em] text-pretty text-ink-soft md:mt-10">
          Notch Hub is off until you turn it on in Settings, and it
          hides behind full-screen apps. The Calendar page asks for access to
          your calendars; Weather uses your Mac’s location or a place you
          type.
        </p>
      </Container>
    </Section>
  )
}
