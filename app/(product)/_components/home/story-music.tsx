import { CardGallery } from "@/components/product/card-gallery.client"
import { Film } from "@/components/product/film.client"
import { FilmGroup, FilmGroupButton } from "@/components/product/film-group.client"
import { Container, Section } from "@/components/product/layout"
import { MediaSlot } from "@/components/product/media-slot"
import { SubTitle } from "@/components/product/section-title"
import { Em, StoryHeader } from "@/components/product/story-header"
import { cn } from "@/lib/utils"

/**
 * Music story, in Apple's "All in the family" format: a headline and a
 * film of Music Sync (shipped in 4.0.7, stated plainly), then two card rows
 * of features new in MacWall 4.2. One plain line above the rows says so
 * (one line for the lot, not one per card).
 *
 * The Music Sync film is frameless, cut from the capture at 1.25x toward
 * the song chip in its corner (desktop) and as a 4:5 phone cut on the chip,
 * so the song the colours come from can be read. The capture's own chip
 * credits the song; it is not repeated under the film.
 *
 * All media is captured from the app itself (a Debug build, 2026-12-10)
 * playing an original demo track, "Midnight Echoes" by "MacWall Demo", so
 * no label's cover art or lyrics appear. Films play only while on screen
 * and rest on a still under reduced motion; each gallery's films share one
 * play/pause button beside its arrows.
 *
 * Snowfall is built too, but its window is hidden from screenshots and
 * screen recordings by design, so it waits for a camera take (owner step)
 * rather than showing an empty frame.
 */

type Card = {
  title: string
  body: string
  /** The brief for the shot (and the alt text while the slot is empty). */
  media: string
  size: string
  /** What the real picture or film shows. */
  alt?: string
  src?: string
  video?: string
  poster?: string
  /** Where a card's crop holds on narrow phones (default centre). */
  mediaClassName?: string
  /** The phone film and start frame (a cut that keeps the subject in). */
  videoPhone?: string
  posterPhone?: string
  big?: boolean
}

type Row = {
  id: string
  title: string
  subtitle: string
  label: string
  cards: readonly Card[]
}

const M = "/media/home"

const SYNC_LABEL =
  "Music Sync filling a Mac desktop with slow purple and orange light drawn from the cover of “Midnight Echoes” by MacWall Demo, which is named with its cover in the bottom left corner"

