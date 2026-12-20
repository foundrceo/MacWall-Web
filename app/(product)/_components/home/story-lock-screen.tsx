import { Film } from "@/components/product/film.client"
import { Container, Section } from "@/components/product/layout"
import { MediaSlot } from "@/components/product/media-slot"
import { Stat } from "@/components/product/stat"
import { Em, StoryHeader } from "@/components/product/story-header"
import {
  macwallLockScreenMacOSVersion,
  macwallPlaybackModes,
} from "@/lib/macwall-site"

/**
 * Immersive dark story (the MacBook page's "Think vast." pattern): eyebrow,
 * punchy headline, a film that runs edge to edge on wide screens, body copy
 * beside two stats, then two night tiles: music on the Lock Screen and the
 * two playback modes, each a short paragraph rather than a list.
 *
 * Music on the Lock Screen is the Music page's scene and lyrics
 * (MusicLockSurface): it has no buttons, is off until turned on, keeps the
 * display on while a song plays (LockScreenAwake) and takes Edge Glow along.
 * The 0% CPU figure lives in the Performance story only, so each figure
 * appears once on the page.
 *
 * Media (public/media/home), presented as what it is: the film is the
 * catalog's own "Aurora Over the Lake" playing, with the Lock Screen's
 * date, clock and Touch ID row drawn over it, because a locked Mac can't
 * be screen-recorded; the caption under it says so. Phones get the centre
 * 4:5 cut of the same film (lock-screen-live-phone.mp4), so the clock and
 * date stay readable.
 */

const { systemWallpaper, app } = macwallPlaybackModes

