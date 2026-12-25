import { Container, Section } from "@/components/product/layout"
import { SubTitle } from "@/components/product/section-title"
import { StoryHeader } from "@/components/product/story-header"
import { cn } from "@/lib/utils"

import { FamilyRow } from "./family-row.client"
import { HomePicture } from "./home-picture"
import { YoursCards } from "./yours-cards"

/**
 * "All in the family": the everyday features every MacWall user touches,
 * grouped into rows of cards. The pictures are real captures of the app
 * (`public/media/home/family-*`), each at its card's export size with an
 * AVIF twin and a half-size pair. Search and Set from the web are left to
 * the closer look above, so no feature is shown twice in a row.
 */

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
  still: Still
  /** An 8:5 card instead of 3:4 (its still is 1280x800). */
  wide?: boolean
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
          width: 1920,
          height: 1200,
          alt: "MacWall's Library with the player's shuffle menu open: play from Favorites, Downloaded or All Saved, Random or In Order, change every 5 minutes to 1 week",
          focus: "object-right",
        },
        wide: true,
      },
      {
        title: "Change on schedule.",
        body: "In Playlists, give each part of the day its own wallpaper, set like alarms. Mornings can look different from nights.",
        still: {
          file: "family-library-schedule",
          width: 900,
          height: 562,
          alt: "MacWall's Playlists set like alarms: 7:00 AM Island Cottage At Dawn, 12:00 PM Seaside Cottage Garden, 6:00 PM Mountain Lake Sunrise",
          focus: "object-contain md:object-cover",
        },
        wide: true,
      },
      {
        title: "Favorites.",
        body: "Click the heart on any wallpaper and it waits for you in your Library.",
        still: {
          file: "family-library-favorites",
          width: 900,
          height: 562,
          alt: "The “Aerial Ocean Waves” page in MacWall: Set Wallpaper, with the heart and its 109 likes beside it",
          focus: "object-contain md:object-cover",
        },
        wide: true,
      },
      {
        title: "Remove Download.",
        body: "Free up space without losing a thing. The wallpaper stays in your Library, ready to download again.",
        still: {
          file: "family-library-remove",
          width: 900,
          height: 562,
          alt: "Library › Downloaded in MacWall with a card's menu open: View Details, Add to Favorites, Set as Wallpaper and Remove Download (77.2 MB) highlighted",
          focus: "object-contain md:object-cover",
        },
        wide: true,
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

      {/* The family shot: the real MacWall window over the house wallpaper,
          the way Apple shows its Mac apps. Phones show its left part. */}
      <Container width="wide" className="mt-12 md:mt-16">
        <div className="relative aspect-[4/5] overflow-hidden rounded-tile bg-night squircle md:aspect-[16/10]">
          <HomePicture
            file="family-hero-home"
            width={2520}
            height={1575}
            sizes="(min-width: 768px) min(87.5vw, 1260px), 87.5vw"
            alt="MacWall’s Library over a live wallpaper of clouds above a green hill: Seaside Cottage Garden, Aurora Over the Lake, Sunset at Mount Fuji, Mountain Lake Sunrise and more, with the player bar below"
            className="absolute inset-0"
            imgClassName="object-[14%_50%] md:object-center"
          />
        </div>
      </Container>

      <div className="mt-20 flex flex-col gap-20 md:mt-28 md:gap-28">
        {BLOCKS.map((block) => (
          <FamilyBlock key={block.id} block={block} />
        ))}
        <YoursCards />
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
        className={cn(
          "relative isolate h-[300px] w-full overflow-hidden rounded-tile squircle md:h-[400px]",
          card.still.focus?.includes("object-contain")
            ? "bg-night md:bg-paper"
            : "bg-paper"
        )}
      >
        <HomePicture
          file={card.still.file}
          width={card.still.width}
          height={card.still.height}
          alt={card.still.alt}
          sizes={wide ? "(min-width: 768px) 640px, 84vw" : "(min-width: 768px) 300px, 72vw"}
          className="absolute inset-0"
          imgClassName={cn(card.still.focus, "md:object-center")}
        />
      </div>
      <p className="mt-5 max-w-[34ch] font-system text-[17px] leading-[1.47] font-semibold tracking-[-0.022em] text-pretty text-ink-soft">
        <strong className="font-semibold text-ink-strong">{card.title}</strong>{" "}
        {card.body}
      </p>
    </div>
  )
}
