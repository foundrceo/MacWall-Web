import Link from "next/link"
import type { ReactNode } from "react"

import { CommerceGlyph, type GlyphName } from "@/components/commerce/glyphs"
import { InlineText } from "@/components/commerce/inline-text"
import { CardGallery } from "@/components/product/card-gallery.client"
import { PlusIcon } from "@/components/product/icons"
import { Container, Section } from "@/components/product/layout"
import { MediaSlot } from "@/components/product/media-slot"
import { Prose } from "@/components/product/prose"
import { SectionTitle } from "@/components/product/section-title"
import type { ContentBlock } from "@/lib/content/types"
import { loneTile } from "@/lib/lone-tile"
import { cn } from "@/lib/utils"

/**
 * The /download page's body, rendered from the same content module the
 * legacy SEO landing page used (lib/seo/landing-pages: downloadPage), so the
 * words stay in one place. The blocks are grouped by their h2 and each group
 * gets the Apple layout that fits it; a group this file doesn't know falls
 * back to plain Prose, so new content never disappears.
 */

export type SectionGroup = { title: string | null; blocks: ContentBlock[] }

/** Leading blocks (before the first h2), then one group per h2. */
export function groupSections(sections: readonly ContentBlock[]): SectionGroup[] {
  const groups: SectionGroup[] = [{ title: null, blocks: [] }]
  for (const block of sections) {
    if (block.type === "h2") groups.push({ title: block.text, blocks: [] })
    else groups[groups.length - 1].blocks.push(block)
  }
  return groups.filter((group) => group.title !== null || group.blocks.length > 0)
}

function listItems(group: SectionGroup, type: "ul" | "ol"): string[] | null {
  const list = group.blocks.find((block) => block.type === type)
  return list && (list.type === "ul" || list.type === "ol") ? list.items : null
}

function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

/* ------------------------------------------------------------------ */

/** The paragraphs before the first heading: 21/29 muted, bold in ink. */
export function LeadParagraphs({ group }: { group: SectionGroup }) {
  return (
    <Section tone="light" space="none" aria-label="Before you download" className="pb-20 md:pb-28">
      <Container
        width="copy"
        className="space-y-5 font-system text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft md:text-[21px] md:leading-[1.381] md:tracking-[0.011em] [&_a]:text-link [&_a]:hover:underline [&_a]:focus-visible:rounded-sm [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-2 [&_a]:focus-visible:outline-action [&_strong]:font-semibold [&_strong]:text-ink-strong"
      >
        {group.blocks.map((block, index) =>
          block.type === "p" ? (
            <p key={index}>
              <InlineText text={block.text} />
            </p>
          ) : null
        )}
      </Container>
    </Section>
  )
}

/* ------------------------------------------------------------------ */

/** Pictures for the install steps, in order. Placeholders until shot. */
const STEP_MEDIA: readonly string[] = [
  "Safari's download list on a Mac, the MacWall disk image just finished downloading",
  "The opened MacWall disk image window: the MacWall icon on the left, an arrow, and the Applications folder shortcut on the right",
  "macOS's first-open confirmation for MacWall (“downloaded from the Internet. Are you sure you want to open it?”) with Open highlighted",
  "MacWall's last setup screen: the Try Free · 24h button and the field for a license key",
  "A wallpaper's page in MacWall, the Set Wallpaper button reading In Use, the desktop behind already playing the loop",
]

/**
 * Real captures for every step (2026-12-13, the same style as the home
 * page: the app's own windows over a live MacWall wallpaper). A step
 * without one falls back to its MediaSlot brief.
 */
const STEP_STILLS: Readonly<Record<number, { file: string; alt: string }>> = {
  0: {
    file: "install-step-1-download",
    alt: "The MacWall download page: the app icon, “Download MacWall for Mac” and the Download for Mac button",
  },
  2: {
    file: "install-step-3-first-open",
    alt: "MacWall’s first screen after opening it: the app icon, “Your Mac, Alive” and Get Started",
  },
  3: {
    file: "install-step-4-try-free",
    alt: "MacWall’s last setup screen: Try Free 24h and the license key button above MacWall Pro, “Pay Once. Yours Forever.”",
  },
  1: {
    file: "install-step-2-disk-image",
    alt: "The opened MacWall disk image: the MacWall icon, an arrow, and the Applications folder, with “Drag and drop MacWall into Applications to install”",
  },
  4: {
    file: "install-step-5-set-wallpaper",
    alt: "The Aerial Ocean Waves page in MacWall with its button reading In Use, the same wallpaper playing on the desktop behind",
  },
}

