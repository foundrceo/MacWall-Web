import type { CSSProperties, ReactNode } from "react"

import { CardGallery } from "@/components/product/card-gallery.client"
import { Container, Section } from "@/components/product/layout"
import { MacFrame } from "@/components/product/mac-frame"
import { ScrollStage } from "@/components/product/scroll-stage.client"
import { SubTitle } from "@/components/product/section-title"
import { Em, StoryHeader } from "@/components/product/story-header"

/**
 * Bend story (Apple's "Whatever shape your day takes" pattern): the lid
 * closing on scroll, then a gallery of Bend's beats, frame by frame. Bend
 * only: the displays story lives in the highlights.
 * Bend only frosts and dims the screen from the top (BendOverlay); nothing
 * folds, so the copy never says it does.
 *
 * Bend can't be screen-recorded (its window is hidden from capture), so it
 * is drawn, and the caption under the stage says so: our own MacFrame lid
 * closes as the block scrolls through the window, and `BendVeil` draws what
 * BendOverlay.apply draws, with its numbers, over a real MacWall wallpaper.
 * Reduced motion rests on the stage's finished frame: the lid part closed,
 * the top frosted and shaded, the bottom third still sharp.
 */

/** How far the stage lid folds (MacFrame `lid`, 1 = about 80°). */
const LID_FOLD = 0.6
/** How far into Bend's own 0…1 curve the veil goes at that fold: the
 *  frost then reaches 65% of the way down, so the bottom stays sharp and
 *  the veil reads as an effect, not a blurry picture. */
const VEIL_REACH = 0.56
/**
 * The scroll window (the stage's unpinned 0…1 progress) over which the lid
 * closes, as `stageRange` would build it but with the bounds in CSS
 * variables, so phones can start later: there the Mac is first seen whole
 * near 0.25 and the lid stays open until it has been seen clear. On wide
 * screens it is about two thirds closed when the Mac sits mid-window.
 */
const CLOSING =
  "clamp(0, calc((var(--stage-progress, 0) - var(--bend-from)) / var(--bend-span)), 1)"
const CLOSE_RANGE =
  "[--bend-from:0.32] [--bend-span:0.28] max-md:[--bend-from:0.4] max-md:[--bend-span:0.3]"

const STAGE_WALLPAPER = "/media/home/screen-island-cottage.avif"
const CARD_WALLPAPER = "/media/home/screen-forest-meadow.avif"

export function StoryBend() {
  return (
    <Section tone="light" aria-labelledby="bend-title">
      <Container width="page">
        <StoryHeader
          eyebrow="Bend"
          title={
            <span id="bend-title">
              <span className="block">Close the lid.</span>
              <span className="block">Watch it frost.</span>
            </span>
          }
        />
      </Container>

      <Container width="page" className="mt-12 md:mt-16">
        <BendStage />
      </Container>

      <Container width="copy" className="mt-12 md:mt-16">
        <p className="font-system text-[17px] leading-[1.47] font-semibold tracking-[-0.022em] text-pretty text-ink-faint md:text-center md:text-intro">
          <Em>As you close the lid, the top of the screen frosts and dims,</Em>{" "}
          and it clears again as you lift it. Everything underneath keeps
          working, and clicks go straight through. Bend works on{" "}
          <Em>Apple silicon MacBooks with a lid sensor.</Em>
        </p>
      </Container>

      <Container width="wide" className="mt-20 md:mt-28">
        <SubTitle title="Frost that follows the lid." />
      </Container>

      <div className="mt-8 md:mt-10">
        <CardGallery label="Bend, frame by frame">
          <Card
            title="Lid open."
            body="The wallpaper plays clear, edge to edge, as always."
          >
            <Laptop
              src={CARD_WALLPAPER}
              lid={0}
              veil={0}
              alt="A Mac laptop open, its screen a clear, sunlit forest meadow"
            />
          </Card>

          <Card
            title="Starting to close."
            body="Frost creeps down from the top edge, the part of the screen tipping away from you."
          >
            <Laptop
              src={CARD_WALLPAPER}
              lid={0.3}
              veil={0.45}
              alt="The lid tipped a little: frost and shade over the top of the meadow, the bottom still sharp"
            />
          </Card>

          <Card
            title="Nearly shut."
            body="The frost reaches down the screen, the shade deepens and the whole screen dims."
          >
            <Laptop
              src={CARD_WALLPAPER}
              lid={0.55}
              veil={0.86}
              alt="The lid nearly closed: frost over most of the meadow and the whole screen dimmed"
            />
          </Card>

          <Card
            title="Make Bend yours."
            body="Set how strong, blurred and dark it gets, and preview it without touching the lid."
          >
            <Laptop
              src={STAGE_WALLPAPER}
              lid={0}
              veil={0.5}
              alt="An open laptop previewing Bend over a cottage on a lake: frost and shade along the top half"
            />
          </Card>
        </CardGallery>
      </div>
    </Section>
  )
}

/**
 * The drawn Mac whose lid closes as it scrolls through the window, frost and
 * shade creeping down its screen, with the caption that says it is drawn.
 * Shared with /bend, which shows it on its dark opening.
 */
