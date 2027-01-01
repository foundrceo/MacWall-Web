import currentRelease from "@/lib/release/current-release.json" with { type: "json" }
import downloads from "@/lib/social-proof/downloads.json" with { type: "json" }
import { downloadsLabel } from "@/lib/social-proof/downloads-label"

/** Mirrors public brand strings from MacWall macOS app (`AppBrand` in Theme.swift). */

/** Server route: creates a Stripe session and redirects straight to Stripe Checkout. */
export const macwallCheckoutPath =
  "/api/checkout/create-session?offer=permanent" as const

/** POST/GET endpoint that creates a Stripe Checkout Session (permanent Pro). */
export const macwallCheckoutApiPath = macwallCheckoutPath

/**
 * Stripe checkout entry for in-browser CTAs (same path as `MacWallPaidCheckoutURL` in the Mac app,
 * but relative so localhost / preview hosts stay on the current origin).
 * Always includes `offer=permanent` so TrackedLink resolves the correct SKU.
 * Optional override: `NEXT_PUBLIC_MACWALL_PRO_CHECKOUT_URL` for a fixed absolute URL.
 */
const proCheckoutFromEnv =
  process.env.NEXT_PUBLIC_MACWALL_PRO_CHECKOUT_URL?.trim()
export const macwallProCheckoutURL =
  proCheckoutFromEnv && proCheckoutFromEnv.length > 0
    ? proCheckoutFromEnv
    : macwallCheckoutPath

/** Post-checkout landing page: Stripe success redirect + Google Ads purchase conversion URL. */
export const macwallThankYouPath = "/thank-you" as const

/**
 * Instant deep-link activation after Stripe checkout.
 * Success redirect: `https://macwall.app/activate?key={license_key}&session_id={CHECKOUT_SESSION_ID}`
 */
export const macwallActivatePath = "/activate" as const

/** Recommended Stripe Checkout success redirect (includes license key for auto-activate). */
export const macwallStripeSuccessRedirectUrl =
  "https://macwall.app/activate?key={license_key}&session_id={CHECKOUT_SESSION_ID}"

/** Opens MacWall and auto-activates when `key` is present (`macwall://activate?key=…`). */
export function macwallLicenseActivationDeepLink(
  licenseKey?: string | null
): string {
  const trimmed = licenseKey?.trim()
  if (!trimmed) return "macwall://activate"
  return `macwall://activate?key=${encodeURIComponent(trimmed)}`
}

/**
 * Opens a catalog wallpaper in the Mac app (`macwall://wallpaper?id=…`).
 * The app opens that wallpaper’s detail surface and starts download if needed.
 */
export function macwallWallpaperDeepLink(wallpaperId: string): string {
  const id = wallpaperId.trim()
  if (!id) return "macwall://wallpaper"
  return `macwall://wallpaper?id=${encodeURIComponent(id)}`
}

/**
 * HTTPS bridge that attempts the wallpaper deep link, then offers installer download.
 * Mirror of `/activate` for license keys.
 */
export const macwallOpenWallpaperPath = "/open" as const

export function macwallOpenWallpaperHref(
  wallpaperId: string,
  options?: { name?: string | null }
): string {
  const id = wallpaperId.trim()
  const params = new URLSearchParams()
  if (id) params.set("id", id)
  const name = options?.name?.trim()
  if (name) params.set("name", name)
  const qs = params.toString()
  return qs ? `${macwallOpenWallpaperPath}?${qs}` : macwallOpenWallpaperPath
}

/** UI/marketing app icon (`public/MacWall.png`, 1024×1024). Not for favicons: use `macwallFavicons`. */
export const macwallAppIconPath = "/MacWall.png" as const
/** A 192 px copy (13 KB, the master is 720 KB) for icons drawn up to 72 px. */
export const macwallAppIconSmallPath =
  "/favicon_io/android-chrome-192x192.png" as const

/** Matches macOS app icon corner ratio: outer silhouette only. */
export const macwallAppIconRadiusClass = "rounded-[22.37%]" as const

/** Browser tab / PWA favicons only, never use in page UI (footer, nav, admin, etc.). */
export const macwallFaviconBase = "/favicon_io" as const