const ROWS: readonly Row[] = [
  {
    id: "music-lyrics",
    title: "Lyrics, wherever you look.",
    subtitle: "On the desktop, in a window, in the menu bar.",
    label: "Lyrics features, new in MacWall 4.2",
    cards: [
      {
        big: true,
        title: "Desktop lyrics, in 24 styles.",
        body: "Synced lyrics sit behind your windows, just above the wallpaper. Styles range from Aura, which keeps the cover and words clear of your icons, to Typewriter and Liquid Metal.",
        media:
          "A MacBook Pro desktop mid-song: the album cover and word-by-word synced lyrics in the Aura style, in a column clear of the Finder icons, over a dimmed live wallpaper",
        size: "1800×1380",
        alt: "Desktop lyrics in the Aura style over a mountain-lake wallpaper: the cover of “Midnight Echoes” with its progress, and the lines lighting up word by word as they are sung",
        video: `${M}/music-desktop-lyrics.mp4`,
        poster: `${M}/music-desktop-lyrics-poster.avif`,
        // Phones get a square cut on the lyric column, so no line is cut.
        videoPhone: `${M}/music-desktop-lyrics-phone.mp4`,
        posterPhone: `${M}/music-desktop-lyrics-phone-poster.avif`,
      },
      {
        title: "A floating lyrics window.",
        body: "A small window floats over your apps. Drag it anywhere, or let clicks pass straight through.",
        media:
          "A compact lyrics window floating over a Safari window, the current line highlighted",
        size: "870×1380",
        alt: "MacWall’s floating lyrics window over a mountain-lake wallpaper at sunset, showing the line being sung, “Hold the moment till the sunrise glow”",
        src: `${M}/music-floating-lyrics-card.avif`,
      },
      {
        title: "A lyric line in the menu bar.",
        body: "The line being sung shows at the top of the screen, in the menu bar or beside the notch, so the words stay in view while you work.",
        media:
          "Tight crop of the top of the screen: the line being sung in the menu bar next to the MacWall icon, or beside the notch when the menu bar is full",
        size: "870×1380",
        alt: "The top of a Mac screen: beside the notch, the song’s cover on the left and the line being sung, “Every colour…”, on the right, over a mountain-lake wallpaper at sunset",
        src: `${M}/music-menu-bar-line-card.avif`,
      },
      {
        title: "Lyrics Editor.",
        body: "Tap along to time a song by line or by word, and import or export LRC files.",
        media:
          "The Lyrics Editor window: a song’s timestamped lines in the Timing pane, one line being timed word by word with the Lines and Words tap bar",
        size: "870×1380",
        alt: "MacWall’s Lyrics Editor timing “Midnight Echoes” word by word: timestamped lines, the line “Calling back the way we knew” selected, the Lines and Words tap bar",
        src: `${M}/music-lyrics-editor.avif`,
      },
    ],
  },
  {
    id: "music-extras",
    title: "Music Studio, and more.",
    subtitle: "Light, scenes and a look back.",
    label: "Music Studio and desktop extras, new in MacWall 4.2",
    cards: [
      {
        big: true,
        title: "Music Studio.",
        body: "One tab brings together Now Playing, lyrics and your Listening Journal. Tiles turn each place your music shows on or off, with a mini player close by.",
        media:
          "The Music Studio tab in the MacWall window: Now Playing with large cover art, the scrubber and controls, and the Where your music shows tiles",
        size: "1800×1380",
        alt: "MacWall’s Music Studio, Now Playing: the cover of “Midnight Echoes” by MacWall Demo, the scrubber and controls, and the Where your music shows tiles",
        src: `${M}/music-studio.avif`,
      },
      {
        title: "Edge Glow.",
        body: "Light runs around the edges of your screen in the album’s colors and moves with the music, in four looks: Glow, Comet, Spectrum and Aurora.",
        media:
          "A dark MacBook Pro screen edged in soft light taken from the album cover in Now Playing",
        size: "870×1380",
        alt: "Edge Glow: soft orange light from the album cover along the right and bottom edges of a dark Mac screen, over the “Earth in Shadow” wallpaper",
        video: `${M}/music-edge-glow.mp4`,
        poster: `${M}/music-edge-glow-poster.avif`,
      },
      {
        title: "Desktop Stage.",
        body: "A turntable, a record sleeve, the cover with its lyrics or one of 12 live scenes plays behind your windows while music plays.",
        media:
          "The desktop showing a turntable spinning with the album sleeve leaning beside the deck, the title and progress below",
        size: "870×1380",
        alt: "Desktop Stage: a turntable spinning on the desktop with the sunset sleeve of “Midnight Echoes” beside it, the title and progress below",
        video: `${M}/music-desktop-stage.mp4`,
        poster: `${M}/music-desktop-stage-poster.avif`,
      },
      {
        title: "Listening Journal.",
        body: "An opt-in recap of today and the last 7 and 30 days, kept only on your Mac and saved as a picture when you like.",
        media:
          "A Listening Journal recap card for the last 7 days: plays, time listened, top songs and artists",
        size: "870×1380",
        alt: "A Listening Journal “My Week in Music” card: plays, time listened, top songs and top artists on a purple gradient (demo data)",
        src: `${M}/music-listening-journal.avif`,
      },
    ],
  },
]

/* On phones every card is 320 tall: the big cards' crop then keeps the
   Music Studio window's tile row, and the tall cards hold their top edge
   (the menu bar line, the editor's title, the journal's heading). */
