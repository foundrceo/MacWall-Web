import {
  macwall,
  macwallCatalog,
  macwallLockScreenMacOSVersion,
  macwallRotation,
  macwallSupportedMacOS,
  macwallTrial,
} from "@/lib/macwall-site"
import {
  livelyWallpaperMacPage,
  macwallVsBackdropPage,
  macwallVsWallperPage,
  macwallVsWallspacePage,
  wallpaperEngineAlternativePage,
} from "@/lib/seo/landing-pages"
import {
  COMPARISONS_CHECKED_ISO,
  COMPARISONS_RECHECKED_ISO,
  COMPARISON_SOURCES,
  MACWALL_FACTS_NOTE,
  MACWALL_LOCK_SCREEN,
  MACWALL_PLATFORMS,
  accessedLabel,
  comparisonTitleYear,
  macwallPriceFacts,
  salePricedPage,
  sourceItem,
  type MacwallPriceFacts,
} from "@/lib/seo/comparison-facts"
import type {
  ContentBlock,
  ContentTableBlock,
  SeoContentPage,
} from "@/lib/content/types"

/**
 * Competitor facts in this file were read on COMPARISONS_RECHECKED_ISO (US
 * prices); Apple's older guides and Dynamic Wallpaper Club on
 * COMPARISONS_CHECKED_ISO, as their Sources entries say. Re-check every source
 * before changing a figure.
 */
export const COMPARE_CHECKED_ISO = COMPARISONS_RECHECKED_ISO
const RECHECKED = accessedLabel(COMPARISONS_RECHECKED_ISO)
const CHECKED = accessedLabel(COMPARISONS_CHECKED_ISO)

const S = COMPARISON_SOURCES

// ---------------------------------------------------------------------------
// /alternatives/24-hour-wallpaper
// ---------------------------------------------------------------------------

export const twentyFourHourWallpaperPage = salePricedPage((price) => ({
  slug: "24-hour-wallpaper",
  pathname: "/alternatives/24-hour-wallpaper",
  title: "24 Hour Wallpaper vs MacWall: Mac Apps Compared",
  headline: "24 Hour Wallpaper vs MacWall",
  description:
    "24 Hour Wallpaper changes with the time of day; MacWall plays looping video. Prices, macOS needs and features compared, with dated sources.",
  keywords: [
    "24 hour wallpaper",
    "24 hour wallpaper mac",
    "24 hour wallpaper alternative",
    "time of day wallpaper mac",
    "24 hour wallpaper vs macwall",
  ],
  publishedAt: "2026-10-27",
  updatedAt: COMPARISONS_RECHECKED_ISO,
  sections: [
    {
      type: "p",
      text: `**24 Hour Wallpaper and MacWall do different jobs.** 24 Hour Wallpaper, by Jetson Creative, shows wallpapers that change with the time of day at your location, using its own ProTime engine or Apple's Dynamic Desktop format, per [its site](${S.twentyFourHourSite}). MacWall plays looping video. Pick 24 Hour Wallpaper for a scene that shifts from morning to night, and MacWall for constant motion and a live Lock Screen. The three kinds of moving wallpaper are defined in [live vs dynamic vs aerial wallpapers](/blog/dynamic-wallpaper-vs-live-wallpaper-mac).`,
    },
    {
      type: "table",
      columns: ["", "24 Hour Wallpaper", "MacWall"],
      rows: [
        ["Developer", "Jetson Creative LLC", "MacWall"],
        [
          "Price model",
          "Free download with in-app purchases: lifetime access to all wallpapers at $29.99 or $69.99 (two listings), single wallpapers $2.49, and a 14-day free trial. Also included with Setapp",
          price.summary,
        ],
        [
          "Where to get it",
          "Mac App Store or Setapp",
          "Direct download from macwall.app",
        ],
        ["Platforms", "macOS 15.0+", MACWALL_PLATFORMS],
        [
          "What changes",
          "The wallpaper follows the time of day at your location",
          "Looping video plays all the time",
        ],
        [
          "Free wallpapers",
          "8 free, 165 more by in-app purchase",
          "Full catalog for 3 days, then Pro",
        ],
        [
          "Lock Screen",
          "Works behind the Lock Screen, as a still image",
          MACWALL_LOCK_SCREEN,
        ],
        [
          "Rotation",
          "Shuffle on an interval you set",
          "Shuffle every 5 minutes to 1 week, or schedule up to eight times a day in Playlists",
        ],
        [
          "Resolution",
          "5K or higher",
          `Catalog of ${macwallCatalog.liveCountLabel} curated live wallpaper entries, most labeled 4K`,
        ],
        [
          "Multiple displays",
          "Supported",
          "Different loop per display, or the same on all",
        ],
      ],
      caption: `24 Hour Wallpaper facts from its own site, its US Mac App Store page and Setapp, accessed ${RECHECKED}.`,
    },
    { type: "h2", text: "How they differ" },
    {
      type: "p",
      text: "A time-of-day wallpaper is mostly still. It changes slowly as the light outside changes, so you see a city at dawn in the morning and the same city lit up at night. 24 Hour Wallpaper is built around that idea: its listing describes wallpapers that follow the time of day where you are, at 5K or higher, across multiple monitors. The pictures are stills, so its site says they add no ongoing load on the battery or processor.",
    },
    {
      type: "p",
      text: `A live wallpaper is a video loop. Water moves, clouds drift, and the scene keeps moving whenever the desktop is visible. MacWall decodes the video in hardware, pauses it behind full-screen apps while MacWall is open, and on ${macwallLockScreenMacOSVersion} or later can play it on the Lock Screen and as the Screen Saver. That costs more than a still image, so check Activity Monitor on your own Mac if battery life matters.`,
    },
    { type: "h2", text: "Pick 24 Hour Wallpaper if" },
    {
      type: "ul",
      items: [
        "You want a calm desktop that changes with the day instead of constant motion.",
        "You want to start free: 8 wallpapers are free, and the listing includes a 14-day free trial.",
        "You only want one or two scenes; single wallpapers are $2.49 each.",
        "You prefer to buy through the Mac App Store, or you already pay for Setapp, which includes it.",
        "You want to turn one of your own photos into a set that follows the day; its site has a Studio for that.",
        "You want 5K or higher images for a large display.",
      ],
    },
    { type: "h2", text: "Pick MacWall if" },
    {
      type: "ul",
      items: [
        "You want motion: every wallpaper is a looping video.",
        `You want a live Lock Screen and Screen Saver on ${macwallLockScreenMacOSVersion} or later.`,
        `You want the whole catalog for one price: ${price.proText} once for up to ${price.proMacs} Macs, against $29.99 or $69.99 for 24 Hour Wallpaper's lifetime options.`,
        "You want to import your own MP4, MOV and M4V clips during the trial or with Pro.",
        "You want music scenes with synced lyrics for Apple Music and Spotify, or Bend on an Apple silicon MacBook.",
      ],
    },
    { type: "h2", text: "What 24 Hour Wallpaper costs on Setapp" },
    {
      type: "p",
      text: `[Setapp](${S.twentyFourHourSetapp}) lists 24 Hour Wallpaper on its own from $4.99 a month, or inside the full membership from $14.99 a month, each with 7 days free. A year at $4.99 a month comes to $59.88. That is more than the App Store's $29.99 lifetime listing and less than its $69.99 one, so check which price the app shows you first.`,
    },
    { type: "h2", text: "Can MacWall follow the time of day?" },
    {
      type: "p",
      text: "Partly. MacWall's [Playlists](/blog/schedule-wallpaper-mac) changes the wallpaper at up to eight times a day, so you can run a bright loop in the morning and a darker one at night. It switches between whole loops; it does not shift the light within one image the way a time-of-day wallpaper does. If that gradual change is what you want, 24 Hour Wallpaper or Apple's own dynamic wallpapers are the better tools.",
    },
    { type: "h2", text: "The free option built into macOS" },
    {
      type: "p",
      text: `Before you pay for either app, try Apple's dynamic wallpapers. Apple says they "brighten and darken, based on the time of day for your current location" ([Apple Support](${S.appleChangeWallpaper})). Open System Settings, click Wallpaper, and pick one under Dynamic Wallpapers. The Appearance menu next to it offers Automatic, Dynamic, Light (Still) and Dark (Still) ([Apple Support](${S.appleWallpaperSettings})). 24 Hour Wallpaper adds 173 more scenes on top of those (8 free, 165 paid). For more on the difference, read [dynamic vs live wallpaper on Mac](/blog/dynamic-wallpaper-vs-live-wallpaper-mac), or see [Dynamic Wallpaper Club vs MacWall](/alternatives/dynamic-wallpaper-club).`,
    },
    { type: "h2", text: "Sources" },
    {
      type: "ul",
      items: [
        sourceItem("24 Hour Wallpaper", S.twentyFourHourSite),
        sourceItem("24 Hour Wallpaper on the Mac App Store", S.twentyFourHour),
        sourceItem("24 Hour Wallpaper on Setapp", S.twentyFourHourSetapp),
        sourceItem(
          "Apple Support: Change your wallpaper on Mac",
          S.appleChangeWallpaper,
          COMPARISONS_CHECKED_ISO
        ),
        sourceItem(
          "Apple Support: Wallpaper settings on Mac",
          S.appleWallpaperSettings,
          COMPARISONS_CHECKED_ISO
        ),
      ],
    },
    { type: "p", text: MACWALL_FACTS_NOTE },
  ],
  faq: [
    {
      question: "Is 24 Hour Wallpaper free?",
      answer:
        "The download is free and includes 8 wallpapers. The other 165 are in-app purchases, and the listing includes a 14-day free trial.",
    },
    {
      question: "How much does 24 Hour Wallpaper cost?",
      answer:
        "On the US Mac App Store, lifetime access to all wallpapers is listed at $29.99 and at $69.99 (two separate in-app purchases), and single wallpapers are $2.49 each. It is also included with a Setapp subscription.",
    },
    {
      question: "Does 24 Hour Wallpaper work on the Lock Screen?",
      answer:
        "Yes, as a still image. Its site says it works behind the Lock Screen like any standard macOS wallpaper. For moving video on the Lock Screen you need a live wallpaper app and macOS 26 or later.",
    },
    {
      question: "Is 24 Hour Wallpaper a live wallpaper?",
      answer:
        "Not in the video sense. Its wallpapers change with the time of day at your location rather than playing a looping video. MacWall and other live wallpaper apps play video.",
    },
    {
      question: "What macOS does 24 Hour Wallpaper need?",
      answer:
        "Its Mac App Store page lists macOS 15.0 or later, the same minimum as MacWall.",
    },
    {
      question: "Can MacWall change the wallpaper by time of day?",
      answer:
        "Yes, with Playlists, which can change the wallpaper at up to eight times a day. It switches between whole video loops rather than gradually changing the light in one scene.",
    },
  ],
}))