export function InstallSteps({ group }: { group: SectionGroup }) {
  const steps = listItems(group, "ol") ?? listItems(group, "ul") ?? []
  const id = `download-${slug(group.title ?? "install")}`
  return (
    <Section tone="alt" aria-labelledby={id} id="install">
      <SectionTitle id={id} title={group.title} />
      <div className="mt-10 md:mt-14">
        <CardGallery
          label="Install steps"
          slideLabels={steps.map((_, index) => `Step ${index + 1}`)}
        >
          {steps.map((step, index) => (
            <article
              key={step}
              className="flex h-full w-[min(78vw,340px)] flex-col overflow-hidden rounded-tile bg-paper font-system squircle lg:w-[372px]"
            >
              <div className="p-7 md:p-8">
                <p className="text-[14px] leading-[1.43] font-semibold tracking-[-0.016em] text-ink-soft">
                  Step {index + 1}
                </p>
                <p className="mt-2 text-[19px] leading-[1.32] font-semibold tracking-[0.012em] text-pretty md:text-[21px] md:leading-[1.29] [&_strong]:font-semibold">
                  <InlineText text={step} />
                </p>
              </div>
              {STEP_STILLS[index] ? (
                <picture className="mt-auto block aspect-[4/3]">
                  <source
                    type="image/avif"
                    srcSet={`/media/download/${STEP_STILLS[index].file}.avif`}
                  />
                  <img
                    src={`/media/download/${STEP_STILLS[index].file}.jpg`}
                    alt={STEP_STILLS[index].alt}
                    width={1600}
                    height={1200}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover"
                  />
                </picture>
              ) : (
                <MediaSlot
                  className="mt-auto"
                  shape="none"
                  tone="light"
                  ratio="4 / 3"
                  size="1200×900"
                  label={
                    STEP_MEDIA[index] ??
                    `Screenshot of install step ${index + 1} on a Mac`
                  }
                />
              )}
            </article>
          ))}
        </CardGallery>
      </div>
    </Section>
  )
}

/* ------------------------------------------------------------------ */

const LINK_ITEM = /^\[([^\]]+)\]\((\/[^)]+)\):?\s*(.*)$/

