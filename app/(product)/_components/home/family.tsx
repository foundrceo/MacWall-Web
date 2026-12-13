import type { ReactNode } from "react"

import { Container, Section } from "@/components/product/layout"
import { SubTitle } from "@/components/product/section-title"
import { StoryHeader } from "@/components/product/story-header"
import { macwallImportFormatsLabel } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

import { FamilyRow } from "./family-row.client"

/**
 * "All in the family": the everyday features every MacWall user touches,
 * grouped into rows of cards. Everything here has shipped (4.1.1 or
 * earlier). The pictures are real captures of the app
 * (`public/media/home/family-*`), each at its card's export size with an
 * AVIF twin and a half-size pair. Search and Set from the web are left to
 * the closer look above, so no feature is shown twice in a row.
 */

/**
 * A still from `public/media/home`, served as AVIF with a JPEG fallback.
 * `file` is the name without extension; `<file>-half` exists alongside
 * (never `@` in a public file name: Cloudflare's static assets redirect
 * `%40` names to themselves forever, 2026-12-13)
 * unless `half` is false. Fills its positioned parent (object-cover).
 * Shared with the compare tile (`compare.tsx`).
 */
export function HomePicture({
  file,
  width,
  height,
  alt,
  sizes,
  half = true,
  priority,
  className,
  imgClassName,
}: {
  file: string
  /** The full-size file's pixel width and height. */
  width: number
  height: number
  /** Empty when the picture is decorative (the box carries the name). */
  alt: string
  /** The `sizes` hint for the browser's pick between the two widths. */
  sizes: string
  half?: boolean
  priority?: boolean
  className?: string
  /** object-position and the like, on the <img>. */
  imgClassName?: string
}) {
  // A plain <picture> (inside <picture>, Next's no-img-element rule allows
  // it): next/image would re-encode stills already exported as AVIF.
  const base = `/media/home/${file}`
  const set = (ext: string) =>
    half
      ? `${base}-half.${ext} ${Math.round(width / 2)}w, ${base}.${ext} ${width}w`
      : `${base}.${ext} ${width}w`
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <img
        src={`${base}.jpg`}
        srcSet={set("jpg")}
        sizes={sizes}
        width={width}
        height={height}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={cn("size-full object-cover", imgClassName)}
      />
    </picture>
  )
}

type Still = {
  /** File name in public/media/home, without extension. */
  file: string
  width: number
  height: number
  alt: string
  /**
   * Where the crop sits on phones, where a card is shorter than the
   * picture's own ratio (object-position utilities; md and up show the
   * whole picture, so this is reset there).
   */
  focus?: string
}

type Card = {
  /** Bold opening sentence, set in ink. */
  title: string
  /** Grey sentence that follows the title. */
  body: string
  /** The capture shown on the card. */
  still?: Still
  /** A drawing in place of a capture, for things a screenshot can't show. */
  art?: ReactNode
  /** An 8:5 card instead of 3:4 (its still is 1280x800). */
  wide?: boolean
  /** Pro-only features carry a small note. */
  pro?: boolean
}

type Block = {
  id: string
  lead: string
  follow: string
  cards: readonly Card[]
}