// ---------------------------------------------------------------------------
// /alternatives/plash
// ---------------------------------------------------------------------------

export const plashAlternativePage = salePricedPage((price) => ({
  slug: "plash",
  pathname: "/alternatives/plash",
  title: "Plash for Mac vs MacWall: Web or Video Wallpaper",
  headline: "Plash vs MacWall",
  description:
    "Plash makes a website your Mac wallpaper for free; MacWall plays looping video. Requirements, price and features compared with dated sources.",
  keywords: [
    "plash mac",
    "plash app",
    "plash alternative",
    "website as wallpaper mac",
    "plash vs macwall",
  ],
  publishedAt: "2026-10-27",
  updatedAt: COMPARISONS_RECHECKED_ISO,
  sections: [
    {
      type: "p",
      text: `**Plash and MacWall put different things on your desktop.** Plash, a free app by Sindre Sorhus, makes any website your wallpaper, per [its site](${S.plashSite}). MacWall plays looping video from a curated catalog or your own files. If you want a dashboard, a live web page or a page you built yourself behind your windows, Plash is the better fit and costs nothing.`,
    },
    {
      type: "table",
      columns: ["", "Plash", "MacWall"],
      rows: [
        ["Developer", "Sindre Sorhus", "MacWall"],
        ["Price model", "Free; no in-app purchases listed", price.summary],
        [
          "Where to get it",
          "Mac App Store or the developer's site",
          "Direct download from macwall.app",
        ],
        [
          "Platforms",
          "App Store version: macOS 26.4+. Version from its site: macOS 26; older releases run on macOS 10.15+",
          MACWALL_PLATFORMS,
        ],
        ["What it shows", "Any website", "Looping video"],
        ["Lock Screen", "No, per its site", MACWALL_LOCK_SCREEN],
        [
          "Customizing",
          "Custom CSS and JavaScript, auto-reload on an interval, Browsing Mode",
          "Import your own MP4, MOV and M4V clips during the trial or with Pro",
        ],
        ["Automation", "Shortcuts and a URL scheme", "Menu bar controls"],
        [
          "Battery",
          "Can turn itself off on battery",
          "Pauses behind full-screen apps while it is open; optional Pause on battery",
        ],
      ],
      caption: `Plash facts from sindresorhus.com/plash and its US Mac App Store page, accessed ${RECHECKED}.`,
    },
    { type: "h2", text: "What Plash is good at" },
    {
      type: "p",
      text: "Plash turns a web page into the desktop background. That suits things a video cannot do: a live status dashboard, a calendar, a weather page, or a page you wrote yourself and style with custom CSS and JavaScript. It can reload the page on an interval, has a Browsing Mode, and can be scripted with Shortcuts or a URL scheme. It is free, and its Mac App Store listing shows no in-app purchases.",
    },
    {
      type: "p",
      text: `It can also loop a YouTube video. [Plash's FAQ](${S.plashSite}) says to use the video's embed address, not the normal one, with the options that make it play by itself, muted and on repeat.`,
    },
    {
      type: "p",
      text: "Its site also lists the limits: it shows one website at a time, it can't appear on the Lock Screen, and a heavy web page can use a lot of memory.",
    },
    { type: "h2", text: "What MacWall is good at" },
    {
      type: "p",
      text: `MacWall is built for video. It has a catalog of ${macwallCatalog.liveCountLabel} curated live wallpaper entries, most labeled 4K, across categories such as anime, nature, cars and space, plays a different loop on each display or the same loop on all of them, and decodes video in hardware. On ${macwallLockScreenMacOSVersion} or later the same loop can play on the Lock Screen and as the Screen Saver. MacWall cannot show a website; it only plays video files.`,
    },
    { type: "h2", text: "Pick Plash if" },
    {
      type: "ul",
      items: [
        "You want a website, dashboard or your own HTML page as the wallpaper.",
        "You want something free.",
        "You like to script your setup with Shortcuts or a URL scheme.",
        "You have macOS 26.4 or later, or you don't mind an older release from the developer's site.",
      ],
    },
    { type: "h2", text: "Pick MacWall if" },
    {
      type: "ul",
      items: [
        "You want a library of video loops to choose from, or your own video files.",
        `You want motion on the Lock Screen and Screen Saver on ${macwallLockScreenMacOSVersion} or later.`,
        "You want a different wallpaper on each display; Plash shows one website at a time.",
        `You are fine paying once: ${price.proText} for up to ${price.proMacs} Macs, after a free 3-day trial.`,
      ],
    },
    { type: "h2", text: "Check your macOS version first" },
    {
      type: "p",
      text: `On ${RECHECKED}, Plash on the Mac App Store needed macOS 26.4 or later, and the version on the developer's site needed macOS 26. For an older Mac, [the same site](${S.plashSite}) keeps the last release for each system: 2.16.0 for macOS 15, 2.15.0 for macOS 14, 2.14.1 for macOS 13, 2.12.1 for macOS 12, 2.10.1 for macOS 11 and 2.1.1 for macOS 10.15.`,
    },
    {
      type: "p",
      text: "MacWall needs macOS 15 for desktop wallpapers and macOS 26 for the Lock Screen. Choose Apple menu > About This Mac to see your version.",
    },
    {
      type: "p",
      text: "To play a video file you already have, see [how to use a video as wallpaper on a Mac](/blog/how-to-use-video-as-wallpaper-mac). For other video apps, see [the best live wallpaper apps for Mac](/compare#live-wallpaper-apps).",
    },
    { type: "h2", text: "Sources" },
    {
      type: "ul",
      items: [
        sourceItem("Plash by Sindre Sorhus", S.plashSite),
        sourceItem("Plash on the Mac App Store", S.plashAppStore),
      ],
    },
    { type: "p", text: MACWALL_FACTS_NOTE },
  ],
  faq: [
    {
      question: "Is Plash free?",
      answer:
        "Yes. Plash is free on the Mac App Store, and its listing shows no in-app purchases.",
    },
    {
      question: "What macOS does Plash need?",
      answer: `As of ${RECHECKED}, the Mac App Store version needs macOS 26.4 or later and the version on the developer's site needs macOS 26. The site also keeps older releases for macOS 10.15 to 15.`,
    },
    {
      question: "Does Plash work on the Lock Screen?",
      answer:
        "No. Its site says it does not support the Lock Screen. MacWall plays video on the Lock Screen on macOS 26 or later.",
    },
    {
      question: "Can MacWall show a website as the wallpaper?",
      answer:
        "No. MacWall only plays video: its catalog and your own MP4, MOV and M4V files. Use Plash for websites.",
    },
    {
      question: "Who makes Plash?",
      answer:
        "Plash is made by Sindre Sorhus. MacWall is an independent Mac app and is not affiliated with Plash.",
    },
  ],
}))