export function StoryLockScreen() {
  return (
    <Section tone="dark" space="loose" aria-labelledby="lock-screen-title">
      <Container width="page">
        <StoryHeader
          eyebrow="Lock Screen and screen saver"
          title={
            <span id="lock-screen-title">
              Locked. <br />
              Still live.
            </span>
          }
        />
      </Container>

      {/* Edge to edge from 1024px, as Apple's immersive films run; in the
          page column (rounded) below that. Capped at the window's height. */}
      <div className="mt-10 md:mt-16">
        <Film
          tone="dark"
          controls="overlay"
          src="/media/home/lock-screen-live.mp4"
          srcPhone="/media/home/lock-screen-live-phone.mp4"
          poster="/media/home/lock-screen-live-poster.avif"
          posterPhone="/media/home/lock-screen-live-phone-poster.avif"
          endFrame="/media/home/lock-screen-live-end.avif"
          label="The live wallpaper “Aurora Over the Lake” moving behind a drawn Mac Lock Screen: the date, the clock and Touch ID or Enter Password over green and violet light above a lake framed by trees"
          className="mx-auto aspect-4/5 w-[87.5%] md:aspect-video md:max-w-wide lg:max-h-svh lg:w-full lg:max-w-none lg:rounded-none"
        />
        <Container width="page">
          <p className="mt-4 text-center font-system text-fine text-pretty text-night-faint md:mt-5">
            Illustration: the Lock Screen’s clock drawn over the live wallpaper
            “Aurora Over the Lake” from the MacWall catalog.
          </p>
        </Container>
      </div>

      <Container
        width="page"
        className="mt-14 grid gap-10 md:mt-20 md:grid-cols-[minmax(0,1fr)_minmax(0,17rem)] md:items-start md:gap-16 lg:gap-24"
      >
        <p className="font-system text-lede font-semibold text-pretty text-night-faint md:text-intro">
          Lock your Mac and the wallpaper doesn’t stop.{" "}
          <Em>
            The same video, from the same moment, plays on the Lock Screen and
            as the screen saver.
          </Em>{" "}
          In System Wallpaper mode, macOS keeps it playing even after you quit
          MacWall or restart. Give the Lock Screen{" "}
          <Em>a wallpaper of its own,</Em> or choose Only when locked under
          Wallpaper moves to keep the desktop still.
        </p>

        <div className="grid grid-cols-2 gap-8 md:grid-cols-1 md:gap-12">
          <Stat
            value={
              <span className="whitespace-nowrap">
                {systemWallpaper.minimumMacOS}
              </span>
            }
            caption="or later, for the live Lock Screen and screen saver"
          />
          <Stat
            value="Every lock"
            caption="Shuffle can show a different wallpaper each time you lock"
          />
        </div>
      </Container>

      {/* Music on the Lock Screen: the Music page's scene beside its text. */}
      <Container width="page" className="mt-20 md:mt-28">
        <div className="squircle grid overflow-hidden rounded-tile bg-night-tile lg:grid-cols-[minmax(0,8fr)_minmax(0,7fr)]">
          {/* 4:3 above the text; beside it, it takes the row's height. */}
          <div className="relative aspect-[4/3] lg:aspect-auto">
            <MediaSlot
              tone="dark"
              shape="none"
              label="MacWall's Sleeve scene on a Lock Screen: the record out of its sleeve, the lyrics beside it, the clock above and Touch ID below"
              alt="A song on the Mac’s Lock Screen, illustrated: the record of “Midnight Echoes” half out of its sleeve with the lyrics beside it, the line being sung lit, the clock above and Touch ID or Enter Password below"
              ratio="4 / 3"
              size="1720×1290"
              video="/media/home/lock-screen-music.mp4"
              poster="/media/home/lock-screen-music-poster.avif"
              endFrame="/media/home/lock-screen-music-end.avif"
              className="absolute inset-0 size-full"
            />
          </div>

          <div className="grid content-center p-6 font-system md:p-10 lg:p-12">
            <h3 className="text-[24px] leading-[1.17] font-semibold tracking-[0.009em] text-balance md:text-title">
              Your music, <br className="hidden lg:inline" />
              on the Lock Screen.
            </h3>
            <p className="mt-4 text-lede text-pretty text-night-soft">
              The scene you pick in Music plays here too, between the clock
              and the password field, with{" "}
              <Em>lyrics that light up as they’re sung.</Em> Edge Glow can
              run around it, and <Em>your display stays on</Em> for as long
              as the song does.
            </p>
            <p className="mt-6 border-t border-night-line pt-5 text-[14px] leading-[1.43] tracking-[-0.016em] text-pretty text-night-soft">
              Off until you click the lock button on the Music page. With a
              low battery, the display may sleep as usual. Picture
              illustrated.
            </p>
          </div>
        </div>
      </Container>

      <Container width="page" className="mt-6 md:mt-8">
        <div className="squircle rounded-tile bg-night-tile p-6 font-system md:p-10 lg:p-12">
          <h3 className="text-[24px] leading-[1.17] font-semibold tracking-[0.009em] text-balance md:text-title">
            Two ways to play.
          </h3>
          <dl className="mt-6 grid gap-7 md:mt-8 md:grid-cols-2 md:gap-12">
            <div>
              <dt className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-eyebrow">{systemWallpaper.setting}</span>
                <span className="text-[14px] leading-[1.43] font-semibold tracking-[-0.016em] text-night-soft">
                  {systemWallpaper.minimumMacOS} or later
                </span>
              </dt>
              <dd className="mt-3 text-lede text-pretty text-night-soft">
                macOS plays it on the desktop, the Lock Screen and as the
                screen saver,{" "}
                <Em>even after you quit MacWall or restart,</Em> with its sound
                on the Lock Screen too.
              </dd>
            </div>
            <div>
              <dt className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-eyebrow">{app.setting}</span>
                <span className="text-[14px] leading-[1.43] font-semibold tracking-[-0.016em] text-night-soft">
                  {app.minimumMacOS} or later
                </span>
              </dt>
              <dd className="mt-3 text-lede text-pretty text-night-soft">
                <Em>MacWall plays the desktop itself</Em> while it’s open, and
                the Lock Screen can have a wallpaper of its own. After you quit,
                the desktop holds a still frame.
              </dd>
            </div>
          </dl>
          <p className="mt-8 border-t border-night-line pt-6 text-fine text-pretty text-night-soft">
            Switch any time in {macwallPlaybackModes.settingsPath}. Live Lock
            Screen and screen saver need {macwallLockScreenMacOSVersion} or
            later and are included with Pro and the free trial.
          </p>
        </div>
      </Container>
    </Section>
  )
}
