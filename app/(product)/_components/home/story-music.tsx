import { MusicScreenZoom } from "./music-screen-zoom.client"
import { CardGallery } from "@/components/product/card-gallery.client"
import { Film } from "@/components/product/film.client"
import { LYRIC_STYLE_COUNT } from "@/lib/macwall-pricing-copy"
import { productFilms } from "@/lib/marketing-assets-urls"
import { FilmGroup, FilmGroupButton } from "@/components/product/film-group.client"
import { Container, Section } from "@/components/product/layout"
import { MacBookSilver } from "@/components/product/macbook-pro"
import { MediaSlot } from "@/components/product/media-slot"
import { SubTitle } from "@/components/product/section-title"
import { Em, StoryHeader } from "@/components/product/story-header"
import { cn } from "@/lib/utils"

/**
 * Music story, in Apple's "All in the family" format: a headline, a film of
 * the Music page setting a scene on the desktop, then two card rows: the
 * scenes and their light, and the lyrics wherever they show.
 *
 * Facts, from the app: one Music page with eight scenes (MusicScene) and 21
 * lyric styles (LyricStyleRegistry.galleryIDs), set with Show on Desktop;
 * Edge Glow follows the beat, the scenes don't, so the copy never says they
 * do. The floating lyrics window, the menu bar line, the Lyrics Editor and
 * the Listening Journal are the app's own extras. Everything here is off
 * until turned on.
 *
 * The main recording shows Music Sync on the desktop. The detail cards
 * use the app’s demo song, “Midnight Echoes”; each gallery’s films
 * share one play/pause button beside its arrows.
 */

const LYRICS_CARD_TITLE = `Lyrics, in ${LYRIC_STYLE_COUNT} styles.`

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
  slotClassName?: string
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
        big: true,
        title: "Edge Glow.",
        body: "A band of light in the cover’s colors travels around your screen and follows the notch, brightest as the beat lands.",
        media: "A MacBook screen with Edge Glow along the edge",
        size: "1200×920",
        alt: "Edge Glow: a white band of light along the edge of a MacBook screen, following the notch",
        src: `${M}/music-edge-glow-owner.avif`,
      },
      {
        big: true,
        title: "Sleeve, Turntable, Big Record.",
        body: "The record slides out, the arm comes down, and it plays what you play.",
        media: "The desktop with the record sliding out of its sleeve",
        size: "814×546",
        alt: "A record sliding out of its sleeve, the cover of “Loser” by Tame Impala with the title and artist below",
        src: `${M}/music-record-sleeve.avif`,
        // On a phone the card is nearly square. Show the whole still so the
        // sleeve, the record and the title all stay in.
        mediaClassName: "max-sm:object-contain",
        slotClassName: "bg-night",
      },
      {
        big: true,
        title: "Listening Journal.",
        body: "An opt-in recap of today and the last 7 and 30 days, kept only on your Mac and saved as a picture when you like.",
        media:
          "Spotify open on the Aura Songs playlist, with the playing song and a lyrics preview",
        size: "1200×926",
        alt: "Spotify on the Aura Songs playlist by foundrceo: Top Dawg by ALBLAK 52 and Icegergert playing, with a lyrics preview",
        src: `${M}/music-listening-journal-spotify.avif`,
        // The Spotify window is a little taller than the card. Keep the
        // playlist, the song and the lyrics preview all in.
        mediaClassName: "object-contain",
        slotClassName: "bg-night",
      },
    ],
  },
  {
    id: "music-lyrics",
    title: "Lyrics, wherever you look.",
    subtitle: "On the desktop and in a window.",
    label: "Lyrics features",
    cards: [
      {
        big: true,
        title: LYRICS_CARD_TITLE,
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
        big: true,
        title: "Compatible with Apple Music and Spotify.",
        body: "The floating lyrics window follows the song in either app.",
        media:
          "Apple Music and Spotify playing the same song, shown as the owner sent the shot",
        size: "1200×920",
        alt: "Apple Music and Spotify playing Cloud 9 by Megan Thee Stallion",
        src: `${M}/music-floating-phones-card.avif`,
        slotClassName: "bg-paper-alt",
      },
      {
        big: true,
        title: "Lyrics Editor.",
        body: "Tap along to time a song by line or by word, and import or export LRC files.",
        media:
          "The Lyrics Editor window: a song’s timestamped lines in the Timing pane, one line being timed word by word with the Lines and Words tap bar",
        size: "870×667",
        alt: "MacWall’s Lyrics Editor timing “Midnight Echoes” word by word: timestamped lines, the line “Calling back the way we knew” selected, the Lines and Words tap bar",
        src: `${M}/music-lyrics-editor.avif`,
      },
    ],
  },
]

const CARD_HEADLINES: Record<
  string,
  { lines: readonly string[]; tone: "light" | "night" | "record" }
