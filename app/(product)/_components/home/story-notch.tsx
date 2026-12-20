import type { ReactNode } from "react"

import { Film } from "@/components/product/film.client"
import { Container, Section } from "@/components/product/layout"
import { SubTitle } from "@/components/product/section-title"
import { Em, StoryHeader } from "@/components/product/story-header"
import { Tile } from "@/components/product/tile"
import { cn } from "@/lib/utils"

/**
 * Notch Hub: a film of the real hub, two tiles on how it behaves, then a
 * bento of its tools.
 *
 * Every picture is the app's own drawing: the hub's production views
 * rendered offscreen at 2x by the app's notch render tests (demo song
 * "Midnight Echoes" by MacWall Demo, sample files, reminders and numbers),
 * laid pixel for pixel over the page's house wallpaper, "Stormy Horizon
 * Vista", at the top centre of the screen, where the hub sits. Nothing here
 * is mocked up in HTML.
 *
 * Facts, from the app (NotchHubPreferenceValues, KeepAwakeService,
 * ScreenTextCopier): off until turned on; the bar holds Home, Shelf and
 * More, and any tool can be pinned to it; a new song shows beside the
 * notch; displays without a notch choose a pill, a notch or nothing; Timer
 * 1 minute to 8 hours; clipboard history is off until turned on, keeps the
 * last 20 copies in memory only and never keeps passwords; To-Do is Apple
 * Reminders; Copy Text reads only the area selected, on the Mac.
 */

const M = "/media/home"

const FILM_LABEL =
  "The top of a Mac screen: the Notch Hub opens from the camera to “Midnight Echoes” with the line being sung, then to the Shelf with three files on it, then to More with its other tools, and closes again"