export const macwallFavicons = {
  icon16: `${macwallFaviconBase}/favicon-16x16.png`,
  icon32: `${macwallFaviconBase}/favicon-32x32.png`,
  appleTouch: `${macwallFaviconBase}/apple-touch-icon.png`,
  android192: `${macwallFaviconBase}/android-chrome-192x192.png`,
  android512: `${macwallFaviconBase}/android-chrome-512x512.png`,
} as const

/** Minimum macOS for desktop live wallpapers (Sequoia+). */
export const macwallMinimumMacOSVersion = "macOS 15" as const
/** Lock Screen / Screen Saver video requires Apple's native wallpaper APIs (Tahoe+). */
export const macwallLockScreenMacOSVersion = "macOS 26 (Tahoe)" as const
/** Short hint under download CTAs (hero, bottom strip). */
export const macwallMinimumMacOSRequirement = "Minimum macOS 15+" as const
/** Compact version label shown under marketing CTAs. */
export const macwallMinimumMacOSVersionLabel =
  "Minimum macOS 15.0 or later" as const
/** Split requirements line for hero / pricing footers. */
export const macwallMacOSRequirementsHint =
  "Desktop: macOS 15+ · Lock Screen: macOS 26+" as const
/**
 * System requirements bullets and JSON-LD `operatingSystem`. Built from the
 * version, not the "15+" hint (that read "Minimum macOS 15+ or later").
 */
export const macwallMinimumMacOSRequirementOrLater =
  `${macwallMinimumMacOSVersion} or later` as const

/** "A, B and C" (the site's list style, no serial comma). */
function listPhrase(items: readonly string[], conjunction = "and"): string {
  if (items.length <= 1) return items.join("")
  return `${items.slice(0, -1).join(", ")} ${conjunction} ${items[items.length - 1]}`
}

/*
 * Product facts, single-sourced. Each one is checked against the shipped Mac
 * app (MacWall-App, 4.5.0) before it changes; copy everywhere builds on these
 * instead of restating them, so docs, FAQs, JSON-LD and llms.txt can't drift.
 */

/**
 * macOS versions MacWall runs on: the app's deployment target is macOS 15, it
 * ships as a universal binary (Apple silicon and Intel) and is tested on
 * macOS 27. Lock Screen video needs macOS 26 or later; on an Intel Mac it also
 * needs System Wallpaper, because MacWall App playback converts a movie its
 * encoder can't make (AerialVideoEncoder.swift). macOS 27 itself runs only on
 * Apple silicon (Apple Support 127255, read 2026-11-05).
 */
export const macwallSupportedMacOS = {
  versions: ["macOS 15 Sequoia", "macOS 26 Tahoe", "macOS 27 Golden Gate"],
  /** "macOS 15 Sequoia, macOS 26 Tahoe and macOS 27 Golden Gate" */
  label: "macOS 15 Sequoia, macOS 26 Tahoe and macOS 27 Golden Gate",
  lockScreenVersions: ["macOS 26 Tahoe", "macOS 27 Golden Gate"],
  architectures: "Apple silicon and Intel Macs",
  /** One sentence for FAQs, docs and AI summaries. */
  summary:
    "MacWall runs on macOS 15 Sequoia, macOS 26 Tahoe and macOS 27 Golden Gate, on Apple silicon and Intel Macs (macOS 27 itself needs Apple silicon). Live Lock Screen and Screen Saver video needs macOS 26 or later, and on Intel Macs also System Wallpaper playback.",
} as const

/**
 * The two playback modes, the first two rows of Settings → Wallpaper on
 * macOS 26 and later. They have no heading on that page ("Plays with" is only
 * what Settings search calls them), so the path stops there. Users see the
 * Settings names, so lead with those; the homepage's marketing names map to
 * them. Before macOS 26 MacWall always uses MacWall App; new installs on
 * macOS 26+ start on System Wallpaper.
 */
export const macwallPlaybackModes = {
  settingsPath: "Settings → Wallpaper",
  systemWallpaper: {
    setting: "System Wallpaper",
    marketing: "MacWall Native",
    minimumMacOS: "macOS 26",
    keepsPlayingAfterQuit: true,
    summary:
      "macOS plays your wallpaper on the desktop, Lock Screen and screen saver, even when MacWall is closed or after a restart. Since 4.1.1, Lock Screen Only gives the Lock Screen a wallpaper of its own, and Shuffle on the Lock Screen can show a different one each time you lock.",
    /** Founder-approved CPU wording for this mode. */
    cpu: "the MacWall process uses 0% CPU after you quit; macOS still decodes the video",
  },
  app: {
    setting: "MacWall App",
    marketing: "MacWall Player",
    minimumMacOS: "macOS 15",
    keepsPlayingAfterQuit: false,
    summary:
      "MacWall plays the desktop while it's open. On Apple silicon Macs with macOS 26 or later, the Lock Screen can have its own video. After you quit, the desktop holds a still frame until MacWall opens again.",
  },
} as const

