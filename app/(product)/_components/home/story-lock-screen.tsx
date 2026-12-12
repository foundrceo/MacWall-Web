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
 * beside two stats, then two night tiles: the Lock Screen music player and
 * the two playback modes, each a short paragraph rather than a list.
 *
 * Shipped: live Lock Screen and screen saver (4.0.1–4.0.9), the two modes
 * (4.0.8), Play only on the Lock Screen (4.1.0), the glass Lock Screen
 * player with working buttons, its small card or full-screen cover with
 * live lyrics or what's playing next, Lock Screen Only and Shuffle on the
 * Lock Screen with System Wallpaper (4.1.1). The player's 4.2 changes: on
 * for everyone, and named layouts in Settings › Lock Screen. The 0% CPU figure lives in the Performance story only, so
 * each figure appears once on the page.
 *
 * Media (public/media/home), presented as what it is: the film is the
 * catalog's own "Aurora Over the Lake" playing, with the Lock Screen's
 * date, clock and Touch ID row drawn over it after the app's own Lock
 * Screen render (LockScreenPlayerSceneTests), because a locked Mac can't
 * be screen-recorded; the caption under it says so. Phones get the centre
 * 4:5 cut of the same film (lock-screen-live-phone.mp4), so the clock and
 * date stay readable. The player still is the app's own Lock Screen player
 * render, framed on the player (lock-screen-player-crop.avif), so the clock
 * isn't shown twice in a row.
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
          <Em>a wallpaper of its own,</Em> or keep the desktop still and choose
          Play only on the Lock Screen, so it comes alive only when you lock.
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

      {/* The Lock Screen player: the app's own render beside its text. */}
      <Container width="page" className="mt-20 md:mt-28">
        <div className="squircle grid overflow-hidden rounded-tile bg-night-tile md:grid-cols-2">
          <MediaSlot
            tone="dark"
            shape="none"
            label="The MacWall Lock Screen player: cover art, the song’s synced lyrics and Touch ID, over the song’s colours"
            alt="MacWall’s Lock Screen player, drawn by the app: the song “Midnight Echoes” with its cover and progress, its synced lyrics with the sung line lit, and Touch ID or Enter Password below"
            ratio="4 / 3"
            size="860×645"
            src="/media/home/lock-screen-player-crop.avif"
          />

          <div className="grid content-center p-6 font-system md:p-10 lg:p-12">
            <h3 className="text-[24px] leading-[1.17] font-semibold tracking-[0.009em] text-balance md:text-title">
              Your music, <br className="hidden lg:inline" />
              on the Lock Screen.
            </h3>
            <p className="mt-4 text-lede text-pretty text-night-soft">
              <Em>Play, pause and skip without unlocking.</Em> Keep a small
              glass card in the corner, or fill the screen with the cover and{" "}
              <Em>synced lyrics</Em> that light up line by line, or what’s
              playing next.
            </p>
            <p className="mt-6 border-t border-night-line pt-5 text-[14px] leading-[1.43] tracking-[-0.016em] text-pretty text-night-soft">
              The player is on for everyone. Choose Compact, Full Art, Lyrics
              or Playing Next, or turn it off, in Settings › Lock Screen.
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