> = {
  "The whole desktop, for a song.": {
    lines: ["The whole", "desktop,", "for a song."],
    tone: "light",
  },
  "Sleeve, Turntable, Big Record.": {
    lines: ["Sleeve,", "Turntable,", "Big Record."],
    tone: "record",
  },
  "Listening Journal.": {
    lines: ["Listening", "Journal."],
    tone: "night",
  },
  "Compatible with Apple Music and Spotify.": {
    lines: ["Compatible with", "Apple Music", "and Spotify"],
    tone: "light",
  },
  [LYRICS_CARD_TITLE]: {
    lines: [LYRICS_CARD_TITLE],
    tone: "night",
  },
  "Lyrics Editor.": {
    lines: ["Lyrics Editor."],
    tone: "night",
  },
}

/* Every card in both rows is the wide card, 600×460 from lg and 320 tall
   on phones. The crops hold the subject: the Music page, the record, the
   Spotify window, and the floating lyrics over Apple Music and Spotify. */
function FamilyCard({ card }: { card: Card }) {
  if (card.title === "Choose by looking." && card.src) {
    return (
      <figure className="w-[84vw] max-w-[600px] sm:w-[520px] lg:w-[600px]">
        <div className="squircle relative h-[320px] w-full overflow-hidden rounded-tile sm:h-[420px] lg:h-[460px]">
          <p className="relative z-10 px-6 pt-5 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em] whitespace-nowrap sm:px-8 sm:pt-7 sm:text-[28px]">
            <span className="text-ink-strong">Choose by </span>
            <span className="text-ink-soft">looking.</span>
          </p>
          {/* Silver keyboard view on the right, so the Music page on the
              screen stays the thing you see. */}
          <div
            className="absolute right-3 bottom-[-8%] w-[86%] sm:right-4 sm:w-[84%]"
            style={{
              maskImage: "linear-gradient(black 90%, transparent 100%)",
              WebkitMaskImage: "linear-gradient(black 90%, transparent 100%)",
            }}
          >
            <MacBookSilver sizes="(max-width: 767px) 100vw, 680px">
              {/* eslint-disable-next-line @next/next/no-img-element -- the Music window, filling the silver screen */}
              <img
                src={`${M}/music-page-window.avif`}
                alt={card.alt ?? card.media}
                className="absolute inset-0 size-full object-cover object-center"
                loading="lazy"
                decoding="async"
              />
            </MacBookSilver>
          </div>
        </div>
        <figcaption className="mt-5 pr-4 font-system">
          <p className="text-lede font-semibold text-pretty text-ink-strong">
            {card.title}
          </p>
          <p className="mt-1 text-lede text-pretty text-ink-soft">
            {card.body}
          </p>
        </figcaption>
      </figure>
    )
  }

  if (card.title === "Lyrics Editor." && card.src) {
    return (
      <figure className="w-[84vw] max-w-[600px] sm:w-[520px] lg:w-[600px]">
        <div className="squircle relative h-[320px] w-full overflow-hidden rounded-tile bg-[#16171c] sm:h-[420px] lg:h-[460px]">
          <p className="relative z-10 px-6 pt-6 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em] whitespace-nowrap sm:px-8 sm:pt-8 sm:text-[28px]">
            <span className="text-night-ink">Lyrics </span>
            <span className="text-night-soft">Editor.</span>
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element -- the editor picture, set in the lower right with a border */}
          <img
            src={card.src}
            alt={card.alt ?? card.media}
            className="absolute right-4 bottom-4 h-[72%] w-auto max-w-[78%] rounded-media border border-white/20 object-contain sm:right-5 sm:bottom-5"
            loading="lazy"
            decoding="async"
          />
        </div>
        <figcaption className="mt-5 pr-4 font-system">
          <p className="text-lede font-semibold text-pretty text-ink-strong">
            {card.title}
          </p>
          <p className="mt-1 text-lede text-pretty text-ink-soft">
            {card.body}
          </p>
        </figcaption>
      </figure>
    )
  }

  const headline = CARD_HEADLINES[card.title]
  if (headline && (card.src || card.video)) {
    const dark = headline.tone !== "light"
    const whole =
      card.title === "Compatible with Apple Music and Spotify." ||
      card.title === "Listening Journal." ||
      card.title === "Sleeve, Turntable, Big Record." ||
      card.title === "Lyrics Editor."
    const filmOnCard = card.title === LYRICS_CARD_TITLE && card.video
    const oneLine =
      filmOnCard || card.title === "Lyrics Editor."
    return (
      <figure className="w-[84vw] max-w-[600px] sm:w-[520px] lg:w-[600px]">
        <div
          className={cn(
            "squircle relative flex h-[320px] w-full flex-col overflow-hidden rounded-tile sm:h-[420px] lg:h-[460px]",
            headline.tone === "light" && "bg-paper-alt",
            headline.tone === "night" && "bg-night",
            headline.tone === "record" && "bg-[#424242]",
            card.title === "Lyrics Editor." && "bg-[#16171c]"
          )}
        >
          {filmOnCard && card.video ? (
            <Film
              src={card.video}
              srcPhone={card.videoPhone}
              poster={card.poster}
              posterPhone={card.posterPhone}
              label={card.alt ?? card.media}
              fill
              fit="cover"
              shape="none"
              tone="dark"
              mediaClassName="object-center"
            />
          ) : null}
          <p
            className={cn(
              "relative z-10 px-6 pt-5 text-[28px] leading-[1.05] font-semibold tracking-[-0.03em] sm:px-8 sm:pt-7 sm:text-[40px]",
              oneLine &&
                "px-6 pt-6 text-[22px] leading-[1.15] tracking-[-0.02em] whitespace-nowrap sm:px-8 sm:pt-8 sm:text-[28px]",
              dark ? "text-night-ink" : "text-ink-strong"
            )}
          >
            {filmOnCard ? (
              <>
                <span className="text-night-ink">Lyrics, </span>
                <span className="text-night-soft">in {LYRIC_STYLE_COUNT} styles.</span>
              </>
            ) : card.title === "Lyrics Editor." ? (
              <>
                <span className="text-night-ink">Lyrics </span>
                <span className="text-night-soft">Editor.</span>
              </>
            ) : (
              headline.lines.map((line, index) => (
                <span key={line}>
                  {index > 0 ? <br /> : null}
                  {line}
                </span>
              ))
            )}
          </p>
          {filmOnCard ? null : (
          <div className="relative mt-3 min-h-0 flex-1 sm:mt-4">
            {card.video ? (
              <Film
                src={card.video}
                srcPhone={card.videoPhone}
                poster={card.poster}
                posterPhone={card.posterPhone}
                label={card.alt ?? card.media}
                fill
                fit="cover"
                shape="none"
                tone="dark"
                mediaClassName="object-center"
              />
            ) : card.src ? (
              // eslint-disable-next-line @next/next/no-img-element -- the card picture, held under the stacked headline
              <img
                src={card.src}
                alt={card.alt ?? card.media}
                className={cn(
                  "absolute inset-0 size-full",
                  whole
                    ? "object-contain object-center"
                    : cn(card.mediaClassName, "object-cover object-bottom")
                )}
                loading="lazy"
                decoding="async"
              />
            ) : null}
          </div>
          )}
        </div>
        <figcaption className="mt-5 pr-4 font-system">
          <p className="text-lede font-semibold text-pretty text-ink-strong">
            {card.title}
          </p>
          <p className="mt-1 text-lede text-pretty text-ink-soft">
            {card.body}
          </p>
        </figcaption>
      </figure>
    )
  }

  if (card.title === "Edge Glow." && card.src) {
    return (
      <figure className="w-[84vw] max-w-[600px] sm:w-[520px] lg:w-[600px]">
        <div className="squircle flex h-[320px] w-full flex-col overflow-hidden rounded-tile bg-night sm:h-[420px] lg:h-[460px]">
          <p className="px-6 pt-6 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em] text-pretty sm:px-8 sm:pt-8 sm:text-[28px]">
            <span className="text-night-ink">Edge Glow, </span>
            <span className="text-night-soft">for the late night sessions</span>
          </p>
          <div className="relative mt-4 min-h-0 flex-1 sm:mt-5">
            {/* eslint-disable-next-line @next/next/no-img-element -- the owner’s Edge Glow picture, cropped to the card */}
            <img
              src={card.src}
              alt={card.alt ?? card.media}
              className="absolute inset-0 size-full object-cover object-left-top"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
        <figcaption className="mt-5 pr-4 font-system">
          <p className="text-lede font-semibold text-pretty text-ink-strong">
            {card.title}
          </p>
          <p className="mt-1 text-lede text-pretty text-ink-soft">
            {card.body}
          </p>
        </figcaption>
      </figure>
    )
  }

  return (
    <figure
      className={cn(
        card.big
          ? "w-[84vw] max-w-[600px] sm:w-[520px] lg:w-[600px]"
          : "w-[66vw] max-w-[290px] sm:w-[260px] lg:w-[290px]"
      )}
    >
      <MediaSlot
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
        className={cn(
          "h-[320px] w-full sm:h-[420px] lg:h-[460px]",
          card.slotClassName
        )}
      />
      <figcaption className="mt-5 pr-4 font-system">
        <p className="text-lede font-semibold text-pretty text-ink-strong">
          {card.title}
        </p>
        <p className="mt-1 text-lede text-pretty text-ink-soft">
          {card.body}
        </p>
      </figcaption>
    </figure>
  )
}

export function StoryMusic() {
  return (
    <Section
      tone="light"
      space="loose"
      aria-labelledby="music-title"
      className="overflow-x-visible"
    >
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

      <div className="mt-12 md:mt-20">
        <FilmGroup>
          {/* Scroll pins the stage: the screen fills the view, then pulls
              back to the silver MacBook and stays there. */}
          <MusicScreenZoom
            controls={<FilmGroupButton label="the Music film" size="md" />}
          >
            <MacBookSilver screen="wide">
              {/* The wide screen matches the 16:9 film, so the desktop fills
                  it with no black bars and no crop. */}
              <Film {...productFilms.music} fill fit="cover" tone="dark" />
            </MacBookSilver>
          </MusicScreenZoom>
        </FilmGroup>
      </div>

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
                label={row.label}
                controls={
                  row.cards.some((card) => card.video) ? (
                    <FilmGroupButton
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