// ---------------------------------------------------------------------------
// /alternatives/dynamic-wallpaper-club
// ---------------------------------------------------------------------------

export const dynamicWallpaperClubPage = salePricedPage((price) => ({
  slug: "dynamic-wallpaper-club",
  pathname: "/alternatives/dynamic-wallpaper-club",
  title: "Dynamic Wallpaper Club vs MacWall: Which to Use",
  headline: "Dynamic Wallpaper Club vs MacWall",
  description:
    "Dynamic Wallpaper Club is a free site for macOS dynamic wallpapers; MacWall is a paid video wallpaper app. How they differ, with dated sources.",
  keywords: [
    "dynamic wallpaper club",
    "dynamic wallpaper club mac",
    "dynamic wallpaper creator mac",
    "dynamic wallpaper mac",
    "dynamic wallpaper club alternative",
  ],
  publishedAt: "2026-10-27",
  updatedAt: COMPARISONS_RECHECKED_ISO,
  sections: [
    {
      type: "p",
      text: `**Dynamic Wallpaper Club is a free website, not an app.** It hosts a community gallery of macOS dynamic wallpapers and a free Dynamic Wallpaper Creator that times images by the sun's position (Sun Mode) or by time stamps you set (Time Mode), per [dynamicwallpaper.club](${S.dynamicWallpaperClub}). macOS then plays the result itself. MacWall is a paid Mac app that plays looping video instead. For how dynamic, aerial and live wallpapers differ, see [live vs dynamic vs aerial wallpapers](/blog/dynamic-wallpaper-vs-live-wallpaper-mac).`,
    },
    {
      type: "table",
      columns: ["", "Dynamic Wallpaper Club", "MacWall"],
      rows: [
        ["What it is", "Website", "Mac app"],
        ["Developer", "Named in the site's imprint", "MacWall"],
        ["Price model", "Free; supported by ads", price.summary],
        [
          "Platforms",
          "Web; makes wallpapers for macOS (minimum macOS not stated)",
          MACWALL_PLATFORMS,
        ],
        [
          "What changes",
          "Images switch with the sun's position or the time of day",
          "Looping video plays all the time",
        ],
        [
          "Make your own",
          "Free creator with Sun Mode and Time Mode",
          "Import your own MP4, MOV and M4V clips during the trial or with Pro",
        ],
        ["Resolution", "Up to 5K", "Most labeled 4K"],
        ["Lock Screen", "Not stated", MACWALL_LOCK_SCREEN],
      ],
      caption: `Dynamic Wallpaper Club facts from dynamicwallpaper.club, accessed ${CHECKED}.`,
    },
    { type: "h2", text: "How a dynamic wallpaper works on a Mac" },
    {
      type: "p",
      text: `Apple added dynamic wallpapers in macOS Mojave in 2018, under the name Dynamic Desktop, which changes the desktop picture to match the time of day ([Apple Newsroom](${S.appleMojave})). Today Apple describes them as wallpapers that "brighten and darken, based on the time of day for your current location" ([Apple Support](${S.appleChangeWallpaper})). A dynamic wallpaper is a set of still images; macOS picks which one to show. Nothing plays as video.`,
    },
    {
      type: "p",
      text: "Dynamic Wallpaper Club builds on that format. Its gallery has wallpapers other people made, and its creator lets you build your own from photos: Sun Mode uses your location to follow the sun, and Time Mode uses time stamps you choose. The site says wallpapers go up to 5K.",
    },
    { type: "h2", text: "How a live wallpaper differs" },
    {
      type: "p",
      text: `A live wallpaper is a video loop that keeps moving whenever the desktop is visible. MacWall has a catalog of ${macwallCatalog.liveCountLabel} live wallpaper entries (most labeled 4K), decodes video in hardware, pauses behind full-screen apps while it is open, and on ${macwallLockScreenMacOSVersion} or later can play on the Lock Screen and as the Screen Saver. A video costs more energy than a still image, so a dynamic wallpaper is the lighter choice on battery. More detail: [dynamic vs live wallpaper on Mac](/blog/dynamic-wallpaper-vs-live-wallpaper-mac).`,
    },
    { type: "h2", text: "Pick Dynamic Wallpaper Club if" },
    {
      type: "ul",
      items: [
        "You want a desktop that changes slowly with the day, not constant motion.",
        "You want to turn your own photos into a dynamic wallpaper for free.",
        "You want to browse wallpapers other people have made, at up to 5K.",
        "You do not want to install another app.",
      ],
    },
    { type: "h2", text: "Pick MacWall if" },
    {
      type: "ul",
      items: [
        "You want moving video on the desktop.",
        `You want motion on the Lock Screen and Screen Saver on ${macwallLockScreenMacOSVersion} or later.`,
        "You want a different loop on each display, Shuffle, or Playlists that switch between loops by time of day.",
        `You are fine paying once: ${price.proText} for up to ${price.proMacs} Macs, after a free 3-day trial.`,
      ],
    },
    { type: "h2", text: "A note on similar names" },
    {
      type: "p",
      text: `Dynamic Wallpaper Studio on the Mac App Store is a different product: a live (video) wallpaper app by Aesthetic Apps & Widgets srl, free with in-app purchases at $2.99 a week or $29.99 a year, for macOS 12 and later ([Mac App Store](${S.dynamicWallpaperStudio})). If you want time-of-day wallpapers in an app rather than a website, see [24 Hour Wallpaper vs MacWall](/alternatives/24-hour-wallpaper).`,
    },
    { type: "h2", text: "Adding a downloaded wallpaper" },
    {
      type: "p",
      text: `Apple's steps for using your own image: open System Settings, click Wallpaper, then under Your Photos click Add Photo and choose Choose File ([Apple Support](${S.appleChangeWallpaper})). The Appearance menu offers Automatic, Dynamic, Light (Still) and Dark (Still) for dynamic wallpapers ([Apple Support](${S.appleWallpaperSettings})). You can import a HEIC picture into MacWall as a still loop. For dynamic changes throughout the day, use the original file in System Settings.`,
    },
    { type: "h2", text: "Sources" },
    {
      type: "ul",
      items: [
        sourceItem(
          "Dynamic Wallpaper Club",
          S.dynamicWallpaperClub,
          COMPARISONS_CHECKED_ISO
        ),
        sourceItem(
          "Dynamic Wallpaper Studio on the Mac App Store",
          S.dynamicWallpaperStudio
        ),
        sourceItem(
          "Apple Newsroom: Apple introduces macOS Mojave",
          S.appleMojave,
          COMPARISONS_CHECKED_ISO
        ),
        sourceItem(
          "Apple Support: Change your wallpaper on Mac",
          S.appleChangeWallpaper,
          COMPARISONS_CHECKED_ISO
        ),
        sourceItem(
          "Apple Support: Wallpaper settings on Mac",
          S.appleWallpaperSettings,
          COMPARISONS_CHECKED_ISO
        ),
      ],
    },
    { type: "p", text: MACWALL_FACTS_NOTE },
  ],
  faq: [
    {
      question: "Is Dynamic Wallpaper Club free?",
      answer:
        "Yes. The site is free and is supported by ads. Its Dynamic Wallpaper Creator is free too.",
    },
    {
      question: "Is Dynamic Wallpaper Club an app?",
      answer:
        "No. It is a website. You download or create wallpapers there, and macOS displays them through System Settings > Wallpaper.",
    },
    {
      question:
        "What is the difference between a dynamic and a live wallpaper?",
      answer:
        "A dynamic wallpaper is a set of still images that macOS switches between by time of day or the sun's position. A live wallpaper is a looping video that moves all the time. Dynamic wallpapers use less energy; live wallpapers show motion.",
    },
    {
      question:
        "Can MacWall play dynamic wallpapers from Dynamic Wallpaper Club?",
      answer:
        "MacWall can import a HEIC picture as a still loop. To keep the original Dynamic Wallpaper timing, use System Settings > Wallpaper.",
    },
    {
      question: "Who runs Dynamic Wallpaper Club?",
      answer:
        "The site's imprint page names its operator. MacWall is an independent Mac app and is not affiliated with it.",
    },
  ],
}))