function FamilyCard({ card }: { card: Card }) {
  return (
    <figure
      className={cn(
        card.big
          ? "w-[84vw] max-w-[600px] sm:w-[520px] lg:w-[600px]"
          : "w-[66vw] max-w-[290px] sm:w-[260px] lg:w-[290px]"
      )}
    >
      <MediaSlot
        tone="dark"
        shape="tile"
        label={card.media}
        ratio={card.big ? "600 / 460" : "290 / 460"}
        size={card.size}
        src={card.src}
        video={card.video}
        poster={card.poster}
        videoPhone={card.videoPhone}
        posterPhone={card.posterPhone}
        alt={card.alt}
        mediaClassName={cn(!card.big && "object-top", card.mediaClassName)}
        className="h-[320px] w-full sm:h-[420px] lg:h-[460px]"
      />
      <figcaption className="mt-5 pr-4 font-system">
        <p className="text-lede font-semibold text-pretty text-night-ink">
          {card.title}
        </p>
        <p className="mt-1 text-lede text-pretty text-night-soft">
          {card.body}
        </p>
      </figcaption>
    </figure>
  )
}

export function StoryMusic() {
  return (
    <Section tone="dark-alt" space="loose" aria-labelledby="music-title">
      <Container width="page">
        <StoryHeader
          eyebrow="Music"
          title={
            <span
              id="music-title"
              className="max-md:text-[clamp(28px,8.6vw,40px)]"
            >
              <span className="block text-balance">Play a song.</span>
              <span className="block text-balance">The desktop listens.</span>
            </span>
          }
          intro={
            <p className="max-md:text-left">
              <Em>Music Sync turns the cover art into a moving visual,</Em> in
              time with the beat. It works with{" "}
              <Em>Apple Music and Spotify,</Em> and it’s in MacWall today.
            </p>
          }
        />
      </Container>

      {/* Frameless, so the colours fill the width; phones get their own
          4:5 cut. Only the shown one loads (a hidden film never comes
          near the viewport). */}
      <Container width="page" className="mt-12 md:mt-20">
        <div className="hidden md:block">
          <Film
            src="/media/home/music-sync-wide.mp4"
            poster="/media/home/music-sync-wide-poster.avif"
            endFrame="/media/home/music-sync-wide-end.avif"
            label={SYNC_LABEL}
            tone="dark"
            shape="tile"
            ratio="16 / 9"
          />
        </div>
        <div className="md:hidden">
          <Film
            src="/media/home/music-sync-phone.mp4"
            poster="/media/home/music-sync-phone-poster.avif"
            endFrame="/media/home/music-sync-phone-end.avif"
            label={SYNC_LABEL}
            tone="dark"
            shape="tile"
            ratio="4 / 5"
          />
        </div>
      </Container>

      <Container width="wide" className="mt-20 md:mt-28">
        <div className="flex flex-wrap items-center gap-3 font-system">
          <p className="text-lede font-semibold text-night-soft">
            Everything below is new in MacWall 4.2.
          </p>
        </div>
      </Container>

      {ROWS.map((row, index) => (
        <div
          key={row.id}
          className={index === 0 ? "mt-10 md:mt-12" : "mt-20 md:mt-28"}
        >
          <Container width="wide">
            <SubTitle
              title={row.title}
              muted={row.subtitle}
              className="text-[24px] leading-[1.167] tracking-[0.009em]"
            />
          </Container>
          <div className="mt-8 md:mt-10">
            <FilmGroup>
              <CardGallery
                tone="dark"
                label={row.label}
                controls={
                  row.cards.some((card) => card.video) ? (
                    <FilmGroupButton
                      tone="dark"
                      label={`the films in ${row.title.replace(/\.$/, "")}`}
                    />
                  ) : undefined
                }
              >
                {row.cards.map((card) => (
                  <FamilyCard key={card.title} card={card} />
                ))}
              </CardGallery>
            </FilmGroup>
          </div>
        </div>
      ))}
    </Section>
  )
}
