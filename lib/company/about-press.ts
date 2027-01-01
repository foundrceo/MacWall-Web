import type { SeoContentPage } from "@/lib/content/types"
import {
  AFFONSO_COOKIE_DURATION_DAYS,
  macwallAffiliatePortalURL,
} from "@/lib/macwall-affiliate"
import { AFFILIATE_COMMISSION_PERCENT } from "@/lib/macwall-affiliate-copy"
import {
  macwall,
  macwallAppIconPath,
  macwallBatteryPolicy,
  macwallCatalog,
  macwallImportFormatsLabel,
  macwallLockScreenMacOSVersion,
  macwallPermissions,
  macwallPlaybackModes,
  macwallSocialProof,
  macwallSupportedMacOS,
  macwallTrial,
} from "@/lib/macwall-site"
import {
  COMPARISONS_CHECKED_ISO,
  COMPARISONS_RECHECKED_ISO,
  accessedLabel,
} from "@/lib/seo/comparison-facts"
import { CURRENCY_NOTE, proPriceText } from "@/lib/ai/price-facts"
import { MACS_PER_KEY, maxExtraSeats } from "@/lib/pricing/mac-seats"

/** Most Macs one license is sold with (3 + 96 extra). */
const MAX_LICENSE_MACS = MACS_PER_KEY + maxExtraSeats(1)

/**
 * /about: the organization page, with the press kit (fact sheet, boilerplate,
 * brand assets) merged in. Shared by the HTML page and its Markdown twin. Facts come from lib/macwall-site.ts; prices from the
 * sale-aware helper at render time. No people, photos or figures that the
 * rest of the site doesn't already state: the company is named as plain text
 * only (no address, agent, file number or formation date).
 */

export const ABOUT_PATH = "/about" as const

/** The day the text of the About page last changed. */
export const COMPANY_PAGES_UPDATED_ISO = "2026-12-20"

const systemPlayback = macwallPlaybackModes.systemWallpaper
const appPlayback = macwallPlaybackModes.app

/** One-paragraph description for articles, listings and directories. */
export function macwallBoilerplate(now: number = Date.now()): string {
  return `${macwall.name} is a native macOS app that plays live video wallpapers on the desktop, and on the Lock Screen and screen saver on ${macwallLockScreenMacOSVersion} or later. It has a curated catalog of ${macwallCatalog.liveCountLabel} live wallpaper entries, most labeled 4K, plays your own videos, and decodes video in hardware. It also includes synced lyrics for the music you play and the Notch Hub. ${macwall.name} runs on ${macwallSupportedMacOS.label}. Every Mac gets a free 3-day trial; Pro is a one-time ${proPriceText("default", now)} for ${MACS_PER_KEY} Macs, and one license can cover up to ${MAX_LICENSE_MACS} Macs, with no subscription. ${macwall.name} is made by ${macwall.legalCompanyName} and available at macwall.app.`
}

export const ABOUT_TITLE = "About MacWall: Who Makes the Live Wallpaper App"
export const ABOUT_DESCRIPTION = `What ${macwall.name} is, who makes it, how to reach the team, and how the product and comparison facts on macwall.app are checked and corrected.`