// ---------------------------------------------------------------------------
// /alternatives/iwallpaper
// ---------------------------------------------------------------------------

/** iWallpaper's one in-app purchase on the US Mac App Store. */
const IWALLPAPER_UNLOCK_CENTS = 499

export const iwallpaperAlternativePage = salePricedPage((price) => ({
  slug: "iwallpaper",
  pathname: "/alternatives/iwallpaper",
  title: "iWallpaper for Mac vs MacWall: Price and Features",
  headline: "iWallpaper vs MacWall",
  description:
    "iWallpaper vs MacWall on Mac: price, watermark, macOS versions, multiple monitors and the Lock Screen compared from the App Store listing, with sources.",
  keywords: [
    "iwallpaper",
    "iwallpaper mac",
    "iwallpaper live wallpaper",
    "iwallpaper alternative",
    "iwallpaper vs macwall",
    "iwallpaper watermark",
  ],
  publishedAt: "2026-11-06",
  updatedAt: COMPARISONS_RECHECKED_ISO,
  sections: [
    {
      type: "p",
      text: `**iWallpaper and MacWall both play live wallpapers on a Mac; they differ most on price, the macOS versions they support and the Lock Screen.** iWallpaper is a free download on the Mac App Store whose one in-app purchase, Remove watermark, costs $4.99, and it runs on macOS 10.15 Catalina or later, per its [App Store listing](${S.iwallpaper}). MacWall is a direct download for macOS 15 or later with a 3-day trial, then a one-time Pro license (${price.proText} for ${price.proMacs} Macs), and it also plays wallpapers on the Lock Screen and as the screen saver on macOS 26.`,
    },
    {
      type: "table",
      columns: ["", "iWallpaper", "MacWall"],
      rows: [
        ["Developer", "晓栋 周 (as listed on the App Store)", "MacWall"],
        [
          "Price model",
          "Free download; Remove watermark $4.99 (in-app purchase)",
          price.summary,
        ],
        [
          "Where to get it",
          "Mac App Store",
          "Direct download from macwall.app",
        ],
        [
          "Platforms",
          "macOS 10.15+; lists Apple silicon support",
          MACWALL_PLATFORMS,
        ],
        [
          "Lock Screen",
          "Not stated",
          `${MACWALL_LOCK_SCREEN}. Also plays as the Screen Saver`,
        ],
        [
          "Library",
          "Wallpapers shared by its users, ranked by popularity and date; new ones every day, per the listing",
          `Catalog of ${macwallCatalog.liveCountLabel} curated live wallpaper entries, most labeled 4K, in 9 categories`,
        ],
        [
          "Your own videos",
          "You can add your own, shared or private, per its version notes; file formats not stated",
          "MP4, MOV and M4V during the trial or with Pro",
        ],
        [
          "Multiple displays",
          "Separate settings for each monitor; standard, vertical, 21:9 and 32:9 ratios",
          "Different loop per display, or the same on all",
        ],
        [
          "Power",
          "Static when the wallpaper is hidden; static modes on battery and in low power",
          "Pauses behind full-screen apps while it is open; optional Pause on battery and Lower quality on battery",
        ],
        [
          "Account",
          "Uses iCloud (CloudKit); no separate login",
          "None; the trial asks for an email",
        ],
        [
          "Latest version",
          "1.1.3, June 12, 2025",
          `${macwall.currentVersion}, ${macwall.currentVersionReleasedLabel}`,
        ],
      ],
      caption: `iWallpaper facts from its US Mac App Store listing, accessed ${RECHECKED}.`,
    },
    { type: "h2", text: "Pick iWallpaper if" },
    {
      type: "ul",
      items: [
        "You are on macOS 10.15 Catalina to macOS 14 Sonoma; MacWall needs macOS 15.",
        price.proCurrentCents > IWALLPAPER_UNLOCK_CENTS
          ? `You want a lower one-time cost: $4.99 removes iWallpaper's watermark, against ${price.proText} for MacWall Pro.`
          : "You want to try an app before you pay, and a watermark is fine until then.",
        "You use a vertical or 32:9 super-ultrawide monitor; its listing names both ratios.",
        "You prefer to buy through the Mac App Store and sign in with iCloud only.",
        "You want wallpapers other people share, with new ones every day.",
      ],
    },
    { type: "h2", text: "Pick MacWall if" },
    {
      type: "ul",
      items: [
        `You want a live Lock Screen and screen saver on ${macwallLockScreenMacOSVersion} or later; iWallpaper's listing doesn't mention the Lock Screen. See [live video screen savers](/screen-saver-mac).`,
        "You want a curated catalog you can preview on the web first: the [MacWall gallery](/wallpapers) shows every loop by category.",
        "You want to import your own MP4, MOV and M4V clips; iWallpaper's listing doesn't say which formats it takes.",
        `You want one license for up to ${price.proMacs} Macs, Bend on an Apple silicon MacBook, music scenes with synced lyrics, or Playlists by time of day.`,
        `Recent updates matter to you: MacWall ${macwall.currentVersion} shipped on ${macwall.currentVersionReleasedLabel}, while iWallpaper's latest listed version, 1.1.3, is from June 12, 2025.`,
      ],
    },
    { type: "h2", text: "What the $4.99 watermark removal covers" },
    {
      type: "p",
      text: `iWallpaper's wallpapers carry a watermark until you pay. [Its listing](${S.iwallpaper}) has one in-app purchase, Remove watermark at $4.99, and says you buy once and unlock all wallpapers. A user review from July 2022 on the same page says the fee applied to each wallpaper. Read the purchase screen before you confirm.`,
    },
    { type: "h2", text: "iWallpaper is not Wallpaper Engine" },
    {
      type: "p",
      text: `The App Store subtitle reads “wallpaper engine”, but iWallpaper is a separate app by a different developer. Wallpaper Engine itself runs on Windows and Android, and its makers have [no immediate plans for other platforms](${S.wallpaperEngineHelpMac}). If you own its wallpapers, see [the Mac options for Wallpaper Engine](/alternatives/wallpaper-engine).`,
    },
    { type: "h2", text: "Performance" },
    {
      type: "p",
      text: "Both apps say they stop the wallpaper when you can't see it: iWallpaper's listing describes an occlusion check that keeps a hidden wallpaper static, and MacWall, while it is open, pauses behind full-screen apps. Neither of us publishes an independent test, so compare them in Activity Monitor on your own Mac; the [performance guide](/docs/performance-and-battery) shows how.",
    },
    {
      type: "p",
      text: "More comparisons: [MacWall vs Backdrop](/alternatives/macwall-vs-backdrop), [MacWall vs Wallspace](/alternatives/macwall-vs-wallspace), [MacWall vs Wallper](/alternatives/macwall-vs-wallper) and [the best live wallpaper apps for Mac](/compare#live-wallpaper-apps).",
    },
    { type: "h2", text: "Sources" },
    {
      type: "ul",
      items: [
        sourceItem("iWallpaper on the Mac App Store", S.iwallpaper),
        sourceItem(
          "Wallpaper Engine help: Linux or macOS",
          S.wallpaperEngineHelpMac
        ),
      ],
    },
    { type: "p", text: MACWALL_FACTS_NOTE },
  ],
  faq: [
    {
      question: "Is iWallpaper free?",
      answer:
        "iWallpaper is free to download. Its one in-app purchase on the US Mac App Store, Remove watermark, is $4.99. Until you buy it, wallpapers show a watermark.",
    },
    {
      question: "Does iWallpaper work on the Lock Screen?",
      answer:
        "Its App Store listing doesn't say. MacWall plays live wallpapers on the Lock Screen and as the screen saver on macOS 26 Tahoe or later.",
    },
    {
      question: "What macOS does iWallpaper need?",
      answer:
        "macOS 10.15 Catalina or later, per its App Store listing. MacWall needs macOS 15 Sequoia or later.",
    },
    {
      question: "Is iWallpaper the same as Wallpaper Engine?",
      answer:
        "No. iWallpaper is a separate Mac App Store app from a different developer, although its App Store subtitle uses the words. Wallpaper Engine runs on Windows and Android and has no Mac version.",
    },
    {
      question: "Is MacWall affiliated with iWallpaper?",
      answer:
        "No. MacWall is an independent Mac app and is not affiliated with iWallpaper or its developer.",
    },
  ],
}))