const BLOCKS: readonly Block[] = [
  {
    id: "library",
    lead: "Your library, your way.",
    follow: "Organized around your day.",
    cards: [
      {
        title: "Shuffle.",
        body: "Play your Favorites, your downloads or everything you’ve saved, at random or in order, changing every 5 minutes to once a week.",
        still: {
          file: "family-shuffle",
          width: 1280,
          height: 800,
          alt: "MacWall's Library › Favorites with the Shuffling Favorites menu open: Random or In Order, change every 5 min to 1 week, and Stop Shuffle, beside favourites such as Mountain Lake Sunrise and Aerial Ocean Waves",
          focus: "object-right",
        },
        wide: true,
      },
      {
        title: "Day Schedule.",
        body: "In Playlists, give each part of the day its own wallpaper, set like alarms. Mornings can look different from nights.",
        still: {
          file: "family-day-schedule",
          width: 600,
          height: 800,
          alt: "MacWall's Playlists set like alarms: 7:00 Island Cottage At Dawn, 12:00 Sunlit Coastal Village, 6:00 PM Retro Ocean Sunset, 10:00 PM Snowy Cabin At Night",
          focus: "object-top",
        },
      },
      {
        title: "Favorites.",
        body: "Click the heart on any wallpaper and it waits for you in your Library.",
        still: {
          file: "family-favorites",
          width: 600,
          height: 800,
          alt: "The “Aerial Ocean Waves” wallpaper page in MacWall with its heart filled beside Set Wallpaper",
          focus: "object-bottom",
        },
      },
      {
        title: "Remove Download.",
        body: "Free up space without losing a thing. The wallpaper stays in your Library, ready to download again.",
        still: {
          file: "family-remove-download",
          width: 600,
          height: 800,
          alt: "Library › Downloaded in MacWall with a card's menu open: View Details, Add to Favorites, Set as Wallpaper and Remove Download (30.4 MB) highlighted",
          focus: "object-top",
        },
      },
    ],
  },
  {
    id: "yours",
    lead: "Make it yours.",
    follow: "Your clips, your sound, your keys.",
    cards: [
      {
        title: "Import your own videos and pictures.",
        body: `Add ${macwallImportFormatsLabel} clips, or JPEG, PNG and HEIC pictures, as private wallpapers, up to 10 at once. They stay on your Mac.`,
        still: {
          file: "family-import",
          width: 1280,
          height: 800,
          alt: "MacWall's Upload Wallpaper, Private: a personal clip “Beach Sunset.mp4” in the preview, its name and Nature category, “Stays on this Mac”, Add 2 to Library and a queue of two",
          focus: "object-right",
        },
        wide: true,
        pro: true,
      },
      {
        title: "Community uploads.",
        body: "Submit a wallpaper for everyone to use. It carries your name as its author, and you can follow it from pending to approved.",
        still: {
          file: "family-community-uploads",
          width: 600,
          height: 800,
          alt: "MacWall's Upload Wallpaper set to Public: Share with everyone. Choose files, check the details, submit for review",
        },
        pro: true,
      },
      {
        title: "Sound, per wallpaper.",
        body: "Some wallpapers come with sound. One switch turns it on, and MacWall remembers your choice for each one.",
        still: {
          file: "family-sound",
          width: 600,
          height: 800,
          alt: "Settings › Sound with Wallpaper sound on for “Sunlit Abandoned Window”, volume at 100%, over that wallpaper's page",
          focus: "object-top",
        },
      },
      {
        title: "Share cards.",
        body: "Every wallpaper has a card with a link and a QR code, ready to send to a friend.",
        still: {
          file: "family-share-card",
          width: 1280,
          height: 800,
          alt: "MacWall's share sheet for “Aurora Over the Lake”: the On a Mac card preview, Poster and Minimal styles, the macwall.app link with Copy and a QR code",
        },
        wide: true,
      },
      {
        title: "Shortcuts from any app.",
        body: "Play or pause the wallpaper, or turn its sound on and off, without opening MacWall.",
        art: <ShortcutKeys />,
      },
    ],
  },
]

export function Family() {
  return (
    <Section tone="alt" aria-labelledby="family-title">
      <Container>
        <StoryHeader
          eyebrow="Built in"
          title={
            <span id="family-title">
              <span className="block">Everything you need.</span>
              <span className="block">Nothing you don’t.</span>
            </span>
          }
        />
      </Container>

      {/* The family shot: a frameless crop of one real Explore capture, so
          the app's own type reads at full size (the window is about 1260px
          wide at 1440, as on the Mac). Phones zoom into its top-left corner:
          the title, the category pills and the first wallpapers. */}
      <Container width="wide" className="mt-12 md:mt-16">
        <div className="relative aspect-[4/5] overflow-hidden rounded-media bg-night squircle md:aspect-[1260/612]">
          <HomePicture
            file="family-hero-explore"
            width={2400}
            height={1558}
            sizes="(min-width: 768px) min(87.5vw, 1260px), 262vw"
            alt="MacWall’s Explore tab on a live ocean desktop: Nature with Filter · 2, eight 4K wallpapers with sound such as Flower House, Sunset Ambience and Reef Shark Glide"
            className="absolute inset-y-0 left-0 w-[300%] max-w-none md:w-full"
            imgClassName="object-left-top md:object-[50%_16%]"
          />
        </div>
      </Container>

      <div className="mt-20 flex flex-col gap-20 md:mt-28 md:gap-28">
        {BLOCKS.map((block) => (
          <FamilyBlock key={block.id} block={block} />
        ))}
      </div>
    </Section>
  )
}