export function BendStage({ tone = "light" }: { tone?: "light" | "dark" }) {
  return (
    <figure className="mx-auto max-w-[50rem]">
      <ScrollStage pin={false} className={CLOSE_RANGE}>
        <MacFrame
          finish={tone}
          lid={`calc(${LID_FOLD} * ${CLOSING})`}
          src={STAGE_WALLPAPER}
          alt="Bend, illustrated: a Mac laptop’s lid tips towards closed and frost and shade creep down from the top of the live wallpaper “Island Cottage At Dawn”, a white cottage on a still lake under towering clouds, while the bottom stays sharp"
        >
          <BendVeil
            src={STAGE_WALLPAPER}
            progress={`calc(${VEIL_REACH} * ${CLOSING})`}
          />
        </MacFrame>
      </ScrollStage>
      <figcaption className="mt-5 text-center font-system text-fine text-pretty text-ink-soft on-dark:text-night-faint">
        Illustration: Bend drawn with MacWall’s own frost and shade, over the
        live wallpaper “Island Cottage At Dawn”.
      </figcaption>
    </figure>
  )
}

/** One gallery card: its picture, then a bold lead and a grey rest. */
function Card({
  title,
  body,
  children,
}: {
  title: string
  body: string
  children: ReactNode
}) {
  return (
    <figure className="w-[min(78vw,340px)] lg:w-[372px]">
      <div
        className="squircle relative isolate overflow-hidden rounded-tile bg-paper-sunk"
        style={{ aspectRatio: "372 / 290" }}
      >
        {children}
      </div>
      <figcaption className="mt-5 pr-4 font-system">
        <p className="text-lede font-semibold text-pretty text-ink-faint">
          <span className="text-ink-strong">{title}</span>{" "}
          {body}
        </p>
      </figcaption>
    </figure>
  )
}

/**
 * One drawn lid per card, large, its hinge on the card's bottom edge (the
 * base is off the card), so every card shares one composition and only the
 * lid's angle and the veil change. A lid tipped towards you is drawn
 * narrower, so its near (top) edge, which the fold widens, stays inside
 * the card.
 */
function Laptop({
  src,
  lid,
  veil,
  alt,
}: {
  src: string
  lid: number
  veil: number
  alt: string
}) {
  return (
    <div
      className="absolute bottom-0 left-1/2 -translate-x-1/2"
      style={{ width: `${88 - 30 * lid}%` }}
    >
      <MacFrame kind="lid" lid={lid} src={src} alt={alt}>
        {veil > 0 ? <BendVeil src={src} progress={String(veil)} /> : null}
      </MacFrame>
    </div>
  )
}

/**
 * Bend's veil over a screen, as MacWall draws it (BendOverlay.apply), with
 * its numbers. `progress` is 0 (open) → 1 (closed): a number or a CSS
 * expression such as one built from `stageRange`.
 *
 * - Reach: the frost and the shade reach `0.16 + 0.84 × smooth(progress)`
 *   of the way down from the top edge.
 * - Frost: a dark full-screen blur, faded by the app's own mask (opaque at
 *   the top, 0.85 at 45% of its reach, clear at its end), at an opacity of
 *   `smooth(progress / 0.55)`. macOS blurs what is behind its window; here
 *   it is a blurred copy of the same wallpaper (`src`), so the edge
 *   feathers the same way on every browser.
 * - Shade: a black gradient from `0.72 × smooth(progress)` at the top
 *   edge, through 45% of that at half the reach, to clear at the reach; and
 *   near closed (past 0.72) a dim over the whole screen up to 0.65.
 */
function BendVeil({ src, progress }: { src: string; progress: string }) {
  const vars = {
    "--bend-e": progress,
    "--bend-s": "calc(var(--bend-e) * var(--bend-e) * (3 - 2 * var(--bend-e)))",
    "--bend-f": "min(1, calc(var(--bend-e) / 0.55))",
    "--bend-c": "clamp(0, calc((var(--bend-e) - 0.72) / 0.28), 1)",
    "--bend-reach": "calc(0.16 + 0.84 * var(--bend-s))",
    "--bend-top": "calc(0.72 * var(--bend-s))",
    "--bend-close":
      "calc(0.65 * var(--bend-c) * var(--bend-c) * (3 - 2 * var(--bend-c)))",
  } as CSSProperties

  const frostMask =
    "linear-gradient(to bottom, black 0%, rgb(0 0 0 / 0.85) calc(var(--bend-reach) * 45%), transparent calc(var(--bend-reach) * 100%))"
  const shade = (alpha: string) =>
    `color-mix(in srgb, var(--color-night) calc(${alpha} * 100%), transparent)`

  return (
    <div aria-hidden className="pointer-events-none" style={vars}>
      <div
        className="absolute inset-0 overflow-hidden"
        style={{
          opacity:
            "calc(var(--bend-f) * var(--bend-f) * (3 - 2 * var(--bend-f)))",
          maskImage: frostMask,
          WebkitMaskImage: frostMask,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- the frost is the screen's own wallpaper, blurred */}
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full scale-110 object-cover"
          style={{ filter: "blur(2.2cqw) saturate(1.15)" }}
        />
        <div className="absolute inset-0 bg-night/25" />
      </div>
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `linear-gradient(to bottom, ${shade(
            "min(1, calc(var(--bend-top) + var(--bend-close)))"
          )} 0%, ${shade(
            "min(1, calc(var(--bend-top) * 0.45 + var(--bend-close)))"
          )} calc(var(--bend-reach) * 50%), ${shade(
            "var(--bend-close)"
          )} calc(var(--bend-reach) * 100%), ${shade("var(--bend-close)")} 100%)`,
        }}
      />
    </div>
  )
}