// EntitlementPolicy allows private imports during a trial. The Mac app
// requires Pro to submit a wallpaper to the public catalog.
const TRIAL_INCLUDES = [
  "the full catalog",
  "Set Wallpaper",
  "the Live Lock Screen on macOS 26+",
  "private imports",
] as const

export const macwallTrial = {
  /** Set by TRIAL_SECONDS in the macwall-license-verify function. */
  days: 3,
  name: "free 3-day trial",
  includes: TRIAL_INCLUDES,
  includesLabel: listPhrase(TRIAL_INCLUDES),
  excludes: ["public submissions from the Mac app"],
  requiresEmail: true,
  requiresCard: false,
  oncePerMac: true,
  short: "Try the catalog and private imports free for 3 days",
  summary: `Each Mac gets one free 3-day trial covering ${listPhrase(TRIAL_INCLUDES)}. You need an email address and an internet connection to start. No card is required. Submitting wallpapers to the public catalog from the Mac app requires Pro.`,
  imports:
    "Private imports are included in the free 3-day trial. After the trial, importing your own files requires Pro.",
} as const

// AutoChangeService.swift and AutoChangeMode.swift in the Mac app.
const SHUFFLE_INTERVALS =
  "5, 15 or 30 minutes, 1, 4 or 12 hours, 1 day or 1 week"
const SHUFFLE_SOURCES = "Favorites, Downloaded or All Saved"
export const macwallRotation = {
  intervals: SHUFFLE_INTERVALS,
  sources: SHUFFLE_SOURCES,
  summary: `Shuffle rotates wallpapers from ${SHUFFLE_SOURCES} at intervals from 5 minutes to 1 week. Playlists lets you schedule up to eight changes by time of day. Choose one at a time in Settings → Wallpaper, under Change wallpaper automatically.`,
} as const

/**
 * Pause and power settings (Settings → Battery).
 * Only "Pause behind full-screen apps" is on by default. Through 4.0.9 Pause
 * on battery only acted in Low Power Mode or at the low-battery warning; it
 * now holds the frame whenever the Mac is unplugged, even with MacWall closed.
 */
export const macwallBatteryPolicy = {
  settingsPath: "Settings → Battery",
  pauseBehindFullScreen: {
    label: "Pause behind full-screen apps",
    onByDefault: true,
  },
  pauseOnBattery: {
    label: "Pause on battery",
    onByDefault: false,
    detail:
      "holds the frame whenever your Mac is unplugged and plays again when you plug it in",
  },
  lowerQualityOnBattery: {
    label: "Lower quality on battery",
    onByDefault: false,
    detail:
      "decodes less while your Mac runs on battery, never on the Lock Screen",
  },
  pauseWhenDesktopCovered: {
    label: "Pause when windows cover the desktop",
    onByDefault: false,
  },
  pauseWhenBusy: {
    label: "Pause when your Mac is busy",
    onByDefault: false,
    detail: "gives games, exports and builds the full processor",
  },
  summary:
    "While MacWall is open, it pauses behind full-screen apps by default. Playback also stops while your displays sleep. In Settings → Battery you can also turn on Pause on battery, which holds the frame whenever your Mac is unplugged, Lower quality on battery, and Pause when your Mac is busy. A paused wallpaper keeps its last frame and starts again on its own.",
} as const

/** Depth Effect and self-installing updates, from the app's 4.5.0 release notes. */
export const macwallDepthEffect = {
  summary:
    "Depth Effect puts a Liquid Glass clock on the Lock Screen with the wallpaper's subject standing in front of it, for live wallpapers and stills. You place and size the clock and choose from six fonts, any color, and clear or frosted glass. Every wallpaper can have its own. It is in Settings → Lock Screen and needs macOS 26 or later and System Wallpaper. The clock shows once the Mac's own large clock is set to Never: System Settings → Wallpaper → Clock Appearance → Show large clock.",
} as const