// ---------------------------------------------------------------------------
// /compare index
// ---------------------------------------------------------------------------

export type MacWallpaperAppType =
  "Live video" | "Static photos" | "Time of day" | "Website" | "Windows only"

/** One row of the /compare table. Every non-MacWall figure comes from `siteUrl`. */
export type MacWallpaperAppEntry = {
  name: string
  type: MacWallpaperAppType
  developer: string
  priceModel: string
  platforms: string
  /** Our comparison page, when one exists. */
  comparePath?: string
  /** The developer's site or store listing (also the price source). */
  siteUrl: string
  sourceLabel: string
  /** When `siteUrl` was read; COMPARISONS_RECHECKED_ISO unless set. */
  accessedIso?: string
}

/** Every app on /compare, with MacWall's price as checkout charges it at `now`. */
export function macWallpaperApps(
  price: MacwallPriceFacts = macwallPriceFacts()
): MacWallpaperAppEntry[] {
  return [
    {
      name: "MacWall",
      type: "Live video",
      developer: "MacWall",
      priceModel: price.summary,
      platforms: `${MACWALL_PLATFORMS}; Lock Screen video on macOS 26+`,
      siteUrl: "/pricing",
      sourceLabel: "MacWall pricing",
    },
    {
      name: "Backdrop",
      type: "Live video",
      developer: "Cindori AB",
      priceModel:
        "Free version with a watermark; $1.99/month, $14.99/year or $29.99 lifetime",
      platforms: "macOS 15+, Apple silicon only",
      comparePath: macwallVsBackdropPage.pathname,
      siteUrl: S.backdrop,
      sourceLabel: "Backdrop by Cindori",
    },
    {
      name: "Wallspace",
      type: "Live video",
      developer: "Tangent Labs LLP",
      priceModel: "Free plan; Pro $12.99 one-time for one Mac",
      platforms: "macOS 15+ (Lock Screen needs macOS 26)",
      comparePath: macwallVsWallspacePage.pathname,
      siteUrl: S.wallspace,
      sourceLabel: "Wallspace",
    },
    {
      name: "iWallpaper",
      type: "Live video",
      developer: "晓栋 周",
      priceModel: "Free; Remove watermark $4.99 (in-app purchase)",
      platforms: "macOS 10.15+",
      comparePath: "/alternatives/iwallpaper",
      siteUrl: S.iwallpaper,
      sourceLabel: "iWallpaper on the Mac App Store",
    },
    {
      name: "Wallper",
      type: "Live video",
      developer: "Sandimax LLC",
      priceModel: "7-day free trial; Pro $14.99 one-time for 3 Macs",
      platforms: "macOS 14.6+ (Intel and Apple silicon)",
      comparePath: macwallVsWallperPage.pathname,
      siteUrl: S.wallper,
      sourceLabel: "Wallper",
    },
    {
      name: "Wallux",
      type: "Live video",
      developer: "Not stated",
      priceModel: "7-day free trial, then $2.99/month or $9.99 lifetime",
      platforms: "macOS 15+ (Lock Screen needs macOS 26)",
      siteUrl: S.wallux,
      sourceLabel: "Wallux",
    },
    {
      name: "Hanami - 6000+ Live Wallpapers",
      type: "Live video",
      developer: "豪 文 (WHBALZAC Inc)",
      priceModel:
        "Free with in-app purchases: $0.99/week, $1.99/month, $4.99 for 6 months, $7.99/year; lifetime upgrade $3.99 or $4.99",
      platforms: "macOS 13+",
      siteUrl: S.hanami,
      sourceLabel: "Hanami on the Mac App Store",
    },
    {
      name: "4K Live Wallpaper",
      type: "Live video",
      developer: "Hao Wen",
      priceModel:
        "Free with in-app purchases: $1.99/month, $8.99 for 6 months, $12.99/year, $29.99 lifetime",
      platforms: "macOS 13+",
      siteUrl: S.fourKLive,
      sourceLabel: "4K Live Wallpaper on the Mac App Store",
    },
    {
      name: "Live Wallpaper Engine HD",
      type: "Live video",
      developer: "Voros Innovation & Business Services Pty Ltd",
      priceModel:
        "Free with in-app purchases from $3.99 to $5.99, including a $5.99 unlock that removes ads",
      platforms: "macOS 10.13+",
      siteUrl: S.liveWallpaperEngineHd,
      sourceLabel: "Live Wallpaper Engine HD on the Mac App Store",
    },
    {
      name: "Paper - 4k Live Wallpapers",
      type: "Live video",
      developer: "凌云 张",
      priceModel: "$7.99 upfront",
      platforms: "macOS 12+",
      siteUrl: S.paper,
      sourceLabel: "Paper on the Mac App Store",
    },
    {
      name: "Dynamic Wallpaper Studio",
      type: "Live video",
      developer: "Aesthetic Apps & Widgets srl",
      priceModel: "Free with in-app purchases: $2.99/week or $29.99/year",
      platforms: "macOS 12+",
      siteUrl: S.dynamicWallpaperStudio,
      sourceLabel: "Dynamic Wallpaper Studio on the Mac App Store",
    },
    {
      name: "Wallnetic: Live Wallpaper 4K",
      type: "Live video",
      developer: "TSQUARE BILISIM REKLAM SANAYI VE TICARET LIMITED SIRKETI",
      priceModel: "Free; no in-app purchases listed",
      platforms: "macOS 13+",
      siteUrl: S.wallnetic,
      sourceLabel: "Wallnetic on the Mac App Store",
    },
    {
      name: "LiveWall Wallpaper for Mac",
      type: "Live video",
      developer: "DiscoRoflan",
      priceModel:
        "$5.99 one-time on Steam; plays Wallpaper Engine wallpapers you import",
      platforms: "macOS 14+ (Intel and Apple silicon)",
      comparePath: wallpaperEngineAlternativePage.pathname,
      siteUrl: S.liveWall,
      sourceLabel: "LiveWall Wallpaper for Mac on Steam",
    },
    {
      name: "WallpaperMachine",
      type: "Live video",
      developer: "MMFoundation",
      priceModel:
        "Free, open source (GPL-3.0); Workshop downloads need a Steam account that owns Wallpaper Engine",
      platforms: "macOS 15+, Apple silicon only",
      comparePath: wallpaperEngineAlternativePage.pathname,
      siteUrl: S.wallpaperMachine,
      sourceLabel: "WallpaperMachine on GitHub",
    },
    {
      name: "Muro",
      type: "Live video",
      developer: "MrRockySL",
      priceModel:
        "Free, no paid tier; source available (PolyForm Shield 1.0.0), not open source",
      platforms:
        "macOS 14+ (Intel and Apple silicon; Lock Screen needs macOS 26)",
      siteUrl: S.muro,
      sourceLabel: "Muro on GitHub",
    },
    {
      name: "Phosphene",
      type: "Live video",
      developer: "kageroumado",
      priceModel: "Free, open source (MIT); plays your own videos",
      platforms: "macOS 26+ (Intel and Apple silicon)",
      siteUrl: S.phosphene,
      sourceLabel: "Phosphene on GitHub",
    },
    {
      name: "Aerial 4",
      type: "Live video",
      developer: "Guillaume Louel",
      priceModel: "Free, open source (MIT)",
      platforms:
        "macOS 26+ (Intel and Apple silicon); on macOS 15, version 4.0.16 has the screen saver but no live wallpaper",
      siteUrl: S.aerial,
      sourceLabel: "Aerial on GitHub",
    },
    {
      name: "Irvue",
      type: "Static photos",
      developer: "Igor Savelev",
      priceModel:
        "Free; optional subscriptions listed at $0.69/month or $7.00/year",
      platforms: "macOS 14+",
      siteUrl: S.irvue,
      sourceLabel: "Irvue on the Mac App Store",
    },
    {
      name: "Unsplash Wallpapers",
      type: "Static photos",
      developer: "Unsplash Inc",
      priceModel: "Free; no in-app purchases listed",
      platforms: "macOS 13+",
      siteUrl: S.unsplashWallpapers,
      sourceLabel: "Unsplash Wallpapers on the Mac App Store",
    },
    {
      name: "24 Hour Wallpaper",
      type: "Time of day",
      developer: "Jetson Creative LLC",
      priceModel:
        "Free with in-app purchases: all wallpapers $29.99 or $69.99 lifetime, single wallpapers $2.49; 14-day free trial. Also on Setapp",
      platforms: "macOS 15+",
      comparePath: twentyFourHourWallpaperPage.pathname,
      siteUrl: S.twentyFourHour,
      sourceLabel: "24 Hour Wallpaper on the Mac App Store",
    },
    {
      name: "Dynamic Wallpaper Club",
      type: "Time of day",
      developer: "Not named on the home page",
      priceModel: "Free website (ads)",
      platforms: "Web; makes macOS dynamic wallpapers",
      comparePath: dynamicWallpaperClubPage.pathname,
      siteUrl: S.dynamicWallpaperClub,
      sourceLabel: "Dynamic Wallpaper Club",
      accessedIso: COMPARISONS_CHECKED_ISO,
    },
    {
      name: "Plash",
      type: "Website",
      developer: "Sindre Sorhus",
      priceModel: "Free; no in-app purchases listed",
      platforms: "macOS 26.4+ (App Store version)",
      comparePath: plashAlternativePage.pathname,
      siteUrl: S.plashAppStore,
      sourceLabel: "Plash on the Mac App Store",
    },
    {
      name: "Wallpaper Engine",
      type: "Windows only",
      developer: "Wallpaper Engine Team",
      priceModel: "$4.99 one-time on Steam",
      platforms: "Windows 10 and 11; Android companion app. No Mac version",
      comparePath: wallpaperEngineAlternativePage.pathname,
      siteUrl: S.wallpaperEngineSteam,
      sourceLabel: "Wallpaper Engine on Steam",
    },
    {
      name: "Lively Wallpaper",
      type: "Windows only",
      developer: "rocksdanister (lively-community on GitHub)",
      priceModel: "Free, open source (GPL-3.0)",
      platforms: "Windows 10 (1903+) and 11; no Mac version",
      comparePath: livelyWallpaperMacPage.pathname,
      siteUrl: S.lively,
      sourceLabel: "Lively Wallpaper on GitHub",
    },
  ]
}