/** A picture with a phone cut: AVIF first, JPEG for everyone else. */
function NotchPicture({
  file,
  alt,
  className,
  imgClassName,
}: {
  /** Name without extension. */
  file: string
  alt: string
  /** On the <picture>: its place in the tile. */
  className?: string
  /** On the <img>: aspect classes for the phone and desktop cuts. */
  imgClassName: string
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
        loading="lazy"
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

/** One tool: its page in the hub, then what it does. */
function ToolTile({
  file,
  alt,
  title,
  wide = false,
  children,
  className,
}: {
  file: string
  alt: string
  title: string
  /** Half the column instead of a third: a 1230×780 picture. */
  wide?: boolean
  children: ReactNode
  className?: string
}) {
  return (
    <Tile tone="paper" padding="none" as="li" className={className}>
      <NotchPicture
        file={file}
        alt={alt}
        imgClassName={cn(
          "aspect-[840/700]",
          wide ? "md:aspect-[1230/780]" : "md:aspect-[900/700]"
        )}
      />
      <div className="p-7 md:p-8">
        <CardText title={title}>{children}</CardText>
      </div>
    </Tile>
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
              Notch Hub turns the space around your Mac’s camera into{" "}
              <Em>a player, a shelf and a set of small tools.</Em> Point at it
              for the cover, the controls and the line being sung.{" "}
              <Em>Drop files on it</Em> and they wait on the Shelf.
            </p>
          }
        />
      </Container>

      <Container width="wide" className="mt-12 md:mt-20">
        {/* Phones get their own 4:5 cut, close on the hub. Only the shown
            one loads (a hidden film never comes near the viewport). */}
        <div className="hidden md:block">
          <Film
            src={`${M}/notch-hub-film.mp4`}
            poster={`${M}/notch-hub-film-poster.avif`}
            endFrame={`${M}/notch-hub-film-end.avif`}
            label={FILM_LABEL}
            shape="tile"
            ratio="16 / 10"
          />
        </div>
        <div className="md:hidden">
          <Film
            src={`${M}/notch-hub-film-phone.mp4`}
            poster={`${M}/notch-hub-film-phone-poster.avif`}
            endFrame={`${M}/notch-hub-film-phone-end.avif`}
            label={FILM_LABEL}
            shape="tile"
            ratio="4 / 5"
          />
        </div>
      </Container>

      <Container width="wide" className="mt-6 md:mt-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
          <Tile tone="paper" padding="none">
            <div className="p-7 md:p-10">
              <CardText title="Tells you, then steps aside.">
                A new song, your headphones, the charger, the meeting about to
                start: it shows at the notch for a moment, then goes. It can
                wait while a Focus is on.
              </CardText>
            </div>
            <NotchPicture
              file="notch-card"
              alt="A card under the notch over a stormy sky: “Design review, in 1 min” with a Join button"
              className="mt-auto"
              imgClassName="aspect-[840/460] object-top md:aspect-[1230/740]"
            />
          </Tile>

          <Tile tone="paper" padding="none">
            <div className="p-7 md:p-10">
              <CardText title="No camera? Your choice.">
                On a display without a notch, choose a floating pill in the
                menu bar, a notch of its own, or nothing at all. The same hub
                opens from it.
              </CardText>
            </div>
            <NotchPicture
              file="notch-pill"
              alt="Notch Hub open as a floating pill at the top of a display without a notch: the cover of “Midnight Echoes”, its progress and the controls, with the bar for Home, Shelf and More below"
              className="mt-auto"
              imgClassName="aspect-[840/540] object-top md:aspect-[1230/740]"
            />
          </Tile>
        </div>
      </Container>

      <Container width="wide" className="mt-20 md:mt-28">
        <SubTitle title="Small tools, close by." muted="Pin the ones you use." />
        <ul className="mt-8 grid grid-cols-1 gap-6 md:mt-10 md:grid-cols-6 md:gap-8">
          <Tile
            tone="paper"
            padding="none"
            as="li"
            className="md:col-span-6 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
          >
            <div className="p-7 md:self-center md:p-10 lg:p-14">
              <CardText title="Everything you copied.">
                Search your last 20 copies, filter them, and see colors and
                pictures before you paste. They stay in memory on your Mac,
                and passwords are never kept.
              </CardText>
            </div>
            <NotchPicture
              file="notch-clipboard"
              alt="Notch Hub’s Clipboard: a search field, filters for Text, Links, Images, Files and Colors, and three copies: an orange color, an image and a PDF"
              className="md:relative md:min-h-[440px]"
              imgClassName="aspect-[840/700] object-top md:absolute md:inset-0 md:aspect-auto md:h-full"
            />
          </Tile>

          <ToolTile
            className="md:col-span-2"
            file="notch-prompter"
            alt="Notch Hub’s Prompter: a script in large white type scrolling right under the camera, with play, speed and text size controls"
            title="Prompter."
          >
            Your script scrolls right under the camera, so you read it and
            still look people in the eye.
          </ToolTile>
          <ToolTile
            className="md:col-span-2"
            file="notch-todo"
            alt="Notch Hub’s To-Do: four reminders due, one checked off, and a New reminder field"
            title="To-Do."
          >
            Today’s reminders, from Apple Reminders. Check one off, or add the
            next before you forget it.
          </ToolTile>
          <ToolTile
            className="md:col-span-2"
            file="notch-timer"
            alt="Notch Hub’s Timer, running: 18:21 left on a ring named Tea, with add a minute, add five, pause and stop"
            title="Timer."
          >
            Any time from a minute to eight hours, or Focus rounds with
            breaks, counting down beside the notch.
          </ToolTile>

          <ToolTile
            wide
            className="md:col-span-3"
            file="notch-system"
            alt="Notch Hub’s System page: processor, network, memory, storage and battery"
            title="System."
          >
            Processor, memory, network, storage and batteries at a glance,
            without opening another app.
          </ToolTile>
          <ToolTile
            wide
            className="md:col-span-3"
            file="notch-more"
            alt="Notch Hub’s More page: Clipboard, Mirror, Note, System, To-Do, Launcher, Colors, Drives, Prompter, Next event, Weather, Timer, Keep Awake and Copy Text"
            title="And more in More."
          >
            Copy text from anywhere on screen. Pick a color. Eject a drive and
            know it’s safe. Check the mirror before a call.
          </ToolTile>
        </ul>

        <p className="mt-8 font-system text-[14px] leading-[1.43] tracking-[-0.016em] text-pretty text-ink-soft md:mt-10">
          Notch Hub is off until you turn it on in Settings, and it hides
          behind full-screen apps. Calendar, To-Do, Mirror and Copy Text ask
          for your calendars, reminders, camera and Screen Recording the first
          time you use them; Weather uses your Mac’s location or a place you
          type.
        </p>
      </Container>
    </Section>
  )
}
