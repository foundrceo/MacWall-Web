import { CardGallery } from "@/components/product/card-gallery.client"
import { Film } from "@/components/product/film.client"
import { FilmGroup, FilmGroupButton } from "@/components/product/film-group.client"
import { Container, Section } from "@/components/product/layout"
import { MediaSlot } from "@/components/product/media-slot"
import { SubTitle } from "@/components/product/section-title"
import { Em, StoryHeader } from "@/components/product/story-header"
import { cn } from "@/lib/utils"

/**
 * Music story, in Apple's "All in the family" format: a headline, a film of
 * the Music page setting a scene on the desktop, then two card rows: the
 * scenes and their light, and the lyrics wherever they show.
 *
 * Facts, from the app: one Music page with eight scenes (MusicScene) and 13
 * lyric styles (LyricStyleRegistry.galleryIDs), set with Show on Desktop;
 * Edge Glow follows the beat, the scenes don't, so the copy never says they
 * do. The floating lyrics window, the menu bar line, the Lyrics Editor and
 * the Listening Journal are the app's own extras. Everything here is off
 * until turned on.
 *
 * All media plays the app's own demo song, "Midnight Echoes" by "MacWall
 * Demo", so no label's cover art or lyrics appear. Films play only while on
 * screen and rest on a still under reduced motion; each gallery's films
 * share one play/pause button beside its arrows.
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

const FILM_LABEL =
  "MacWall’s Music page: Big Record, Turntable and Sleeve are tried on the demo song, then Show on Desktop is clicked and the cover, the spinning record and the lyrics of “Midnight Echoes” fill the Mac’s desktop"

const ROWS: readonly Row[] = [
  {
    id: "music-scenes",
    title: "Eight scenes. One click.",
    subtitle: "Records, covers, colors, or just your wallpaper.",
    label: "Music scenes and Edge Glow",
    cards: [
      {
        big: true,
        title: "The whole desktop, for a song.",
        body: "Melt, Full Cover, Cover, Colors, three kinds of record, or your own wallpaper with only the words. Click one, then Show on Desktop.",
        media: "The Scenes cards on the Music page of the MacWall window",
        size: "1800×1380",
        alt: "The eight scenes on MacWall’s Music page: Melt, Full Cover, Cover, Colors, Sleeve, Turntable, Big Record and My Wallpaper",
        src: `${M}/music-scenes.avif`,
        mediaClassName: "max-sm:object-left",
      },
      {
        title: "Edge Glow.",
        body: "A band of light in the cover’s colors travels around your screen and follows the notch, brightest as the beat lands.",
        media: "A dark desktop edged in warm light from the cover",
        size: "870×1380",
        alt: "Edge Glow: a band of light in the cover’s colors running along the edge of the screen",
        video: `${M}/music-edge-glow.mp4`,
        poster: `${M}/music-edge-glow-poster.avif`,
      },
      {
        title: "Sleeve, Turntable, Big Record.",
        body: "The record slides out, the arm comes down, and it plays what you play.",
        media: "The desktop with the record sliding out of its sleeve",
        size: "870×1380",
        alt: "A record spinning on the desktop, the cover of “Midnight Echoes” beside it with the title and artist below",
        video: `${M}/music-record.mp4`,
        poster: `${M}/music-record-poster.avif`,
        mediaClassName: "object-center",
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
  {
    id: "music-lyrics",
    title: "Lyrics, wherever you look.",
    subtitle: "On the desktop, in a window, in the menu bar.",
    label: "Lyrics features",
    cards: [
      {
        big: true,
        title: "Lyrics, in 13 styles.",
        body: "Synced words land as they’re sung, behind your windows. Drift, Big Word, Typewriter, Chat and Receipts are only five of them.",
        media:
          "A desktop mid-song: synced lyrics in the Drift style over a live wallpaper",
        size: "1800×1380",
        alt: "Lyrics over a live wallpaper of a stormy sky: “Midnight lights across the city sky”, each word landing as it is sung",
        video: `${M}/music-desktop-lyrics.mp4`,
        poster: `${M}/music-desktop-lyrics-poster.avif`,
        // Phones get a square cut on the lyric column, so no line is cut.
        videoPhone: `${M}/music-desktop-lyrics-phone.mp4`,
        posterPhone: `${M}/music-desktop-lyrics-phone-poster.avif`,
      },
      {
        big: true,
        title: "Choose by looking.",
        body: "Every style plays on the Music page before you pick it. Size, font, colors and glow are right beside it.",
        media: "The Music page of the MacWall window with the All Styles cards",
        size: "1800×1380",
        alt: "MacWall’s Music page with the Drift lyric style chosen: Show on Desktop, and below it the cards for Flow, Drift, Icons, Lens, Big Word, Typewriter, Stars and Vine",
        src: `${M}/music-page.avif`,
        mediaClassName: "max-sm:object-left",
      },
      {
        title: "A floating lyrics window.",
        body: "A small window floats over your apps. Drag it anywhere, or let clicks pass straight through.",
        media:
          "A compact lyrics window floating over the desktop, the current line highlighted",
        size: "870×1380",
        alt: "MacWall’s floating lyrics window over a live wallpaper, showing the line being sung",
        src: `${M}/music-floating-lyrics-card.avif`,
      },
      {
        title: "A lyric line in the menu bar.",
        body: "The line being sung shows at the top of the screen, so the words stay in view while you work.",
        media: "Tight crop of the menu bar with the line being sung in it",
        size: "870×1380",
        alt: "The menu bar of a Mac with the line being sung in it, over a live wallpaper",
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
]

/* On phones every card is 320 tall: the big cards' crop then keeps the
   middle of the Music page, and the tall cards hold their top edge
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
              <Em>Pick a scene, pick a lyric style, click Show on Desktop.</Em>{" "}
              Your song fills the desktop behind your windows, with words that
              move as they’re sung. It works with{" "}
              <Em>Apple Music and Spotify.</Em>
            </p>
          }
        />
      </Container>

      {/* Frameless, so the scene fills the width; phones get their own
          4:5 cut. Only the shown one loads (a hidden film never comes
          near the viewport). */}
      <Container width="page" className="mt-12 md:mt-20">
        <div className="hidden md:block">
          <Film
            src="/media/home/music-film-wide.mp4"
            poster="/media/home/music-film-wide-poster.avif"
            endFrame="/media/home/music-film-wide-end.avif"
            label={FILM_LABEL}
            tone="dark"
            shape="tile"
            ratio="16 / 9"
          />
        </div>
        <div className="md:hidden">
          <Film
            src="/media/home/music-film-phone.mp4"
            poster="/media/home/music-film-phone-poster.avif"
            endFrame="/media/home/music-film-phone-end.avif"
            label={FILM_LABEL}
            tone="dark"
            shape="tile"
            ratio="4 / 5"
          />
        </div>
      </Container>

      {ROWS.map((row) => (
        <div key={row.id} className="mt-20 md:mt-28">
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
