import type { ReactNode } from "react"

import { Container, Section } from "@/components/product/layout"
import { SubTitle } from "@/components/product/section-title"
import { StoryHeader } from "@/components/product/story-header"
import { macwallImportFormatsLabel } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

import { FamilyRow } from "./family-row.client"

/**
 * "All in the family": the everyday features every MacWall user touches,
 * grouped into rows of cards. The pictures are real captures of the app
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
  {
    id: "yours",
    lead: "Make it yours.",
    follow: "Your clips, your cards, your keys.",
    cards: [
      {
        title: "Import your own videos and pictures.",
        body: `During the trial or with Pro, add up to 10 ${macwallImportFormatsLabel} clips or JPG, PNG and HEIC pictures at once. They stay on your Mac.`,
        art: (
          <UploadDrop
            lines={[
              "You can drop up to 10 files at once.",
              "MP4, MOV, M4V, JPG, PNG or HEIC. Any size.",
            ]}
          />
        ),
        wide: true,
      },
      {
        title: "Community uploads.",
        body: "Submit a wallpaper for everyone to use. It carries your name as its author, and you can follow it from pending to approved.",
        art: <CommunityReview />,
        wide: true,
        pro: true,
      },
      {
        title: "Share cards.",
        body: "Every wallpaper has a card with a link and a QR code, ready to send to a friend.",
        still: {
          file: "family-share-card",
          width: 1920,
          height: 1200,
          alt: "MacWall's share sheet for “Mountain Lake Sunrise”: the On a Mac card preview, Poster and Minimal styles, the macwall.app link with Copy and a QR code",
        },
        wide: true,
      },
      {
        title: "Shortcuts from any app.",
        body: "Play or pause the wallpaper, or turn its sound on and off, without opening MacWall. It remembers the sound you chose for each one.",
        art: <ShortcutKeys />,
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
          card.still?.focus?.includes("object-contain")
            ? "bg-night md:bg-paper"
            : "bg-paper"
        )}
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

/**
 * The five dotted rings of the upload drop zone, measured from the panel
 * the owner pointed at on 2026-12-20: 40, 48, 56, 64 and 72 dots, each
 * ring smaller and fainter than the one inside it.
 */
function UploadRings() {
  const rings = [
    { radius: 110, count: 40, size: 16, opacity: 1 },
    { radius: 132, count: 48, size: 14, opacity: 0.8 },
    { radius: 152, count: 56, size: 12, opacity: 0.6 },
    { radius: 175, count: 64, size: 10, opacity: 0.4 },
    { radius: 195, count: 72, size: 8, opacity: 0.2 },
  ] as const
  return (
    <div aria-hidden className="absolute top-1/2 left-1/2 size-[420px] -translate-x-1/2 -translate-y-1/2 scale-[0.42] md:scale-[0.58]">
      {rings.map((ring) =>
        Array.from({ length: ring.count }, (_, index) => {
          const angle = (index / ring.count) * Math.PI * 2 - Math.PI / 2
          return (
            <span
              key={`${ring.radius}-${index}`}
              className="absolute rounded-full bg-upload-dot"
              style={{
                width: ring.size,
                height: ring.size,
                opacity: ring.opacity,
                left: 210 + Math.cos(angle) * ring.radius - ring.size / 2,
                top: 210 + Math.sin(angle) * ring.radius - ring.size / 2,
              }}
            />
          )
        })
      )}
    </div>
  )
}

/**
 * The upload drop zone, drawn rather than cropped from a window. The
 * owner asked for this panel on 2026-12-20 and again for the same design.
 * Limits are MacWall's own.
 */
function UploadDrop({ lines }: { lines: readonly [string, string] }) {
  return (
    <div
      role="img"
      aria-label={`Drop your files here. ${lines.join(" ")}`}
      className="absolute inset-0 flex flex-col items-center border border-dashed border-upload-line bg-night bg-[radial-gradient(120%_80%_at_50%_0%,transparent_0%,rgb(0_110_255_/_0.4)_100%)] px-5 text-center font-system text-night-ink md:px-8"
    >
      <p className="mt-5 text-[22px] leading-[1.2] font-semibold tracking-[-0.02em] md:mt-7 md:text-[28px] md:leading-[1.15]">
        Drop your files here
      </p>
      <p className="mt-1.5 text-[13px] leading-[1.3] text-night-ink/40 md:text-[15px] md:leading-[1.2]">
        <span className="block">{lines[0]}</span>
        <span className="block">{lines[1]}</span>
      </p>
      <div className="relative flex min-h-0 w-full flex-1 items-center justify-center">
        <UploadRings />
        <span className="relative flex size-[76px] items-center justify-center rounded-full border-2 border-dashed border-action/35 bg-action/4 text-action md:size-[108px]">
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="size-[46px] md:size-[68px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 12a9 9 0 1 0 -9 9" />
            <path d="M3.6 9h16.8" />
            <path d="M3.6 15h8.4" />
            <path d="M11.578 3a17 17 0 0 0 0 18" />
            <path d="M12.5 3c1.719 2.755 2.5 5.876 2.5 9" />
            <path d="M18 21v-7m3 3l-3 -3l-3 3" />
          </svg>
        </span>
      </div>
    </div>
  )
}