export function GuideTiles({ group }: { group: SectionGroup }) {
  const items = listItems(group, "ul") ?? []
  const id = `download-${slug(group.title ?? "guides")}`
  return (
    <Section tone="light" aria-labelledby={id}>
      <SectionTitle
        id={id}
        title={group.title}
        link={
          <Link
            href="/docs"
            prefetch={false}
            className="font-system text-[17px] tracking-[-0.022em] text-link hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
          >
            Visit the help center<span aria-hidden> ›</span>
          </Link>
        }
      />
      <Container width="wide" className="mt-10 md:mt-14">
        <ul className="grid grid-cols-1 gap-4 font-system sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {items.map((item) => {
            const match = item.match(LINK_ITEM)
            if (!match) {
              return (
                <li
                  key={item}
                  className="rounded-tile bg-paper-alt p-7 text-[17px] leading-[1.47] squircle [&_a]:text-link"
                >
                  <InlineText text={item} />
                </li>
              )
            }
            const [, label, href, rest] = match
            return (
              <li key={item} className="flex">
                <Link
                  href={href}
                  prefetch={false}
                  className="group relative flex w-full flex-col rounded-tile bg-paper-alt p-7 pb-20 squircle transition-[box-shadow,translate] duration-300 ease-apple hover:shadow-[0_12px_36px_-12px_rgb(0_0_0/0.22)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-action motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none md:p-8 md:pb-[5.5rem]"
                >
                  <span className="text-[21px] leading-[1.19] font-semibold tracking-[0.011em] text-balance md:text-[24px] md:leading-[1.167] md:tracking-[0.009em]">
                    {label}
                  </span>
                  {rest ? (
                    <span className="mt-2 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft">
                      {rest.charAt(0).toUpperCase() + rest.slice(1)}
                    </span>
                  ) : null}
                  <span
                    aria-hidden
                    className="absolute right-6 bottom-6 flex size-9 items-center justify-center rounded-full bg-ink-strong/90 text-white transition-colors duration-200 ease-apple group-hover:bg-black motion-reduce:transition-none"
                  >
                    <PlusIcon className="size-4" />
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </Container>
    </Section>
  )
}

/* ------------------------------------------------------------------ */

function glyphFor(text: string): GlyphName {
  const line = text.toLowerCase()
  if (line.includes("lock screen")) return "lock"
  if (line.includes("display")) return "macs"
  if (line.includes("import") || line.includes("your own")) return "import"
  if (line.includes("music") || line.includes("bend")) return "music"
  if (line.includes("menu bar")) return "apps"
  if (line.includes("hardware") || line.includes("full-screen")) return "battery"
  if (line.includes("catalog")) return "catalog"
  return "wand"
}

export function FeatureGrid({ group }: { group: SectionGroup }) {
  const items = listItems(group, "ul") ?? []
  const id = `download-${slug(group.title ?? "features")}`
  return (
    <Section tone="light" aria-labelledby={id}>
      <SectionTitle id={id} title={group.title} />
      <Container width="wide" className="mt-10 md:mt-14">
        <ul className="grid grid-cols-1 gap-4 font-system sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {items.map((item) => (
            <li
              key={item}
              className={cn(
                "flex flex-col rounded-tile bg-paper-alt p-7 squircle md:p-10",
                loneTile(items.length, "sm:2", "lg:3")
              )}
            >
              <CommerceGlyph name={glyphFor(item)} />
              <p className="mt-10 text-[19px] leading-[1.32] font-semibold tracking-[0.012em] text-pretty md:text-[21px] md:leading-[1.29] [&_a]:text-link">
                <InlineText text={item} />
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  )
}

/* ------------------------------------------------------------------ */

const SPEC_GLYPHS: readonly GlyphName[] = [
  "apps",
  "lock",
  "chip",
  "wifi",
  "download",
]

/** Tech-specs style: the heading on the left, one row per requirement. */
export function Requirements({ group }: { group: SectionGroup }) {
  const items = listItems(group, "ul") ?? []
  const id = `download-${slug(group.title ?? "requirements")}`
  return (
    <Section tone="alt" aria-labelledby={id} id="requirements">
      <Container
        width="wide"
        className="grid gap-8 font-system md:gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14"
      >
        <h2
          id={id}
          className="text-[32px] leading-[1.125] font-semibold tracking-[0.004em] text-balance md:text-[48px] md:leading-[1.08] md:tracking-[-0.003em] lg:text-headline"
        >
          {group.title}
        </h2>
        <ul className="border-t border-line">
          {items.map((item, index) => (
            <li
              key={item}
              className="flex items-center gap-5 border-b border-line py-5 text-[17px] leading-[1.47] tracking-[-0.022em] md:text-[21px] md:leading-[1.381] md:tracking-[0.011em]"
            >
              <CommerceGlyph
                name={SPEC_GLYPHS[index] ?? "wand"}
                className="size-8 shrink-0 md:size-9"
              />
              <span>
                <InlineText text={item} />
              </span>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  )
}

/* ------------------------------------------------------------------ */

/** Any group this file has no special layout for. */
export function GenericGroup({ group }: { group: SectionGroup }): ReactNode {
  const id = `download-${slug(group.title ?? "more")}`
  return (
    <Section tone="light" aria-labelledby={group.title ? id : undefined}>
      <Prose>
        {group.title ? <h2 id={id}>{group.title}</h2> : null}
        {group.blocks.map((block, index) => {
          switch (block.type) {
            case "p":
              return (
                <p key={index}>
                  <InlineText text={block.text} />
                </p>
              )
            case "h3":
              return <h3 key={index}>{block.text}</h3>
            case "ul":
            case "ol": {
              const List = block.type
              return (
                <List key={index}>
                  {block.items.map((item) => (
                    <li key={item}>
                      <InlineText text={item} />
                    </li>
                  ))}
                </List>
              )
            }
            default:
              return null
          }
        })}
      </Prose>
    </Section>
  )
}