export function getAboutPage(now: number = Date.now()): SeoContentPage {
  return {
    slug: "about",
    pathname: ABOUT_PATH,
    title: ABOUT_TITLE,
    headline: `About ${macwall.name}`,
    description: ABOUT_DESCRIPTION,
    keywords: [
      "about macwall",
      "who makes macwall",
      "macwall company",
      "macwall developer",
    ],
    publishedAt: COMPANY_PAGES_UPDATED_ISO,
    updatedAt: COMPANY_PAGES_UPDATED_ISO,
    sections: [
      { type: "h2", text: `What ${macwall.name} is` },
      {
        type: "p",
        text: `${macwall.name} is a native Mac app for live video wallpapers: looping video behind your windows, on the Lock Screen and as the screen saver. It is written for macOS, decodes video in hardware, and lives in the menu bar. In ${systemPlayback.setting} mode, macOS keeps the wallpaper playing even after you quit the app. ${macwall.name} is made only for the Mac; there is no Windows, iPhone or iPad version.`,
      },
      {
        type: "p",
        text: `It has a catalog of ${macwallCatalog.liveCountLabel} live wallpaper entries in ${macwall.categories.length} categories, browsable in the app and in the [gallery](/wallpapers), and your own ${macwallImportFormatsLabel} files, which stay on your Mac. ${macwallTrial.imports} Pro users can also [upload a wallpaper](/upload) to the community catalog with a rights declaration; a person on the team reviews each one before it appears in Explore. Around the loop: one wallpaper on every display or a different one per display, Shuffle and Playlists, music scenes and synced lyrics for Apple Music and Spotify, the Notch Hub, Bend on Apple silicon MacBooks, and menu bar controls with shortcuts that work in every app. It plays video loops only, not interactive scenes or web pages.`,
      },
      {
        type: "p",
        text: `There are two ways to play, set in **${macwallPlaybackModes.settingsPath}**: **${systemPlayback.setting}** (${systemPlayback.minimumMacOS} and later, the default there) and **${appPlayback.setting}** (every supported version, and the only mode on macOS 15). H.264 and HEVC video is decoded in hardware. ${macwallBatteryPolicy.summary} No measured battery test has been published, so the site quotes no battery figure; [live wallpaper CPU and battery use](/blog/live-wallpaper-cpu-usage-mac) shows how to measure it on your Mac. ${macwallPermissions.summary}`,
      },
      {
        type: "p",
        text: `Every Mac gets one ${macwallTrial.name}. Pro is one license, paid once: ${proPriceText("default", now)} for ${MACS_PER_KEY} Macs, or any number of Macs up to ${MAX_LICENSE_MACS} on the same license, each extra Mac costing less. Pro unlocks the whole app: the full catalog, the Live Lock Screen, your own videos and uploads, synced lyrics and the Notch Hub. There is no subscription and there are no ads, every license has a ${macwall.refundWindowDays}-day money-back guarantee, and the license key activates in the app. ${CURRENCY_NOTE} Full details are on [pricing](/pricing).`,
      },
      { type: "h2", text: `Who makes ${macwall.name}` },
      {
        type: "p",
        text: `${macwall.name} is made by **${macwall.legalCompanyName}**, the company named in the [Terms of Service](/legal/terms). The [affiliate program](/affiliate) pays ${AFFILIATE_COMMISSION_PERCENT}% commission on every Pro sale referred, tracked for ${AFFONSO_COOKIE_DURATION_DAYS} days, and is free to join. Payments are processed by ${macwall.paymentProcessor}; ${macwall.name} never sees card details.`,
      },
      {
        type: "p",
        text: `${macwall.name} is distributed only from macwall.app, as a Developer ID signed DMG notarized by Apple. Updates arrive through the app's built-in updater, and every release is listed in the [changelog](/changelog). The current version is ${macwall.currentVersion}, released ${macwall.currentVersionReleasedLabel}.`,
      },
      { type: "h2", text: "Fact sheet" },
      {
        type: "table",
        columns: ["Fact", "Detail"],
        rows: [
          ["Name", `${macwall.name} (one word, capital M and W)`],
          ["Bundle ID", macwall.bundleIdentifier],
          [
            "What it is",
            "Mac app for live wallpapers, a Live Lock Screen, synced lyrics and the Notch Hub",
          ],
          ["Company", macwall.legalCompanyName],
          ["Website", macwall.website],
          [
            "Runs on",
            `${macwallSupportedMacOS.label}; ${macwallSupportedMacOS.architectures}`,
          ],
          ["Lock Screen video", `${macwallLockScreenMacOSVersion} or later`],
          [
            "Price",
            `Free 3-day trial; Pro ${proPriceText("default", now)} one time for ${MACS_PER_KEY} Macs; one license covers ${MACS_PER_KEY} to ${MAX_LICENSE_MACS} Macs`,
          ],
          ["Subscription", "None"],
          [
            "Catalog",
            `Catalog of ${macwallCatalog.liveCountLabel} live wallpaper entries, most labeled 4K`,
          ],
          [
            "Categories",
            `${macwall.categories.length}: ${macwall.categories.join(", ")}`,
          ],
          [
            "Downloads",
            `${macwallSocialProof.downloadsLine} (as of ${macwallSocialProof.verifiedOnIso}). Installer downloads, not users`,
          ],
          [
            "Current version",
            `${macwall.currentVersion} (${macwall.currentVersionReleasedLabel})`,
          ],
          ["Distribution", "Signed and notarized DMG from macwall.app"],
        ],
        caption: `Prices as of the day this page was generated; see [pricing](/pricing) for today's. ${CURRENCY_NOTE}`,
      },
      { type: "h2", text: "About MacWall in one paragraph" },
      { type: "p", text: macwallBoilerplate(now) },
      { type: "h2", text: "How we check what this site says" },
      {
        type: "ul",
        items: [
          `**Product facts** (macOS support, the trial, battery and playback behavior, permissions, file formats) are checked against the shipped Mac app before a page changes. The [AI product information](/ai-info) page carries the review date, last ${macwall.productInfoLastReviewedLabel}.`,
          `**Comparisons** with other apps quote each developer's own site, GitHub page or App Store listing, and every comparison page lists its sources with the date they were read. Most were read on ${accessedLabel(COMPARISONS_CHECKED_ISO)}, and prices again on ${accessedLabel(COMPARISONS_RECHECKED_ISO)}.`,
          "**No invented numbers**: we don't publish ratings, benchmark figures or user counts we haven't measured. The only usage figure is the download count above.",
          `**Corrections**: if something here is wrong, about ${macwall.name} or about another app, email [${macwall.supportEmail}](mailto:${macwall.supportEmail}) and we fix it.`,
        ],
      },
      { type: "h2", text: "Logo and images" },
      {
        type: "ul",
        items: PRESS_ASSETS.map(
          (asset) => `[${asset.label}](${asset.href}): ${asset.detail}`
        ),
      },
      {
        type: "p",
        text: `Use these to write about ${macwall.name}. Please don't redraw or recolor the icon. The wallpapers shown in product images belong to their creators; use them only as part of the ${macwall.name} image, not on their own.`,
      },
      { type: "h2", text: "Do and don’t" },
      {
        type: "ul",
        items: [
          ...ICON_RULES.do.map((rule) => rule.caption),
          ...ICON_RULES.dont.map((rule) => rule.caption),
        ],
      },
      { type: "h2", text: "Colors" },
      {
        type: "ul",
        items: [
          ...ICON_COLORS.map(
            (color) => `**${color.name}** \`${color.hex}\`: ${color.use}`
          ),
          ...SITE_COLORS.map(
            (color) => `**${color.name}** \`${color.hex}\`: ${color.use}`
          ),
        ],
      },
      { type: "p", text: ICON_COLORS_NOTE },
      { type: "h2", text: "Type" },
      { type: "p", text: SITE_TYPE.summary },
      { type: "h2", text: "Writing about MacWall" },
      {
        type: "ul",
        items: [
          `Write **${macwall.name}**, or **${macwall.name} app** where the name could be confused with the unrelated Maccaferri MacWall retaining-wall product or the macwall.skin wallpaper app.`,
          `${macwall.name} is not affiliated with Apple, Wallpaper Engine or Steam.`,
          `For product facts and the approved wording on performance, see the [AI product information](/ai-info) page.`,
        ],
      },
      { type: "h2", text: "Contact" },
      {
        type: "ul",
        items: [
          `Support, licenses, corrections and press: [${macwall.supportEmail}](mailto:${macwall.supportEmail}); for press, put "Press" in the subject. See also [contact](/contact).`,
          `Affiliate sign-up and dashboard: [${macwallAffiliatePortalURL.replace(/^https?:\/\//, "")}](${macwallAffiliatePortalURL}).`,
          `Community: [Discord](${macwall.discordInvite}).`,
          `Social: [Instagram ${macwall.instagramHandle}](${macwall.instagramURL}), [TikTok ${macwall.tiktokHandle}](${macwall.tiktokURL}), [YouTube](${macwall.youtubeChannelURL}).`,
        ],
      },
      { type: "h2", text: "More about MacWall" },
      {
        type: "ul",
        items: [
          "[AI product information](/ai-info): the canonical product reference.",
          "[FAQ](/faq): short answers on price, battery, the Lock Screen and compatibility.",
          "[Legal](/legal): terms, privacy and refund policies.",
        ],
      },
    ],
  }
}