/**
 * Community uploads, drawn as MacWall’s Submissions screen: two posters,
 * one approved and one rejected, with the same status marks the app uses.
 */
function CommunityReview() {
  const posters = [
    {
      file: "family-poster-mountain",
      width: 1920,
      height: 1080,
      title: "Mountain Lake Sunrise",
      status: "Approved",
      mark: "approve",
    },
    {
      file: "family-poster-fuji",
      width: 1920,
      height: 1080,
      title: "Sunset at Mount Fuji",
      status: "Rejected",
      mark: "reject",
    },
  ] as const
  const tabs = ["Private", "Public", "Submissions"] as const
  return (
    <div
      role="img"
      aria-label="MacWall Submissions: Mountain Lake Sunrise is approved, marked with a verified tick. Sunset at Mount Fuji is rejected, marked with a reject cross."
      className="absolute inset-0 flex flex-col bg-night px-4 pt-4 font-system md:px-6 md:pt-5"
    >
      <div aria-hidden className="flex justify-center gap-1.5">
        {tabs.map((tab) => (
          <span
            key={tab}
            className={cn(
              "rounded-full px-3 py-1.5 text-[12px] leading-none font-semibold tracking-[-0.01em] md:px-3.5 md:text-[13px]",
              tab === "Submissions"
                ? "bg-night-ink text-night"
                : "bg-white/8 text-night-soft"
            )}
          >
            {tab}
          </span>
        ))}
      </div>
      <ul className="mt-4 grid min-h-0 flex-1 grid-cols-2 gap-3 pb-4 md:mt-5 md:gap-4 md:pb-5">
        {posters.map((poster) => (
          <li key={poster.title} className="flex min-h-0 flex-col">
            <span className="relative min-h-0 flex-1 overflow-hidden rounded-card bg-night-tile">
              <HomePicture
                file={poster.file}
                width={poster.width}
                height={poster.height}
                alt=""
                sizes="(min-width: 768px) 280px, 40vw"
                className="absolute inset-0"
              />
              <span
                className={cn(
                  "absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] leading-none font-semibold tracking-[-0.01em] md:top-3 md:left-3 md:text-[12px]",
                  poster.mark === "approve"
                    ? "bg-charge text-night"
                    : "bg-tone-red text-white"
                )}
              >
                <ReviewMark kind={poster.mark} />
                {poster.status}
              </span>
            </span>
            <span className="mt-2 truncate text-[12px] leading-[1.2] font-semibold tracking-[-0.01em] text-night-ink md:text-[14px]">
              {poster.title}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Verified tick for an approved upload, and a cross for a rejected one. */
function ReviewMark({ kind }: { kind: "approve" | "reject" }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      className="size-3"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {kind === "approve" ? (
        <path d="M3.2 8.3 6.3 11.2 12.8 4.6" />
      ) : (
        <>
          <path d="M4.4 4.4 11.6 11.6" />
          <path d="M11.6 4.4 4.4 11.6" />
        </>
      )}
    </svg>
  )
}

/** One Mac key: the symbol, and the word printed under a modifier. */
function Key({
  symbol,
  name,
  label,
}: {
  symbol: string
  name?: string
  label: string
}) {
  return (
    <kbd
      title={label}
      className="flex h-[58px] w-[52px] flex-col items-center justify-center rounded-control border border-white/12 bg-night-alt text-night-ink not-italic md:h-[84px] md:w-[76px]"
    >
      <span className="font-system text-[22px] leading-none font-medium md:text-[30px]">
        {symbol}
      </span>
      {name ? (
        <span className="mt-1 font-system text-[9px] leading-none tracking-[-0.01em] text-night-soft md:text-[11px]">
          {name}
        </span>
      ) : null}
    </kbd>
  )
}

/**
 * The two shortcuts that work in every app (Control-Option-Command-P and
 * -M; `GlobalHotKeys` in 4.1.1, `ShortcutRegistry` in 4.2), drawn as
 * Mac keys: a keyboard shortcut has no screen to capture.
 */
function ShortcutKeys() {
  const rows = [
    { key: "P", does: "Play or pause" },
    { key: "M", does: "Sound on or off" },
  ] as const
  return (
    <div
      role="img"
      aria-label="Two keyboard shortcuts: Control-Option-Command-P plays or pauses the wallpaper, Control-Option-Command-M turns its sound on or off"
      className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-night px-4 font-system md:gap-7 md:px-8"
    >
      {rows.map((row) => (
        <div key={row.key} className="flex flex-col items-center gap-2 md:flex-row md:gap-5">
          <div aria-hidden className="flex gap-1.5 md:gap-2">
            <Key symbol="⌃" name="control" label="Control" />
            <Key symbol="⌥" name="option" label="Option" />
            <Key symbol="⌘" name="command" label="Command" />
            <Key symbol={row.key} label={row.key} />
          </div>
          <p
            aria-hidden
            className="min-w-0 text-[13px] leading-[1.25] font-semibold tracking-[-0.016em] text-pretty text-night-ink md:text-[17px]"
          >
            {row.does}
          </p>
        </div>
      ))}
    </div>
  )
}