/** Every comparison or alternative page, in the order the /compare hub lists them. */
export const comparisonPages: readonly SeoContentPage[] = [
  wallpaperEngineAlternativePage,
  macwallVsBackdropPage,
  macwallVsWallspacePage,
  macwallVsWallperPage,
  iwallpaperAlternativePage,
  livelyWallpaperMacPage,
  twentyFourHourWallpaperPage,
  plashAlternativePage,
  dynamicWallpaperClubPage,
]

export const COMPARE_TABLE_COLUMNS = [
  "App",
  "Price model (US)",
  "Type",
  "Platforms",
  "Developer",
  "Details",
] as const

/** Table cell linking to our comparison page, or to the developer's site. */
export function compareDetailsCell(app: MacWallpaperAppEntry): string {
  if (app.name === "MacWall") return "[Pricing](/pricing)"
  if (app.comparePath) return `[Our comparison](${app.comparePath})`
  const label = app.siteUrl.startsWith("https://apps.apple.com/")
    ? "Mac App Store listing"
    : app.siteUrl.startsWith("https://github.com/")
      ? "GitHub"
      : "Developer site"
  return `[${label}](${app.siteUrl})`
}

/** The app table, shared by the /compare route and its Markdown twin. */
export function compareAppTable(
  apps: readonly MacWallpaperAppEntry[] = macWallpaperApps()
): ContentTableBlock {
  return {
    type: "table",
    columns: [...COMPARE_TABLE_COLUMNS],
    rows: apps.map((app) => [
      app.name === "MacWall" ? "**MacWall**" : app.name,
      app.priceModel,
      app.type,
      app.platforms,
      app.developer,
      compareDetailsCell(app),
    ]),
    caption: `Regular US prices as listed on each developer's site, the US Mac App Store, Steam or GitHub, read on ${RECHECKED}. Dynamic Wallpaper Club was last read on ${CHECKED}. Wallspace Pro, Wallpaper Engine and LiveWall were discounted on ${RECHECKED}. Some sites show local prices by region.`,
  }
}

const APP_COUNT = macWallpaperApps().length
const LIVE_COUNT = macWallpaperApps().filter(
  (app) => app.type === "Live video"
).length

/** Sections before the app table (the /compare route renders the table itself). */
export const compareIntroSections: ContentBlock[] = [
  {
    type: "p",
    text: `**For a moving wallpaper on a Mac, pick Wallspace if you want a free app, MacWall if you want one payment that covers three Macs, and Muro if your Mac still runs macOS 14.** We make MacWall and haven't tested the other apps. These picks rest on what each developer states, read on ${RECHECKED}.`,
  },
  {
    type: "ul",
    items: [
      "**Free, with a large library**: Wallspace. Its free plan has no time limit, watermark or download cap. Lock Screen video and your own videos need Pro.",
      "**Free Lock Screen video**: Muro, on macOS 26 or later. It has no paid tier. It isn't signed through Apple's developer program, so macOS blocks the first launch until you allow it. Phosphene and Aerial 4 play on the Lock Screen for free too.",
      `**One payment, several Macs**: MacWall. The base license covers ${macwall.maxLicensedMacs} Macs, on Apple silicon or Intel. There is no free plan after the 3-day trial.`,
      "**An Intel Mac on macOS 14**: Muro. On macOS 10.15 to 13, look at iWallpaper.",
      "**Your own videos in System Settings**: Phosphene, free on macOS 26 or later. They keep playing after you quit the app.",
      "**Live wallpaper, synced lyrics and a notch panel in one app**: MacWall.",
      "**Wallpaper Engine wallpapers you own**: [WallpaperMachine](/alternatives/wallpaper-engine), on Apple silicon.",
      "**A web page as the wallpaper**: [Plash](/alternatives/plash), free.",
      "**A scene that follows the time of day**: [24 Hour Wallpaper](/alternatives/24-hour-wallpaper).",
    ],
  },
  { type: "h2", text: "All apps at a glance" },
  {
    type: "p",
    text: `${APP_COUNT} apps and tools people use or search for on a Mac, ${LIVE_COUNT} of them for live video. Two, Wallpaper Engine and Lively Wallpaper, don't run on macOS.`,
  },
]

/**
 * The live wallpaper apps on their own, between the app table and "How to
 * choose" (folded in from the old /best-live-wallpaper-mac page): Lock Screen
 * support, library sizes, and where MacWall is stronger and weaker.
 */