function FamilyBlock({ block }: { block: Block }) {
  const headingId = `family-${block.id}`
  const total = block.cards.length
  return (
    <div>
      <Container width="wide">
        <SubTitle id={headingId} title={block.lead} muted={block.follow} />
      </Container>
      <div className="mt-8 md:mt-10">
        <FamilyRow label={block.lead.replace(/\.$/, "")}>
          {block.cards.map((card, index) => (
            <FamilyCard
              key={card.title}
              card={card}
              position={`${index + 1} of ${total}`}
            />
          ))}
        </FamilyRow>
      </div>
    </div>
  )
}

function FamilyCard({ card, position }: { card: Card; position: string }) {
  const wide = card.wide === true
  return (
    <div
      data-slide
      role="group"
      aria-roledescription="slide"
      aria-label={position}
      className={cn(
        "shrink-0 snap-start",
        wide ? "w-[min(84vw,640px)]" : "w-[min(72vw,300px)]"
      )}
    >
      {/* Every card in a row shares one height (Apple's family rows); wide
          cards are 8:5 and the others 3:4 from md up, so nothing is cropped
          there. Phones crop to the card, focused per picture. */}
      <div
        data-media-slot="filled"
        className="relative isolate h-[300px] w-full overflow-hidden rounded-tile bg-paper squircle md:h-[400px]"
      >
        {card.still ? (
          <HomePicture
            file={card.still.file}
            width={card.still.width}
            height={card.still.height}
            alt={card.still.alt}
            sizes={wide ? "(min-width: 768px) 640px, 84vw" : "(min-width: 768px) 300px, 72vw"}
            className="absolute inset-0"
            imgClassName={cn(card.still.focus, "md:object-center")}
          />
        ) : (
          card.art
        )}
      </div>
      <p className="mt-5 max-w-[34ch] font-system text-[17px] leading-[1.47] font-semibold tracking-[-0.022em] text-pretty text-ink-soft">
        <strong className="font-semibold text-ink-strong">{card.title}</strong>{" "}
        {card.body}
        {card.pro ? (
          <span className="ml-1.5 inline-flex h-5 translate-y-[-1px] items-center rounded-full border border-line px-2 align-middle text-fine leading-none font-semibold text-ink-soft">
            Pro
          </span>
        ) : null}
      </p>
    </div>
  )
}

/** One key of a drawn Mac keyboard: a dark keycap with its symbol. */
function Key({ children, label }: { children: ReactNode; label: string }) {
  return (
    <kbd
      title={label}
      className="flex size-12 items-center justify-center rounded-2xl border border-night-line bg-white/10 font-system text-[22px] leading-none font-medium text-night-ink not-italic md:size-14 md:text-[26px]"
    >
      {children}
    </kbd>
  )
}

/**
 * The two shortcuts that work in every app (Control-Option-Command-P and
 * -M; `GlobalHotKeys` in 4.1.1, `ShortcutRegistry` in 4.2), drawn as
 * keycaps: a keyboard shortcut has no screen to capture.
 */
function ShortcutKeys() {
  const rows = [
    { key: "P", name: "P", does: "Play or pause the wallpaper" },
    { key: "M", name: "M", does: "Sound on or off" },
  ] as const
  return (
    <div
      role="img"
      aria-label="Two keyboard shortcuts: Control-Option-Command-P plays or pauses the wallpaper, Control-Option-Command-M turns its sound on or off"
      className="absolute inset-0 flex flex-col items-center justify-center gap-9 bg-night-tile md:gap-11"
    >
      {rows.map((row) => (
        <div key={row.key} className="flex flex-col items-center gap-3.5">
          <div aria-hidden className="flex gap-2">
            <Key label="Control">⌃</Key>
            <Key label="Option">⌥</Key>
            <Key label="Command">⌘</Key>
            <Key label={row.name}>{row.key}</Key>
          </div>
          <p
            aria-hidden
            className="font-system text-[14px] leading-[1.43] tracking-[-0.016em] text-night-soft"
          >
            {row.does}
          </p>
        </div>
      ))}
    </div>
  )
}