export const macwallUpdates = {
  summary:
    "MacWall keeps itself up to date: a new version downloads by itself, and MacWall restarts into it at a good moment, not while you're watching something in full screen, uploading or writing.",
} as const

/**
 * The video formats advertised in Add Wallpaper → Private. Private also
 * accepts JPG, PNG and HEIC pictures. WebM exists only for server-side community
 * uploads. H.264 or HEVC inside plays best; ProRes, AV1 and VP9 are converted
 * when set.
 */
export const macwallImportFormats = ["MP4", "MOV", "M4V"] as const
/** "MP4, MOV and M4V" */
export const macwallImportFormatsLabel = listPhrase(macwallImportFormats)
/** "MP4, MOV or M4V" */
export const macwallImportFormatsOrLabel = listPhrase(
  macwallImportFormats,
  "or"
)

// "never" applies only to setting a wallpaper. Optional features have
// their own prompts, listed in the Mac app's SettingsPermissionsPane (To-Do's
// Reminders and Copy Text's Screen Recording ask from the notch instead).
export const macwallPermissions = {
  never: ["Full Disk Access", "Accessibility", "Screen Recording"],
  musicSync: ["Automation", "System Audio Recording"],
  optional: [
    "Notifications",
    "Calendars",
    "Focus",
    "Location Services",
    "Camera",
    "Downloads Folder",
    "Accessibility",
    "Speech Recognition",
    "Reminders",
    "Screen Recording",
  ],
  summary:
    "Setting a wallpaper needs no Full Disk Access, Accessibility or Screen Recording permission. Optional features ask only when you turn them on. Automation lets MacWall follow Apple Music or Spotify, System Audio Recording lets Edge Glow follow the beat, and Accessibility enables volume popups in the Notch Hub. There, Mirror uses the camera, To-Do uses Reminders, and Copy Text uses Screen Recording to read only the area you select. Review access in MacWall → Settings → Privacy & Permissions.",
} as const

/**
 * Catalog count used by every page, meta description, FAQ and llms.txt line.
 * A fixed label, not computed from the live catalog: catalog entries, rounded
 * down to the hundred, never up (1,461 on 2027-01-01; a video file answered
 * for 1,450). Write "entries" after it: it isn't a count of distinct videos,
 * or of videos checked to play. 178 entries are kept out of search on purpose,
 * so the sitemap has fewer. The seo-check catalog-claim check fails while the
 * API total is below it; sitemap-coverage accounts for the difference.
 *
 * "Labeled 4K" is the size recorded when a file was uploaded. Nothing checks
 * the stored file again, so don't write that the files are 4K.
 */
export const macwallCatalog = {
  liveCountLabel: "1,400+",
  stillCount: 22,
} as const

/**
 * "63,000+ downloads": installer downloads from macwall.app, rounded down to
 * the thousand: every `download_redirect` in site_analytics_events since
 * 2026-06-06 (63,005 on 2026-12-31; once per browser session it was 43,697).
 * This is the number at the last build; server pages that show it live use
 * `getDownloadsLabel()` (lib/social-proof/downloads.ts). It counts downloads,
 * not people: never present it as users, customers or purchases.
 */
const MACWALL_DOWNLOADS_LABEL = downloadsLabel(downloads.total)

export const macwallSocialProof = {
  downloadsLabel: MACWALL_DOWNLOADS_LABEL,
  downloadsLine: `${MACWALL_DOWNLOADS_LABEL} downloads`,
  verifiedOnIso: downloads.asOf,
} as const

const MACWALL_NAME = "MacWall" as const
/** Also the <title> suffix and OG alt text: keep it short and keyword-led. */
const MACWALL_TAGLINE = "Live wallpapers for Mac." as const
const MACWALL_FULL_TAGLINE = `${MACWALL_NAME} - ${MACWALL_TAGLINE}` as const

