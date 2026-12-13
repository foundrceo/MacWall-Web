"use client"

import {
  useId,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react"

import { PlusIcon } from "@/components/product/icons"
import { Container, Section } from "@/components/product/layout"
import { MediaSlot } from "@/components/product/media-slot"
import { Em, StoryHeader } from "@/components/product/story-header"
import { cn } from "@/lib/utils"

import {
  CLOSER_LOOK_ITEMS,
  CLOSER_LOOK_MEDIA_SIZE,
  CLOSER_LOOK_OVERVIEW,
  type CloserLookMedia,
} from "./closer-look-data"

/**
 * "Take a closer look.": Apple's product viewer. Wide screens: a column of
 * pills on the left, top-aligned with a 4:3 viewer (the shots' own shape,
 * so nothing is cropped); opening a pill expands it into a card with a
 * short paragraph and crossfades the viewer to its shot. Phones and
 * tablets: the pills become a scrolling row above the shot, and the open
 * pill's paragraph sits under it. Phones get a 4:5 viewer and each shot's
 * `phoneFocus` close-up, so the control the caption names can be read.
 * One pill open at a time; opening the open one again (or Escape) closes it
 * and returns to the overview shot.
 */
export function CloserLook() {
  const [openId, setOpenId] = useState<string | null>(null)
  const baseId = useId()
  const stageId = `${baseId}-stage`
  const captionId = `${baseId}-caption`
  const detailId = (id: string) => `${baseId}-${id}-detail`

  const active = CLOSER_LOOK_ITEMS.find((item) => item.id === openId) ?? null
  const slides = [
    { id: null, media: CLOSER_LOOK_OVERVIEW.media },
    ...CLOSER_LOOK_ITEMS.map((item) => ({ id: item.id, media: item.media })),
  ]

  function onKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    if (event.key === "Escape" && openId) {
      event.preventDefault()
      setOpenId(null)
    }
  }

  return (
    <Section tone="alt" aria-labelledby="closer-look-title">
      <Container width="wide">
        <StoryHeader
          title={<span id="closer-look-title">Take a closer look.</span>}
          align="start"
          size="section"
        />

        <div className="mt-8 md:mt-12 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start lg:gap-10 xl:grid-cols-[20rem_minmax(0,1fr)]">
          <ul
            aria-label="MacWall features"
            onKeyDown={onKeyDown}
            className="-mx-6 flex snap-x scroll-px-6 gap-2 overflow-x-auto scrollbar-none px-6 py-1 [interpolate-size:allow-keywords] md:-mx-10 md:scroll-px-10 md:px-10 lg:mx-0 lg:snap-none lg:flex-col lg:items-start lg:gap-3 lg:overflow-visible lg:px-0 lg:py-0"
          >
            {CLOSER_LOOK_ITEMS.map((item) => {
              const open = item.id === openId
              return (
                <li
                  key={item.id}
                  className={cn(
                    "shrink-0 snap-start rounded-tile font-system backdrop-blur-xl backdrop-saturate-150 transition-[width,background-color,color] duration-500 ease-apple motion-reduce:transition-none squircle",
                    open
                      ? "bg-ink-strong text-white lg:w-full lg:bg-paper-sunk lg:text-ink-strong"
                      : "bg-paper-sunk/80 text-ink-strong hover:bg-paper-sunk lg:w-fit"
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`${detailId(item.id)} ${stageId} ${captionId}`}
                    onClick={() => setOpenId(open ? null : item.id)}
                    className="flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-tile pr-4 pl-2 text-left text-[14px] leading-none font-semibold tracking-[-0.016em] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action lg:h-14 lg:gap-3 lg:pr-6 lg:pl-3 lg:text-[17px] lg:tracking-[-0.022em] squircle"
                  >
                    <span
                      className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-full",
                        open
                          ? "bg-white text-ink-strong lg:bg-ink-strong lg:text-white"
                          : "bg-ink-strong text-white"
                      )}
                    >
                      <PlusIcon
                        className={cn(
                          "size-4 transition-transform duration-300 ease-apple motion-reduce:transition-none",
                          open && "rotate-45"
                        )}
                      />
                    </span>
                    {item.label}
                  </button>

                  <div
                    id={detailId(item.id)}
                    aria-hidden={!open}
                    className={cn(
                      "hidden transition-[grid-template-rows,opacity] duration-500 ease-apple motion-reduce:transition-none lg:grid",
                      open
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    )}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <p className="w-0 min-w-full px-6 pt-0.5 pb-6 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft">
                        {item.body}
                      </p>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>

          <div
            id={stageId}
            className="relative isolate mt-5 aspect-4/5 overflow-hidden squircle rounded-media bg-night-tile md:mt-6 md:aspect-4/3 lg:mt-0 lg:rounded-tile"
          >
            {slides.map((slide) => {
              const shown = slide.id === openId
              return (
                <div
                  key={slide.id ?? "overview"}
                  aria-hidden={!shown}
                  className={cn(
                    "absolute inset-0 transition-opacity duration-700 ease-apple motion-reduce:transition-none",
                    shown ? "opacity-100" : "opacity-0"
                  )}
                >
                  <FocusedShot media={slide.media} shown={shown} />
                </div>
              )
            })}
          </div>

          <p
            id={captionId}
            aria-live="polite"
            className={cn(
              "mt-5 font-system text-[17px] leading-[1.47] font-semibold tracking-[-0.022em] text-pretty text-ink-faint md:mt-6 md:max-w-copy lg:hidden",
              active && "min-h-[4lh]"
            )}
          >
            {active ? (
              <>
                <Em>{active.label}.</Em> {active.body}
              </>
            ) : (
              CLOSER_LOOK_OVERVIEW.hint
            )}
          </p>
        </div>
      </Container>
    </Section>
  )
}

/**
 * One viewer shot, with its close-ups: `focus` from 768px up and
 * `phoneFocus` on phones (where the 4:5 box also shows the part of the shot
 * at `at`). The zoom is a transform on the picture itself (inside the
 * slot's clipped box), so a film's play/pause button stays in place and
 * the swap between shots stays a crossfade.
 */
function FocusedShot({
  media,
  shown,
}: {
  media: CloserLookMedia
  shown: boolean
}) {
  const vars = {
    "--shot-at": media.focus?.at ?? "50% 50%",
    "--shot-zoom": media.focus?.zoom ?? 1,
    "--shot-at-phone": media.phoneFocus?.at ?? "50% 50%",
    "--shot-zoom-phone": media.phoneFocus?.zoom ?? 1,
  } as CSSProperties

  return (
    <div className="absolute inset-0" style={vars}>
      {/* A film plays only while its pill is open (it starts from the top
          each time); a closed one rests on its first frame. */}
      <MediaSlot
        label={media.brief}
        alt={media.alt}
        ratio="4 / 3"
        size={CLOSER_LOOK_MEDIA_SIZE}
        tone="dark"
        shape="none"
        className="absolute inset-0 h-full w-full"
        mediaClassName="max-md:origin-(--shot-at-phone) max-md:scale-(--shot-zoom-phone) max-md:object-(--shot-at-phone) md:origin-(--shot-at) md:scale-(--shot-zoom)"
        src={media.src ?? (shown ? undefined : media.poster)}
        video={shown ? media.video : undefined}
        poster={media.poster}
        endFrame={media.endFrame}
        loop={false}
      />
      {media.menuBarIconAt !== undefined ? (
        <MenuBarStrip iconAt={media.menuBarIconAt} />
      ) : null}
    </div>
  )
}

/**
 * The strip of menu bar the popover hangs from, drawn over the shot (the
 * popover itself is the app's own render, captured without a menu bar).
 * Sized in the shot's units (cqw), so it scales with the viewer: 24pt of a
 * 700pt-wide desktop, MacWall's own menu bar mark (the two peaks of the
 * app's MountainIcon asset) selected, and the clock.
 */
function MenuBarStrip({ iconAt }: { iconAt: number }) {
  return (
    <div aria-hidden className="absolute inset-0 @container">
      <div
        className="absolute inset-x-0 top-0 flex items-center justify-end bg-night/25 font-system font-medium text-night-ink backdrop-blur-md"
        style={{ height: "3.43cqw", paddingInline: "1.6cqw", fontSize: "1.85cqw" }}
      >
        <span
          className="absolute top-1/2 grid -translate-1/2 place-items-center rounded-full bg-night-ink/25"
          style={{ left: `${iconAt * 100}%`, width: "4.4cqw", height: "2.6cqw" }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            focusable={false}
            style={{ width: "2.1cqw", height: "2.1cqw" }}
          >
            <path d="M16 20H2L5.22457 10.7557C6.79555 6.25189 7.58104 4 9 4C10.3373 4 11.1119 6 12.5116 10L16 20Z" />
            <path d="M6 20H22L17.4066 12.6585C15.8806 10.2195 15.1176 9 14 9C12.8824 9 12.1194 10.2195 10.5934 12.6585L9.12837 15L6 20Z" />
          </svg>
        </span>
        <span className="tabular-nums">Tue 8 Dec&nbsp;&nbsp;9:41</span>
      </div>
    </div>
  )
}
