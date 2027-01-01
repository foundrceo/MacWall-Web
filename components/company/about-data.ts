import { splitChapters } from "@/components/company/content-blocks"
import type {
  ContentBlock,
  ContentTableBlock,
  SeoContentPage,
} from "@/lib/content/types"
import {
  ICON_COLORS,
  ICON_COLORS_NOTE,
  ICON_RULES,
  PRESS_ASSETS,
  SITE_COLORS,
  SITE_TYPE,
  getAboutPage,
  macwallBoilerplate,
  type PressAsset,
} from "@/lib/company/about-press"
import {
  macwall,
  macwallCatalog,
  macwallSocialProof,
  macwallTrial,
} from "@/lib/macwall-site"

/**
 * Everything the /about bento shows, read from the page data
 * (lib/company/about-press) that also builds the Markdown twin, so the two
 * never drift.
 */

function chapterBlocks(page: SeoContentPage, title: string): ContentBlock[] {
  const found = splitChapters(page.sections).chapters.find(
    (chapter) => chapter.title === title
  )
  if (!found) throw new Error(`Missing chapter "${title}" on ${page.pathname}`)
  return [...found.blocks]
}

function paragraphs(blocks: readonly ContentBlock[]): string[] {
  return blocks.flatMap((block) => (block.type === "p" ? [block.text] : []))
}

function listItems(blocks: readonly ContentBlock[]): string[] {
  return blocks.flatMap((block) =>
    block.type === "ul" ? [...block.items] : []
  )
}

function table(blocks: readonly ContentBlock[]): ContentTableBlock {
  const found = blocks.find(
    (block): block is ContentTableBlock => block.type === "table"
  )
  if (!found) throw new Error("Missing fact sheet table")
  return found
}

/** The page data writes these after a colon; on their own tile they open a line. */
function sentenceCase(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export type AboutData = ReturnType<typeof getAboutData>

export function getAboutData(now: number = Date.now()) {
  const about = getAboutPage(now)

  const whatParas = paragraphs(chapterBlocks(about, `What ${macwall.name} is`))
  const whoParas = paragraphs(chapterBlocks(about, `Who makes ${macwall.name}`))
  const checks = listItems(
    chapterBlocks(about, "How we check what this site says")
  )
  const contactItems = listItems(chapterBlocks(about, "Contact"))
  const moreLinks = listItems(
    chapterBlocks(about, `More about ${macwall.name}`)
  )
    .map((item) => item.match(/^\[([^\]]+)\]\(([^)]+)\):\s+(.+)$/))
    .flatMap((m) => (m ? [{ label: m[1], href: m[2], detail: sentenceCase(m[3]) }] : []))

  const factSheet = table(chapterBlocks(about, "Fact sheet"))
  const assetNote = paragraphs(chapterBlocks(about, "Logo and images"))[0] ?? ""
  const writingAbout = listItems(
    chapterBlocks(about, `Writing about ${macwall.name}`)
  )

  return {
    h1: about.headline,
    description: about.description,
    stats: [
      {
        value: macwallCatalog.liveCountLabel,
        caption: "catalog entries, most labeled 4K",
      },
      {
        value: String(macwall.categories.length),
        caption: "categories, from Anime to Space",
      },
      {
        value: macwallSocialProof.downloadsLabel,
        caption: `installer downloads from macwall.app, as of ${macwallSocialProof.verifiedOnIso}. Not users.`,
      },
      {
        value: `${macwallTrial.days} days`,
        caption: "free trial on every Mac, then a one-time Pro license",
      },
    ],
    whatParas,
    whoParas,
    checks,
    contactItems,
    moreLinks,
    boilerplate: macwallBoilerplate(now),
    factSheet,
    assets: PRESS_ASSETS as readonly PressAsset[],
    assetNote,
    iconColors: ICON_COLORS,
    iconColorsNote: ICON_COLORS_NOTE,
    siteColors: SITE_COLORS,
    siteType: SITE_TYPE,
    iconRules: ICON_RULES,
    writingAbout,
    pressMailto: `mailto:${macwall.supportEmail}?subject=Press`,
    supportEmail: macwall.supportEmail,
    version: macwall.currentVersion,
    versionReleased: macwall.currentVersionReleasedLabel,
    social: [
      { label: "Discord", href: macwall.discordInvite, handle: "Community" },
      {
        label: "Instagram",
        href: macwall.instagramURL,
        handle: macwall.instagramHandle,
      },
      {
        label: "TikTok",
        href: macwall.tiktokURL,
        handle: macwall.tiktokHandle,
      },
      { label: "YouTube", href: macwall.youtubeChannelURL, handle: "MacWall" },
    ],
  }
}

/** "PNG", "JPEG", "MP4" from a file path. */
export function fileKind(href: string): string {
  const ext = href.split("?")[0].split(".").pop()?.toUpperCase() ?? ""
  return ext === "JPG" ? "JPEG" : ext
}