/** Downloadable brand and product assets, all served from macwall.app or its CDN. */
export type PressAsset = {
  label: string
  href: string
  /** Shown as a preview on the HTML page; null for files that aren't images. */
  preview: string | null
  detail: string
}

/**
 * The app icon in every size the site serves, largest first. Every file is
 * the same artwork with transparent corners; sizes checked with `file` on
 * 2026-12-09. The uses are where the site itself puts each file.
 */
export const PRESS_ASSETS: readonly PressAsset[] = [
  {
    label: "App icon",
    href: macwallAppIconPath,
    preview: macwallAppIconPath,
    detail: "PNG, 1024 × 1024, transparent corners.",
  },
]

/** One color, with where it really appears. */
export type BrandColor = {
  name: string
  /** Uppercase #RRGGBB. */
  hex: string
  use: string
}

/**
 * The icon's own colors: the median of each visible area of public/MacWall.png
 * (opaque pixels only, read with sharp on 2026-12-09). The artwork is shaded,
 * so each area spans a range; these are its middle values.
 */
export const ICON_COLORS: readonly BrandColor[] = [
  { name: "Sun red", hex: "#FC1213", use: "The sun behind the mountains." },
  { name: "Mountain navy", hex: "#374B6E", use: "The shaded faces of the mountains." },
  { name: "Cloud blue", hex: "#C9E0FB", use: "The clouds at the foot of the mountains." },
  { name: "Icon white", hex: "#FDFDFD", use: "The background of the icon." },
]