export const macwall = {
  name: MACWALL_NAME,
  /** Public app identity: verified against the shipping macOS target. */
  bundleIdentifier: "com.macwall.ogapps",
  /**
   * The released version when the site was built, written by
   * `scripts/sync-release.mjs` from the updater feed. Never type it here. A
   * page that must follow a release without a deploy (the ribbon, /download)
   * reads `getCurrentRelease()` instead.
   */
  currentVersion: currentRelease.version,
  currentVersionReleasedIso: currentRelease.dateIso,
  currentVersionReleasedLabel: new Date(
    currentRelease.dateIso
  ).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }),
  /**
   * Review stamp for the canonical `/ai-info` product reference: the day the
   * product facts above were last checked against the shipped app. Never
   * older than `currentVersionReleasedIso`; bump it with every release.
   */
  productInfoLastReviewedIso: "2026-12-26",
  productInfoLastReviewedLabel: "December 26, 2026",
  /**
   * Legal entity that owns and operates MacWall. Must match the payment
   * account's legal entity. Public pages show only this name, as plain text
   * with no link: no addresses, agent, file number or formation date.
   */
  legalCompanyName: "OG APPS, LLC",
  /** Checkout and card processing for Pro purchases. */
  paymentProcessor: "Stripe",
  paymentProcessorUrl: "https://stripe.com",
  /** Short brand tagline: one line, no breaks. */
  tagline: MACWALL_TAGLINE,
  /** Full brand title for document titles, OG alt text, and JSON-LD. */
  fullTagline: MACWALL_FULL_TAGLINE,
  website: "https://macwall.app",
  /**
   * Community invite: opens #general, never expires and gives the Member role.
   * Matches `discordInviteURLString` in the Mac app.
   */
  discordInvite: "https://discord.gg/EbYkKAhWsG",
  /** Official channel ("MacWall", @MacWallApp), which links back to macwall.app. */
  youtubeChannelURL: "https://www.youtube.com/channel/UC0AggWIjNCI-iCQC1NNHdeA",
  supportEmail: "support@macwall.app",
  /** Official social accounts. */
  instagramHandle: "@macwallapp_",
  instagramURL: "https://www.instagram.com/macwallapp_",
  tiktokHandle: "@macwall.app",
  tiktokURL: "https://www.tiktok.com/@macwall.app",
  legalHub: "https://macwall.app/legal",
  legalTerms: "https://macwall.app/legal/terms",
  legalPrivacy: "https://macwall.app/legal/privacy",
  /** Shown at top of Terms / Privacy (update when policies change). */
  legalEffectiveDate: "December 31, 2026",
  /** ISO form for JSON-LD `dateModified` (keep in sync with `legalEffectiveDate`). */
  legalEffectiveDateIso: "2026-12-31",
  /** Same buckets as Home → Categories in the Mac app */
  categories: [
    "Anime",
    "Nature",
    "Cars",
    "Gaming",
    "Space",
    "Heroes",
    "Dark",
    "Abstract",
    "Others",
  ],
  pro: {
    headline: "Permanent License",
    strikePrice: null,
    suffix: "permanent",
    socialProofDownloads: macwallSocialProof.downloadsLabel,
    features: [
      `Complete cloud catalog (${macwallCatalog.liveCountLabel} live wallpaper entries)`,
      `Live Lock Screen & Screen Saver (${macwallLockScreenMacOSVersion}+)`,
      "Unlimited favorites, Shuffle and Playlists",
      "Free updates",
    ],
  },
  annual: {
    suffix: "per year",
  },
  /** Shown in Pro discount flows: keep in sync with AppBrand.proDiscountPromoCode + Stripe. */
  proDiscountPromoCode: "MAC10",
  /** Macs the base Pro license covers; one license can be bought for up to 99. */
  maxLicensedMacs: 3,
  /** Money-back window for license purchases, in calendar days. */
  refundWindowDays: 7,
  /**
   * What Pro unlocks: the whole app (owner, 2026-12-20). Nothing in MacWall is
   * free after the trial, so no copy may say lyrics or the Notch Hub are.
   */
  proIncludedFeatures: [
    `The full catalog of ${macwallCatalog.liveCountLabel} live wallpaper entries`,
    `Live Lock Screen and Screen Saver on ${macwallLockScreenMacOSVersion} or later`,
    `Import your own ${macwallImportFormatsLabel} videos`,
    "Share your wallpapers with the community",
    "Synced lyrics, music scenes and the Notch Hub",
  ],
} as const

export const mailtoSupport = `mailto:${macwall.supportEmail}`

/**
 * Stable canonical path served by `/download/latest` (302 → `MACWALL_INSTALLER_REDIRECT_URL`).
 * Same pattern as `https://download.example.app/latest` → object storage URL.
 */
export const macwallInstallerLatestPath = "/download/latest" as const
