import type { ReactNode } from "react"

import { Container } from "@/components/product/layout"
import { MacBookPro } from "@/components/product/macbook-pro"
import { SubTitle } from "@/components/product/section-title"
import { macwallImportFormatsLabel } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

import { FamilyRow } from "./family-row.client"
import { HomePicture } from "./home-picture"
import { IncentiveDetails } from "./incentives.client"

/**
 * "Make it yours.": Apple's feature cards, at Apple's own sizes (measured on
 * apple.com/in/macbook-pro/proled-xdr-display, 2026-12-24):
 *   up to 734px    260 x 414, 24px padding, picture 200px tall
 *   735 to 1068px  344 x 453, 28px padding, picture 260px tall
 *   from 1069px    372 x 495, 32px padding, picture 284px tall
 * A label, a headline and one line sit at the top, one picture is pinned to
 * the bottom, and the "+" opens the details over the whole card.
 */

type YoursCard = {
  id: string
  label: string
  headline: string
  body: string
  /** Fills the picture area; decorative, the words carry the meaning. */
  art: ReactNode
  detailTitle: string
  detail: ReactNode
}

function Strong({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-ink-strong">{children}</strong>
}

/** The real MacWall screen at the top of a card's details. */
function Capture(props: {
  file: string
  width: number
  height: number
  alt: string
  imgClassName?: string
}) {
  return (
    <div className="relative aspect-[8/5] overflow-hidden rounded-media bg-night">
      <HomePicture
        {...props}
        sizes="(min-width: 768px) 664px, 88vw"
        className="absolute inset-0"
      />
    </div>
  )
}

const CARDS: readonly YoursCard[] = [
  {
    id: "import",
    label: "Your Own Files",
    headline: "Your videos. Now your wallpaper.",
    body: "Drop in up to 10 videos or photos at once.",
    art: <Prints />,
    detailTitle: "Bring your own videos and photos.",
    detail: (
      <>
        <Capture
          file="family-import"
          width={1920}
          height={1200}
          alt="MacWall’s Upload Wallpaper page with a beach sunset video ready to add: its name, a category and two files in the queue"
        />
        <p>
          <Strong>Add up to 10 files at once.</Strong> {macwallImportFormatsLabel}{" "}
          videos work, and so do JPG, PNG and HEIC pictures. Give each one a
          name and a category, and it joins the rest of your Library.
        </p>
        <p>
          They stay on your Mac. Nothing is uploaded. Importing is included in
          the free trial and in Pro.
        </p>
      </>
    ),
  },
  {
    id: "community",
    label: "Community",
    headline: "Made by you. Seen by everyone.",
    body: "Submit a wallpaper with Pro. It carries your name.",
    art: <ManyMacs />,
    detailTitle: "Share your wallpaper with everyone.",
    detail: (
      <>
        <Capture
          file="family-community-uploads"
          width={900}
          height={1200}
          alt="The Public tab in MacWall: choose files, check the details, then submit for review"
          imgClassName="object-[50%_55%]"
        />
        <p>
          <Strong>Submit a wallpaper from the app.</Strong> MacWall suggests a
          title and a category, and you can change both. Once it’s approved, it
          appears in Explore for every MacWall user, with your name as its
          author.
        </p>
        <p>
          Follow it under Submissions, from pending to approved. Submitting to
          the community needs Pro.
        </p>
      </>
    ),
  },
  {
    id: "share",
    label: "Share Cards",
    headline: "Found a good one? Pass it on.",
    body: "Each wallpaper has a card, a link and a QR code.",
    art: <SharePanel />,
    detailTitle: "Send it the way you like.",
    detail: (
      <>
        <Capture
          file="family-share-card"
          width={1920}
          height={1200}
          alt="MacWall’s share window for “Mountain Lake Sunrise”, with the card, the link, a QR code and the apps to send it with"
        />
        <p>
          <Strong>Pick a style</Strong>: On a Mac, Poster or Minimal. Then send
          it with AirDrop, Messages, Mail, X, WhatsApp or Reddit, or save the
          picture.
        </p>
        <p>
          The link opens the wallpaper on macwall.app, and the QR code opens it
          on a phone.
        </p>
      </>
    ),
  },
  {
    id: "shortcuts",
    label: "Shortcuts",
    headline: "Stay in control from any app.",
    body: "Pause or mute without opening MacWall.",
    art: <ShortcutKeys />,
    detailTitle: "Two shortcuts that work everywhere.",
    detail: (
      <>
        <dl className="divide-y divide-line border-y border-line">
          {[
            { key: "P", does: "Play or pause the wallpaper" },
            { key: "M", does: "Turn its sound on or off" },
          ].map(({ key, does }) => (
            <div
              key={key}
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4"
            >
              <dt className="font-semibold text-ink-strong">{does}</dt>
              <dd className="flex gap-1.5">
                {[
                  ["⌃", "Control"],
                  ["⌥", "Option"],
                  ["⌘", "Command"],
                  [key, key],
                ].map(([symbol, name]) => (
                  <kbd
                    key={name}
                    aria-label={name}
                    className="flex size-9 items-center justify-center rounded-control bg-night-tile font-system text-[17px] leading-none text-night-ink"
                  >
                    {symbol}
                  </kbd>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        <p>
          <Strong>Prefer other keys?</Strong> Change them in MacWall’s
          Settings. MacWall also remembers the sound you chose for each
          wallpaper.
        </p>
      </>
    ),
  },
]

export function YoursCards() {
  return (
    <div>
      <Container width="wide">
        <SubTitle
          id="family-yours"
          title="Make it yours."
          muted="Your clips, your cards, your keys."
        />
      </Container>
      {/* The cards carry 8px above and below for the hover growth, so the
          row starts 8px sooner to keep the gap under the heading. */}
      <div className="mt-6 md:mt-8">
        <FamilyRow label="Make it yours">
          {CARDS.map((card, index) => (
            <div
              key={card.id}
              data-slide
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${CARDS.length}`}
              className="shrink-0 snap-start py-2"
            >
              <FeatureCard card={card} />
            </div>
          ))}
        </FamilyRow>
      </div>
    </div>
  )
}

function FeatureCard({ card }: { card: YoursCard }) {
  return (
    <div className="group relative isolate flex h-[414px] w-[260px] flex-col overflow-hidden rounded-tile-sm bg-paper font-system text-ink-strong transition-transform duration-300 ease-[cubic-bezier(0,0,0.5,1)] hover:scale-[1.016] motion-reduce:transform-none motion-reduce:transition-none min-[735px]:h-[453px] min-[735px]:w-[344px] min-[1069px]:h-[495px] min-[1069px]:w-[372px]">
      <div className="px-6 pt-6 min-[735px]:px-7 min-[735px]:pt-7 min-[1069px]:px-8 min-[1069px]:pt-8">
        <p className="text-[14px] leading-[18px] font-semibold tracking-[-0.016em] min-[735px]:text-[17px] min-[735px]:leading-[21px] min-[735px]:tracking-[-0.022em]">
          {card.label}
        </p>
        <h4 className="mt-2 text-[21px] leading-[25px] font-semibold tracking-[0.011em] text-balance min-[735px]:text-[24px] min-[735px]:leading-[28px] min-[735px]:tracking-[0.009em] min-[1069px]:text-[28px] min-[1069px]:leading-[32px] min-[1069px]:tracking-[0.007em]">
          {card.headline}
        </h4>
        <p className="mt-3 text-[14px] leading-[18px] tracking-[-0.016em] text-pretty min-[1069px]:text-[17px] min-[1069px]:leading-[21px] min-[1069px]:tracking-[-0.022em]">
          {card.body}
        </p>
      </div>
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 -z-10 h-[200px] min-[735px]:h-[260px] min-[1069px]:h-[284px]"
      >
        {card.art}
      </div>
      <div className="mt-auto flex justify-end p-5">
        <IncentiveDetails
          eyebrow={card.label}
          title={card.detailTitle}
          triggerLabel={`Learn more: ${card.label}`}
        >
          {card.detail}
        </IncentiveDetails>
      </div>
    </div>
  )
}

/** One picture from `public/media/home`, exported as AVIF at card size. */
function Art({
  file,
  width,
  height,
  className,
}: {
  file: string
  width: number
  height: number
  className?: string
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- already exported as AVIF at the size it is shown
    <img
      src={`/media/home/${file}.avif`}
      width={width}
      height={height}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
      className={className}
    />
  )
}

/** Two clips and a photo, fanned like prints; the fan opens on hover. */
function Prints() {
  const prints = [
    {
      file: "yours-clip-ocean",
      tag: "MOV",
      at: "top-[6%] left-[5%] -rotate-[8deg] group-hover:-translate-x-1.5 group-hover:-rotate-[11deg]",
    },
    {
      file: "yours-photo-hill",
      tag: "HEIC",
      at: "top-[9%] right-[5%] rotate-[7deg] group-hover:translate-x-1.5 group-hover:rotate-[10deg]",
    },
    {
      file: "yours-clip-snow",
      tag: "MP4",
      at: "top-[33%] left-[20%] -rotate-[1deg] group-hover:-translate-y-1",
    },
  ]
  return prints.map(({ file, tag, at }) => (
    <div
      key={file}
      className={cn(
        "absolute w-[56%] rounded-[16px] bg-paper p-1.5 shadow-[0_1px_2px_rgb(0_0_0_/_0.12),0_12px_28px_rgb(0_0_0_/_0.18)] transition-transform duration-500 ease-apple motion-reduce:transform-none motion-reduce:transition-none",
        at
      )}
    >
      <Art file={file} width={640} height={480} className="w-full rounded-[11px]" />
      <span className="absolute top-3 left-3 rounded-full bg-black/55 px-2 py-1 text-[11px] leading-none font-semibold text-white">
        {tag}
      </span>
    </div>
  ))
}

/** One community wallpaper, playing on three Macs. */
function ManyMacs() {
  const places = [
    "right-[4%] bottom-[37%] w-[60%]",
    "right-[15%] bottom-[24%] w-[64%]",
    "left-[5%] bottom-[11%] w-[69%]",
  ]
  return places.map((place) => (
    <div key={place} className={cn("absolute", place)}>
      <MacBookPro screen="wide">
        <HomePicture
          file="family-poster-fuji"
          width={1920}
          height={1080}
          alt=""
          sizes="260px"
        />
      </MacBookPro>
    </div>
  ))
}

/**
 * MacWall's own share window, cut out of a capture of the app. The whole window
 * floats inside the card; on phones it lines up with the words instead of
 * sitting in the middle, which keeps it clear of the "+". Its squircle corners
 * are cut into the picture, because browsers can't all draw that shape.
 */
function SharePanel() {
  return (
    <Art
      file="yours-share-panel"
      width={674}
      height={856}
      className="absolute bottom-6 left-6 h-[200px] w-auto min-[735px]:left-1/2 min-[735px]:h-[236px] min-[735px]:-translate-x-1/2 min-[1069px]:h-[260px]"
    />
  )
}

/** Control, Option, Command and P, rendered as real Mac keys. */
function ShortcutKeys() {
  return (
    <Art
      file="yours-shortcut-keys"
      width={1488}
      height={1136}
      className="absolute inset-0 size-full object-contain"
    />
  )
}