export function compareLiveSections(price: MacwallPriceFacts): ContentBlock[] {
  return [
    {
      type: "h2",
      text: "Best live wallpaper apps for Mac",
      id: "live-wallpaper-apps",
    },
    {
      type: "p",
      text: `**Check three things first: your macOS version, whether your Mac is Intel, and whether you want video on the Lock Screen.** Here is how the ${LIVE_COUNT} live video apps compare on each, with what you can use before paying.`,
    },
    {
      type: "table",
      columns: [
        "App",
        "Lowest macOS",
        "Intel Mac",
        "Lock Screen or screen saver",
        "Free use and watermark",
      ],
      rows: [
        [
          "**MacWall**",
          "macOS 15",
          "Yes",
          `Video on the Lock Screen and Screen Saver, macOS 26+. Intel Macs need System Wallpaper playback`,
          "3-day trial, then Pro",
        ],
        [
          "Backdrop",
          "macOS 15",
          "No. Intel Macs can keep Backdrop 2",
          "Lock Screen video",
          "Free version; watermark until you buy",
        ],
        [
          "Wallspace",
          "macOS 15",
          "Not stated",
          "Lock Screen with Pro, macOS 26+",
          "Free plan; no watermark, time limit or download cap",
        ],
        [
          "Wallper",
          "macOS 14.6",
          "Yes",
          "Lock Screen video and screen saver, macOS 26+",
          "7-day trial, then it locks",
        ],
        [
          "iWallpaper",
          "macOS 10.15",
          "Yes",
          "Not stated",
          "Free with a watermark; $4.99 removes it",
        ],
        [
          "Wallux",
          "macOS 15",
          "Not stated",
          "Lock Screen video, macOS 26+",
          "7-day trial with up to 3 downloads",
        ],
        [
          "Hanami",
          "macOS 13",
          "Not stated",
          "Can run as the screen saver",
          "Free download; the full library needs Pro",
        ],
        [
          "4K Live Wallpaper",
          "macOS 13",
          "Not stated",
          "Video screen saver for the Lock Screen",
          "Free download; the full library needs Pro",
        ],
        [
          "Live Wallpaper Engine HD",
          "macOS 10.13",
          "Yes",
          "Screensaver mode",
          "Free with ads; $5.99 removes them",
        ],
        [
          "Paper",
          "macOS 12",
          "Not stated",
          "Not stated",
          "None; $7.99 upfront",
        ],
        [
          "Dynamic Wallpaper Studio",
          "macOS 12",
          "Not stated",
          "Not stated",
          "Free download; premium features by subscription",
        ],
        [
          "Wallnetic",
          "macOS 13",
          "Yes",
          "A still frame of the video",
          "Free; no watermark mentioned",
        ],
        [
          "LiveWall",
          "macOS 14",
          "Yes",
          "Not stated",
          "None listed; $5.99 on Steam",
        ],
        [
          "WallpaperMachine",
          "macOS 15",
          "No, Apple silicon only",
          "Both experimental; the Lock Screen needs macOS 26",
          "Free and open source",
        ],
        [
          "Muro",
          "macOS 14",
          "Yes",
          "Lock Screen video and screen saver, macOS 26+",
          "Free, every feature; no account",
        ],
        [
          "Phosphene",
          "macOS 26",
          "Yes",
          "Lock Screen video",
          "Free and open source",
        ],
        [
          "Aerial 4",
          "macOS 26",
          "Yes",
          "Lock Screen video and screen saver",
          "Free and open source",
        ],
      ],
      caption: `As listed on each developer's site, GitHub or the US Mac App Store, read on ${RECHECKED}. That day's latest releases were Muro 6.4, Phosphene 1.13.1 and Aerial 4.2.1. “Not stated” means the source page does not say. iWallpaper and Live Wallpaper Engine HD count as Intel apps because macOS 10.15 and earlier only ran on Intel Macs.`,
    },
    {
      type: "h2",
      text: "Price, Macs per license and refunds",
      id: "macs-and-refunds",
    },
    {
      type: "p",
      text: "Five of the paid apps are sold on the developer's own site. A low price for one Mac can cost more once you own two, so check the license before the price.",
    },
    {
      type: "table",
      columns: [
        "App",
        "One-time price",
        "Macs per license",
        "Monthly or yearly plan",
        "Refund",
      ],
      rows: [
        [
          "**MacWall**",
          price.proText,
          `${price.proMacs}, or up to ${price.maxMacs} at a higher price`,
          "None",
          `[${macwall.refundWindowDays} days](/legal/refund), also after you activate`,
        ],
        [
          "Backdrop",
          "$29.99",
          "3",
          "$1.99 a month or $14.99 a year",
          `[14 days](${S.backdropStore}), only before you activate the license`,
        ],
        [
          "Wallspace",
          "$12.99",
          "1; packs of 2, 3 or 5 cost more",
          "None",
          `[5 days](${S.wallspacePricing})`,
        ],
        [
          "Wallper",
          "$14.99, or $24.99 for Pro+",
          "3, or 5 with Pro+",
          "None for personal use",
          `[14 days](${S.wallperPricing})`,
        ],
        [
          "Wallux",
          "$9.99",
          "Shown at checkout: 1, 2, 3 or 5",
          "$2.99 a month",
          `[7 days](${S.walluxTerms})`,
        ],
      ],
      caption: `Regular US prices and terms on each developer's site, read on ${RECHECKED}, when Wallspace Pro was discounted. Apps from the Mac App Store follow [Apple's refund process](${S.appleRefunds}).`,
    },
    {
      type: "h2",
      text: "Which app runs on your version of macOS",
      id: "older-macos",
    },
    {
      type: "p",
      text: `MacWall can't help below macOS 15, so an older Mac needs one of the other apps here. MacWall runs on ${macwallSupportedMacOS.label}. macOS 27 itself needs an Apple silicon Mac, per [Apple's list](${S.appleGoldenGateMacs}), so an Intel Mac stops at macOS 26.`,
    },
    {
      type: "table",
      columns: ["Your macOS", "Live video apps that start at this version"],
      rows: [
        ["macOS 10.13 or 10.14", "Live Wallpaper Engine HD"],
        ["macOS 10.15 or 11", "iWallpaper"],
        ["macOS 12", "Paper, Dynamic Wallpaper Studio"],
        ["macOS 13", "Hanami, 4K Live Wallpaper, Wallnetic"],
        ["macOS 14", "Muro, LiveWall, and Wallper from 14.6"],
        [
          "macOS 15",
          "MacWall, Wallspace, Wallux; on Apple silicon also Backdrop and WallpaperMachine",
        ],
        ["macOS 26", "Phosphene, Aerial 4"],
      ],
      caption:
        "These are minimums, so an app also covers the versions after it. Choose Apple menu > About This Mac to see yours.",
    },
    {
      type: "h2",
      text: "Live wallpaper, lyrics and a notch panel in one app",
      id: "what-macwall-includes",
    },
    {
      type: "p",
      text: `One MacWall license, ${price.proText} for ${price.proMacs} Macs, includes all of these. Each has its own limit:`,
    },
    {
      type: "ul",
      items: [
        "**Live wallpaper on the desktop**: macOS 15 or later, Intel or Apple silicon, with a different loop on each display if you like.",
        `**Live Lock Screen and [Screen Saver](/screen-saver-mac)**: ${macwallLockScreenMacOSVersion} or later. Intel Macs need System Wallpaper playback.`,
        "**Music and synced lyrics**: eight scenes and 21 lyric styles, on macOS 15 or later. Lyrics follow Apple Music and Spotify; the scenes also follow other apps that report what they play to macOS. Not every song has synced lyrics.",
        "**[Notch Hub](/blog/macbook-notch-external-monitor)**: a player, file shelf, calendar, timer and more at the notch, or in a floating pill on a display without one. macOS 15 or later; it is off until you turn it on.",
        "**[Bend](/bend)**: the top of the screen frosts and dims as you close the lid. Apple silicon MacBooks only.",
        `**[Wallpaper rotation](/blog/schedule-wallpaper-mac)**. ${macwallRotation.summary}`,
      ],
    },
    {
      type: "p",
      text: "If you want only one of the three, a dedicated app may suit you better. Muro, for example, shows a song's words on the desktop at no cost.",
    },
    { type: "h2", text: "Library sizes, as each developer states them" },
    {
      type: "ul",
      items: [
        "**Hanami**: 6,000+ live wallpapers.",
        "**Wallspace**: 5,000+ curated wallpapers.",
        "**Dynamic Wallpaper Studio** and **4K Live Wallpaper**: 5,000+ each, plus 700+ exclusive ones.",
        "**Paper**: 4,000+ wallpapers.",
        "**Wallper**: 3,300+ wallpapers.",
        `**MacWall**: a catalog of ${macwallCatalog.liveCountLabel} curated live wallpaper entries, most labeled 4K.`,
        "**Muro**: 1,029 live wallpapers.",
        "**Backdrop**: “thousands of community-created live wallpapers”.",
        "**iWallpaper**: wallpapers shared by its users, new ones every day; no total stated.",
        "**Phosphene**: no library; it plays videos you add.",
      ],
    },
    { type: "h2", text: "Where MacWall is weaker" },
    {
      type: "ul",
      items: [
        "There is no free version: when the 3-day trial ends, the whole app needs Pro. Wallper and Wallux give you 7 days.",
        "Muro lists Lock Screen video, your own videos, playlists and song lyrics at no cost. MacWall charges for all of them after the trial.",
        "It needs macOS 15 Sequoia or later, while ten apps above run on something older.",
        macwallTrial.imports,
        "Its library is smaller than the figures Hanami, Dynamic Wallpaper Studio, 4K Live Wallpaper, Wallspace, Paper, Backdrop and Wallper publish.",
        "MacWall shows the time, weather and timers in the Notch Hub. It has no interactive clock widget built into the wallpaper.",
        "It can't open Wallpaper Engine projects. WallpaperMachine and LiveWall play web, video and scene wallpapers, Phosphene turns video and scene wallpapers into loops, with limits, and Wallux lists imports in beta.",
      ],
    },
    {
      type: "p",
      text: "Whichever app you try, open Activity Monitor next to it. Some developers publish their own CPU figures (Backdrop says 3% in Activity Monitor on a 10-core M1 Max, which it counts as 0.3% of the whole system; Wallux says about 0.2% when idle and Wallspace under 2%), but none of these, ours included, is an independent test. [How to test a live wallpaper app](/blog/choosing-live-wallpaper-app-mac) has a five-step check, and you can browse the [MacWall catalog](/wallpapers) before you download.",
    },
  ]
}