export const ICON_COLORS_NOTE =
  "The icon colors are sampled from the 1024 px file. The artwork is shaded, so each one is the middle value of its area, not a flat fill."

/** The site's own colors, from styles/product-theme.css. */
export const SITE_COLORS: readonly BrandColor[] = [
  { name: "Ink", hex: "#1D1D1F", use: "Headings and strong text on light pages." },
  { name: "Paper", hex: "#FFFFFF", use: "The page background." },
  { name: "Paper alt", hex: "#F5F5F7", use: "Tiles and light bands, like the tiles on this page." },
  { name: "Action blue", hex: "#0071E3", use: "Filled buttons and keyboard focus rings." },
  { name: "Link blue", hex: "#0066CC", use: "Text links on light pages." },
]

/** The type the site sets, from app/fonts.ts and --font-system. */
export const SITE_TYPE = {
  stack:
    "-apple-system, BlinkMacSystemFont, “SF Pro Display”, “SF Pro Text”, “Helvetica Neue”, Inter, Helvetica, Arial, sans-serif",
  summary:
    "One font stack for the whole site. On Apple devices it is the system face, SF Pro. Elsewhere it falls back to Inter, which the site serves itself. Headings are set in semibold (600), text in regular (400).",
} as const

/** The icon rules, shown as pictures on the page and as a list in /about.md. */
export const ICON_RULES = {
  do: [
    { id: "light", caption: "Use the icon as it is on light backgrounds." },
    { id: "dark", caption: "Use the icon as it is on dark backgrounds." },
  ],
  dont: [
    { id: "stretch", caption: "Don’t stretch or squash it." },
    { id: "recolor", caption: "Don’t recolor it." },
    { id: "rotate", caption: "Don’t rotate it." },
    { id: "effects", caption: "Don’t add shadows, glows or outlines." },
    { id: "crop", caption: "Don’t crop it." },
  ],
} as const