/** Sections after the app table. */
export const compareOutroSections: ContentBlock[] = [
  { type: "h2", text: "How to choose" },
  {
    type: "ul",
    items: [
      "**Pay once for a video catalog**: MacWall, Wallspace Pro ($12.99 for one Mac), Wallper (from $14.99), Paper ($7.99 upfront), iWallpaper's $4.99 watermark removal, or Hanami's lifetime upgrade ($3.99 or $4.99).",
      "**Use it free for as long as you like**: Muro, Wallspace's free plan, Wallnetic, Phosphene, Aerial 4 or WallpaperMachine. [More open-source apps](/blog/open-source-live-wallpaper-mac) are compared by license. Backdrop and iWallpaper are free to download and show a watermark until you pay.",
      "**Pay by the month or week**: Backdrop ($1.99/month), 4K Live Wallpaper ($1.99/month), Wallux ($2.99/month), Hanami (from $0.99/week) and Dynamic Wallpaper Studio ($2.99/week). MacWall has no monthly plan.",
      "**A new still photo on a schedule**: Unsplash Wallpapers (free) or Irvue (free, with optional subscriptions).",
      "**Apple's aerial videos with more control**: Aerial 4 plays them as a screen saver and wallpaper, with a clock or weather on top.",
      "**Clocks, weather or interactive effects**: Live Wallpaper Engine HD lists clock and weather widgets, WallpaperMachine clocks, calendars and countdowns, Wallnetic a desktop clock, Muro wallpapers that follow the pointer, and Wallux desktop pets. See [interactive wallpapers on a Mac](/blog/interactive-wallpaper-mac).",
      "**A website as wallpaper**: [Plash](/alternatives/plash); its App Store version needs macOS 26.4.",
      "**A wallpaper that follows the time of day**: [24 Hour Wallpaper](/alternatives/24-hour-wallpaper), [Dynamic Wallpaper Club](/alternatives/dynamic-wallpaper-club), or Apple's built-in dynamic wallpapers.",
      "**Coming from Windows**: [Wallpaper Engine](/alternatives/wallpaper-engine) and [Lively](/alternatives/lively-wallpaper-mac) have no Mac version. If you own Wallpaper Engine, WallpaperMachine plays many of its wallpapers on Apple silicon Macs, and LiveWall lists Intel Macs too.",
    ],
  },
]

/** The Sources list: one entry per competitor URL. */
export function compareSourcesSections(
  apps: readonly MacWallpaperAppEntry[] = macWallpaperApps()
): ContentBlock[] {
  return [
    { type: "h2", text: "Sources" },
    {
      type: "ul",
      items: [
        ...apps
          .filter((app) => app.name !== "MacWall")
          .map((app) =>
            sourceItem(app.sourceLabel, app.siteUrl, app.accessedIso)
          ),
        sourceItem("Backdrop store", S.backdropStore),
        sourceItem("Wallspace pricing", S.wallspacePricing),
        sourceItem("Wallspace comparison", S.wallspaceCompare),
        sourceItem("Wallper pricing", S.wallperPricing),
        sourceItem("Wallper performance", S.wallperPerformance),
        sourceItem("Wallux terms", S.walluxTerms),
        sourceItem("Muro", S.muroSite),
        sourceItem("Aerial FAQ", S.aerialFaq),
        sourceItem("Plash by Sindre Sorhus", S.plashSite),
        sourceItem("Wallpaper Engine official site", S.wallpaperEngineSite),
        sourceItem(
          "Apple Support: Macs that run macOS 27",
          S.appleGoldenGateMacs
        ),
        sourceItem("Apple Support: Request a refund", S.appleRefunds),
      ],
    },
    { type: "p", text: MACWALL_FACTS_NOTE },
  ]
}

export const compareIndexPage = salePricedPage((price) => {
  const apps = macWallpaperApps(price)
  return {
    slug: "compare",
    pathname: "/compare",
    title: `Best Mac Wallpaper Apps in ${comparisonTitleYear(COMPARE_CHECKED_ISO)}: ${apps.length} Compared`,
    headline: "Best Mac wallpaper apps, compared",
    description: `${apps.length} Mac wallpaper apps side by side: live video, Lock Screen, price, free plans and watermarks, with dated sources and where MacWall is weaker.`,
    keywords: [
      "best live wallpaper app for mac",
      "best live wallpaper mac",
      "live wallpaper app mac",
      "best animated wallpaper mac",
      "best wallpaper app for mac",
      "mac wallpaper app",
      "wallpaper app mac",
      "macbook wallpaper app",
      "wallpaper apps for mac",
      "mac wallpaper apps compared",
    ],
    publishedAt: "2026-10-27",
    updatedAt: COMPARE_CHECKED_ISO,
    sections: [
      ...compareIntroSections,
      compareAppTable(apps),
      ...compareLiveSections(price),
      ...compareOutroSections,
      { type: "h2", text: "Our comparison pages" },
      {
        type: "ul",
        items: comparisonPages.map(
          (page) => `[${page.headline}](${page.pathname}): ${page.description}`
        ),
      },
      ...compareSourcesSections(apps),
    ],
    faq: [
      {
        question: "What is the best live wallpaper app for Mac?",
        answer:
          "It depends on what you need. Wallspace has a free plan with no time limit or watermark. Muro is free with no paid tier and runs on macOS 14. MacWall and Wallper are paid once and cover three Macs, on Intel or Apple silicon.",
      },
      {
        question: "Is there a free live wallpaper app for Mac?",
        answer:
          "Yes. Muro, Phosphene, Aerial 4, Wallnetic and WallpaperMachine are free, and Wallspace has a free plan. Backdrop and iWallpaper are free to download and show a watermark until you pay. MacWall is free to try for 3 days, then the whole app needs a one-time Pro license.",
      },
      {
        question: "How many Macs does one license cover?",
        answer: `MacWall's base license covers ${price.proMacs} Macs and one license can be bought for up to ${price.maxMacs}. Backdrop and Wallper Pro cover 3, Wallper Pro+ covers 5, and Wallspace Pro covers 1. Wallux shows the number of Macs when you buy: 1, 2, 3 or 5.`,
      },
      {
        question:
          "Which Mac app has live wallpapers, synced lyrics and a notch panel?",
        answer:
          "MacWall includes all three in one license. The wallpapers, lyrics and Notch Hub work on macOS 15 or later, and Lock Screen video needs macOS 26 or later. If you need only one of them, a dedicated app may suit you better.",
      },
      {
        question: "Which live wallpaper apps work on an Intel Mac?",
        answer:
          "MacWall, Wallper, Muro, LiveWall, Wallnetic, Phosphene and Aerial 4 all state Intel support. Backdrop 3 and WallpaperMachine need Apple silicon. Wallspace and Wallux don't say on the pages we read. An Intel Mac can't run macOS 27.",
      },
      {
        question: "Which apps work on older versions of macOS?",
        answer:
          "Live Wallpaper Engine HD lists macOS 10.13 and iWallpaper macOS 10.15. Paper and Dynamic Wallpaper Studio start at macOS 12, Hanami, 4K Live Wallpaper and Wallnetic at macOS 13, Muro and LiveWall at macOS 14, and Wallper at macOS 14.6. MacWall, Backdrop, Wallspace, Wallux and WallpaperMachine need macOS 15.",
      },
      {
        question: "Do live wallpapers slow down a Mac?",
        answer:
          "A native app that decodes video in hardware uses far less CPU than software decoding, and most of these apps pause behind full-screen windows. The cost still depends on the video's resolution and frame rate and on how many displays play it, so check Activity Monitor on your own Mac.",
      },
      {
        question: "Do Wallpaper Engine or Lively Wallpaper run on Mac?",
        answer:
          "No. Wallpaper Engine's Steam page lists Windows 10 and 11 only, and Lively Wallpaper's README describes a Windows app. WallpaperMachine, a separate open-source app, plays many Wallpaper Engine wallpapers on Apple silicon Macs; otherwise use a native Mac app.",
      },
      {
        question: "How were these prices checked?",
        answer: `We read each developer's page, Mac App Store listing, Steam page or GitHub README on ${RECHECKED}, using regular US prices. Dynamic Wallpaper Club is the exception: we last read it on ${CHECKED}. We did not install or test the other apps. Prices change and some stores show local prices, so follow the source link before you buy.`,
      },
    ],
  }
})
