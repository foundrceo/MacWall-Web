import {
  macwall,
  macwallCatalog,
  macwallImportFormatsLabel,
  macwallImportFormatsOrLabel,
  macwallLockScreenMacOSVersion,
  macwallSocialProof,
  macwallMinimumMacOSRequirementOrLater,
} from "@/lib/macwall-site"
import {
  categoryHubIntro,
  categoryHubSections,
  categorySeoFor,
} from "@/lib/seo/category-seo"
import {
  COMPARISONS_CHECKED_ISO,
  COMPARISONS_RECHECKED_ISO,
  COMPARISON_SOURCES,
  MACWALL_FACTS_NOTE,
  MACWALL_PLATFORMS,
  accessedLabel,
  comparisonTitleYear,
  salePricedPage,
  sourceItem,
} from "@/lib/seo/comparison-facts"
import { LICENSE_OFFERS } from "@/lib/license/offers.shared"
import { maxExtraSeats } from "@/lib/pricing/mac-seats"
import type { SeoContentPage } from "@/lib/content/types"

const S = COMPARISON_SOURCES
const CHECKED = accessedLabel(COMPARISONS_CHECKED_ISO)
const RECHECKED = accessedLabel(COMPARISONS_RECHECKED_ISO)

/** Macs one Pro license covers; fixed per pack, so FAQs can name it. */
const PRO_MACS = LICENSE_OFFERS.permanent.maxDevices
/** Most Macs one license is sold with (3 + 96 extra). */
const MAX_MACS = PRO_MACS + maxExtraSeats(1)
/** Regular US Pro price in cents, for FAQ comparisons that name no price. */
const PRO_REGULAR_CENTS = LICENSE_OFFERS.permanent.usdCents

export const downloadPage: SeoContentPage = {
  slug: "download",
  pathname: "/download",
  title: "Download MacWall for Mac, Free 24-Hour Trial",
  headline: "Download MacWall for Mac",
  description: `Live wallpapers for macOS 15 or later. Free 24-hour trial with no card, then a one-time Pro license; see pricing for today's price. ${macwallSocialProof.downloadsLine}.`,
  keywords: [
    "macwall download",
    "download live wallpaper mac",
    "mac wallpaper app download",
    "macos wallpaper app",
  ],
  sections: [
    {
      type: "p",
      text: `**MacWall needs macOS 15 Sequoia or later** on an Apple silicon or Intel Mac. A live Lock Screen and Screen Saver need **${macwallLockScreenMacOSVersion} or later**. Check Apple menu → About This Mac before you download. If you are on an older version, see [live wallpapers on macOS Sonoma](/blog/macos-wallpapers#macos-sonoma).`,
    },
    {
      type: "p",
      text: `The download is free and starts with a 24-hour trial of the full catalog: ${macwallCatalog.liveCountLabel} curated live wallpapers, most in 4K. The trial asks for an email address, never a card, and runs once per Mac. After it, a one-time Pro license keeps everything unlocked; see [pricing](/pricing) for today's price. ${macwallSocialProof.downloadsLine}.`,
    },
    { type: "h2", text: "Install in under a minute" },
    {
      type: "ol",
      items: [
        "Click Download below to get the latest DMG.",
        "Open the disk image and drag MacWall to Applications.",
        "Open MacWall from Applications. macOS asks you to confirm an app downloaded from the internet; click Open.",
        "Follow the short setup, then choose **Try Free · 24h** on the last screen, or enter the license key from your purchase email.",
        "Pick a wallpaper and click Set Wallpaper. Your desktop stays as it is until you do.",
      ],
    },
    { type: "h2", text: "Getting started" },
    {
      type: "ul",
      items: [
        "[Install MacWall](/docs/install-macwall): the install steps, your first wallpaper and updates.",
        "[Set a live wallpaper](/docs/set-a-live-wallpaper): from the app or the web gallery, on one display or several.",
        "[Troubleshooting](/docs/troubleshooting): what to try when a wallpaper doesn't appear, freezes on one frame, or the Lock Screen doesn't move.",
        "[License and activation](/docs/license-and-activation): enter your key, and move it to another Mac.",
      ],
    },
    { type: "h2", text: "What you get" },
    {
      type: "ul",
      items: [
        "Curated cloud catalog across 9 categories, with search and filters",
        "A different wallpaper on each display, or the same loop on all of them",
        `Live Lock Screen and Screen Saver on ${macwallLockScreenMacOSVersion} and later`,
        "Hardware-decoded playback that pauses behind full-screen apps",
        "Menu bar control: play, pause, stop, switch",
        "Music scenes with synced lyrics for Apple Music and Spotify, the Notch Hub, and Bend on Apple silicon MacBooks",
        `Import your own ${macwallImportFormatsLabel} clips during the trial or with Pro`,
      ],
    },
    { type: "h2", text: "System requirements" },
    {
      type: "ul",
      items: [
        macwallMinimumMacOSRequirementOrLater,
        `Lock Screen & Screen Saver video: ${macwallLockScreenMacOSVersion} or later`,
        "Apple silicon or Intel Mac",
        "Internet for catalog sync; downloaded wallpapers play offline",
      ],
    },
  ],
  faq: [
    {
      question: "How much does MacWall cost?",
      answer: `The download and the 24-hour trial are free. Pro is one license, paid once, for any number of Macs from ${PRO_MACS} to ${MAX_MACS}, with free updates and no subscription; each extra Mac costs less. The pricing page shows today's price, including any running sale. Every license has a ${macwall.refundWindowDays}-day money-back guarantee.`,
    },
    {
      question: "What happens when the trial ends?",
      answer:
        "You can still browse the catalog, use synced lyrics and open the Notch Hub. Setting wallpapers, playing Lock Screen video and importing files then require Pro. The trial needs no card and ends without a charge.",
    },
    {
      question: "Is MacWall safe to install?",
      answer:
        "MacWall is distributed only from macwall.app as a DMG that is signed and notarized by Apple. macOS shows its standard confirmation the first time you open an app downloaded from the internet. MacWall has no account system and does not need a card for the trial.",
    },
  ],
}

/** Sources for the "why it doesn't run on Mac" section, read on this day. */
const WE_LEARN_READ_ISO = "2026-11-06"
const WE_DOCS_URL = "https://docs.wallpaperengine.io/en/"
const WE_METAL_URL = "https://developer.apple.com/metal/"
const WE_BOOT_CAMP_URL = "https://support.apple.com/en-us/102622"

export const wallpaperEngineAlternativePage = salePricedPage((price) => ({
  slug: "wallpaper-engine",
  pathname: "/alternatives/wallpaper-engine",
  title: `Wallpaper Engine for Mac (${comparisonTitleYear(COMPARISONS_RECHECKED_ISO)}): Every Option`,
  headline:
    "Wallpaper Engine for Mac: every way to get it, and the best alternatives",
  description:
    "Wallpaper Engine has no Mac version. What its developers say, WallpaperMachine, a Windows VM and native Mac alternatives, with dated sources.",
  keywords: [
    "wallpaper engine mac",
    "wallpaper engine for mac",
    "does wallpaper engine work on mac",
    "can you use wallpaper engine on mac",
    "wallpaper engine macbook",
    "wallpaper engine mac alternative",
    "apps like wallpaper engine for mac",
  ],
  publishedAt: "2026-07-13",
  updatedAt: COMPARISONS_RECHECKED_ISO,
  sections: [
    {
      type: "p",
      text: `**Wallpaper Engine has no Mac version.** Its [Steam page](${S.wallpaperEngineSteam}) lists Windows 10 and Windows 11 only, and its [help center](${S.wallpaperEngineHelpMac}) says it is "currently available for Windows and Android", with no immediate plans for other platforms. On a Mac you have three routes: WallpaperMachine, a free open-source app that plays Wallpaper Engine wallpapers; Windows in a virtual machine; or a native Mac live wallpaper app. MacWall is one of those apps and wrote this page, so every outside fact links to its source, read on the date shown. MacWall is not affiliated with Wallpaper Engine.`,
    },
    { type: "h2", text: "Can Wallpaper Engine be used on Mac?" },
    {
      type: "p",
      text: "Not natively. Wallpaper Engine runs only on Windows (the reasons are [below](#why-not-on-mac)), so each way to use it on a Mac works around that:",
    },
    {
      type: "table",
      columns: ["Route", "What you get", "What it needs"],
      rows: [
        [
          "WallpaperMachine (option 1)",
          "Many Wallpaper Engine scene, video and web wallpapers on your Mac desktop",
          "macOS 15+ on Apple silicon, and a Steam account that owns Wallpaper Engine for Workshop downloads",
        ],
        [
          "Windows in a virtual machine (option 2)",
          "Wallpaper Engine itself, on the Windows desktop inside the virtual machine",
          "A virtual machine app, a Windows license and Wallpaper Engine",
        ],
        [
          "A native Mac app (option 3)",
          "Video wallpapers made for macOS, often with the Lock Screen",
          "Nothing from Wallpaper Engine; your own clips carry over as video files",
        ],
      ],
    },
    {
      type: "h2",
      text: "Why Wallpaper Engine doesn't run on Mac",
      id: "why-not-on-mac",
    },
    {
      type: "p",
      text: `Because there is no macOS version to install. Steam's system requirements for Wallpaper Engine list Windows 10 or Windows 11 and DirectX 11 ([Steam](${S.wallpaperEngineSteam})). The developers explain why on their [help page about Linux and Mac OS](${S.wallpaperEngineHelpMac}): Wallpaper Engine is custom software that works closely with each operating system, so a port is a large job with ongoing costs, and with few Steam users on macOS they don't consider it economically viable for now. They say they keep watching Steam's platform statistics. Their mobile companion app is for Android, and the page says iOS doesn't support live wallpapers the way Android does.`,
    },
    {
      type: "p",
      text: "A Mac version also isn't a simple port, for four reasons:",
    },
    {
      type: "ul",
      items: [
        `**Graphics**: scene wallpapers are drawn in real time by Wallpaper Engine's own renderer, which needs DirectX 11, Microsoft's graphics API for Windows. Macs draw 3D graphics through Apple's [Metal](${WE_METAL_URL}), so that renderer would have to be rebuilt, not just recompiled.`,
        "**The wallpaper layer**: Windows and macOS assemble the desktop in different ways. A Mac app has to work with macOS's own wallpaper layer and, for the Lock Screen, with the system wallpaper on macOS 26 and later.",
        "**Application wallpapers**: some wallpapers are Windows programs running in place of the desktop picture. Windows programs don't run on macOS.",
        "**Browsing and editing**: the developers note that a desktop port would need the full Workshop browsing and editing experience, which their Android companion app doesn't have to carry.",
      ],
    },
    {
      type: "table",
      columns: ["Wallpaper type", "What it is", "On a Mac"],
      rows: [
        [
          "**Scene**",
          "A project made in the Wallpaper Engine Editor and drawn in real time",
          "Not in Wallpaper Engine; WallpaperMachine renders many, with varying compatibility",
        ],
        [
          "**Video**",
          "A pre-rendered video file; Workshop uploads are MP4",
          "The video file can play in a Mac video wallpaper app, if you have the right to use it",
        ],
        [
          "**Web**",
          "A page built with HTML, CSS and JavaScript",
          "WallpaperMachine, or a web-page wallpaper app such as [Plash](/alternatives/plash) showing a website instead",
        ],
        [
          "**Application**",
          "A Windows program running as the wallpaper",
          "No. Windows programs don't run on macOS",
        ],
      ],
      caption: `Types from Wallpaper Engine's designer documentation and its Steam page, read ${accessedLabel(WE_LEARN_READ_ISO)}.`,
    },
    { type: "h2", text: "Option 1: WallpaperMachine (free, open source)" },
    {
      type: "p",
      text: `[WallpaperMachine](${S.wallpaperMachine}) is an independent, open-source Mac app (GPL-3.0) from MMFoundation that plays Wallpaper Engine scene, video and web wallpapers on the desktop, with Steam Workshop browsing built in. Its README says it is not affiliated with Wallpaper Engine or Valve and that compatibility varies by wallpaper. It needs macOS 15 Sequoia or later on Apple silicon (M1 or later); Intel Macs aren't supported.`,
    },
    {
      type: "p",
      text: "**The ownership caveat**: you can browse the Workshop without signing in, but downloads need a Steam account that owns Wallpaper Engine ($4.99 on Steam in the US), and scene wallpapers use shared resources from a Wallpaper Engine you own. The README says Workshop wallpapers belong to their creators and the app bundles neither those wallpapers nor Wallpaper Engine's resources. Its lock screen and screen saver features are marked experimental. We haven't tested WallpaperMachine, so read its README for current details before you install it.",
    },
    { type: "h2", text: "Option 2: Windows in a virtual machine" },
    {
      type: "p",
      text: `Microsoft names Parallels Desktop versions 18, 19 and 20 as authorized for running the Arm versions of Windows 11 Pro and Enterprise on Apple M1, M2 and M3 Macs, and warns that Windows on Arm limits some games and apps, including those that rely on DirectX 12 ([Microsoft Support](${S.windowsOnAppleSilicon})). Wallpaper Engine would then decorate the Windows desktop inside the virtual machine's window, not the desktop behind your Mac apps, and Windows needs its own license. On an Intel Mac, [Boot Camp](${WE_BOOT_CAMP_URL}) installs Windows alongside macOS instead, with the same result: Wallpaper Engine animates Windows, not macOS. Wallpaper Engine doesn't list compatibility layers such as CrossOver as supported either. We haven't tested either route.`,
    },
    { type: "h2", text: "Option 3: a native Mac live wallpaper app" },
    {
      type: "p",
      text: `If you mostly used Wallpaper Engine for video loops, a native app gives you the same look plus Mac features such as the Lock Screen, without Wallpaper Engine. [MacWall](/download) has ${macwallCatalog.liveCountLabel} curated live wallpapers (most in 4K), plays your own ${macwallImportFormatsLabel} files during the trial or with Pro, and puts motion on the Lock Screen and Screen Saver on ${macwallLockScreenMacOSVersion} or later. The other native options, each with its own sourced price:`,
    },
    {
      type: "table",
      columns: ["App", "Price (US)", "Needs", "Notes"],
      rows: [
        [
          "**MacWall**",
          `${price.proText} one-time for ${price.proMacs} Macs; 24-hour free trial`,
          MACWALL_PLATFORMS,
          "Curated catalog; Lock Screen and screen saver on macOS 26+",
        ],
        [
          `[iWallpaper](/alternatives/iwallpaper)`,
          "Free; Remove watermark $6.99 (in-app purchase)",
          "macOS 10.15+",
          "Wallpapers shared by its users; settings per monitor",
        ],
        [
          `[Live Wallpaper Engine HD](${S.liveWallpaperEngineHd})`,
          "Free with in-app purchases from $3.99 to $5.99",
          "macOS 10.13+",
          "Scenes with clock and weather widgets, and a screensaver mode. Made by Voros Innovation, not the Wallpaper Engine Team",
        ],
        [
          `[Backdrop](/alternatives/macwall-vs-backdrop)`,
          "Free tier (3 watermarked wallpapers); $1.99/month, $14.99/year or $29.99 lifetime",
          "macOS 15+",
          "Community library; Lock Screen video",
        ],
        [
          `[Wallspace](/alternatives/macwall-vs-wallspace)`,
          "Free; Pro $12.99 one-time",
          "macOS 15+",
          "1,000+ wallpapers; Lock Screen with Pro on macOS 26+",
        ],
        [
          `[Wallper](${S.wallper})`,
          "One-time license from $14.99; 7-day free trial",
          "macOS 14.6+",
          "Lock Screen support",
        ],
        [
          `[Hanami](${S.hanami})`,
          "Free with in-app purchases",
          "macOS 13+",
          "6,000+ live wallpapers; can run as the screen saver",
        ],
        [
          `[Plash](/alternatives/plash)`,
          "Free",
          "macOS 26.4+ (App Store version)",
          "A website as your wallpaper, not a video",
        ],
      ],
      caption: `US prices from each developer's site or the US Mac App Store: iWallpaper and Live Wallpaper Engine HD read on ${RECHECKED}, the rest on ${CHECKED}.`,
    },
    {
      type: "p",
      text: "For more apps, with every price and macOS version, see [the best live wallpaper apps for Mac](/compare#live-wallpaper-apps).",
    },
    { type: "h2", text: "What is the Mac equivalent of Wallpaper Engine?" },
    {
      type: "p",
      text: "No single Mac app does everything Wallpaper Engine does. The closest match depends on the job:",
    },
    {
      type: "ul",
      items: [
        "**Play the Wallpaper Engine wallpapers you already have**: WallpaperMachine.",
        "**A ready-made catalog of video wallpapers**: MacWall, Backdrop, Wallspace or iWallpaper.",
        "**Clocks and weather on the desktop**: Live Wallpaper Engine HD.",
        "**A web page as the wallpaper**: Plash.",
        "**Motion with nothing to install**: macOS's own aerials, which animate as you lock or unlock, Dynamic Wallpapers that follow the time of day, and slow-motion screen savers, all in System Settings > Wallpaper. [Live vs dynamic vs aerial wallpapers](/blog/dynamic-wallpaper-vs-live-wallpaper-mac) explains the difference.",
        "**Your own video clips**: MacWall during the trial or with Pro, Backdrop's Creator or Wallspace.",
      ],
    },
    { type: "h2", text: "Wallpaper Engine vs MacWall" },
    {
      type: "table",
      columns: ["", "Wallpaper Engine", "MacWall"],
      rows: [
        ["Developer", "Wallpaper Engine Team", "MacWall"],
        ["Price model", "$4.99 one-time on Steam (US)", price.summary],
        [
          "Platforms",
          "Windows 10 and 11; Android companion app",
          MACWALL_PLATFORMS,
        ],
        ["Runs on a Mac", "No", "Yes"],
        [
          "Wallpaper types",
          "3D and 2D animations, websites, videos and some applications",
          "Video",
        ],
        [
          "Mac Lock Screen",
          "No Mac version",
          `Video, on ${macwallLockScreenMacOSVersion} or later`,
        ],
      ],
      caption: `Wallpaper Engine facts from Steam and its help center, accessed ${RECHECKED}, and wallpaperengine.io, accessed ${CHECKED}.`,
    },
    { type: "h2", text: "Where Wallpaper Engine is the better fit" },
    {
      type: "p",
      text: `If you also use a Windows PC, Wallpaper Engine costs less: $4.99 on Steam, against ${price.proText} for MacWall. It plays 3D and 2D animations, websites and some applications as well as video, its Steam page says the Workshop has over a million free wallpapers, and it has an Android companion app. It just won't run on the Mac itself.`,
    },
    { type: "h2", text: "Moving your own clips over" },
    {
      type: "ol",
      items: [
        `Copy the video files you made yourself or have the rights to use. Wallpaper Engine's Steam page lists MP4, WebM, AVI, M4V, MOV and WMV for local video wallpapers; MacWall imports ${macwallImportFormatsLabel}. Only move files you own: Workshop wallpapers from other people stay under their terms.`,
        "[Download MacWall](/download) and start the 24-hour trial to test the catalog on your displays.",
        "During the trial or with Pro, import your clips into the Library and assign a different one to each display if you like. The [import guide](/docs/import-your-own-videos) covers formats and encoding.",
      ],
    },
    {
      type: "p",
      text: "Scene, web and application wallpapers don't convert by copying or renaming files. If a scene is your own work, recording it on Windows as a seamless video loop is the nearest you can get in a video wallpaper app, without the interactivity. Convert other formats to an H.264 or HEVC MP4 at your display's resolution first; [video formats and codecs](/blog/video-formats-and-codecs) has the export settings.",
    },
    { type: "h2", text: "Sources" },
    {
      type: "ul",
      items: [
        sourceItem(
          "Wallpaper Engine on Steam",
          S.wallpaperEngineSteam,
          COMPARISONS_RECHECKED_ISO
        ),
        sourceItem(
          "Wallpaper Engine help: Wallpaper Engine on Linux or Mac OS",
          S.wallpaperEngineHelpMac,
          COMPARISONS_RECHECKED_ISO
        ),
        sourceItem("Wallpaper Engine official site", S.wallpaperEngineSite),
        sourceItem(
          "Wallpaper Engine Designer Documentation",
          WE_DOCS_URL,
          WE_LEARN_READ_ISO
        ),
        sourceItem(
          "Apple Developer: Metal Overview",
          WE_METAL_URL,
          WE_LEARN_READ_ISO
        ),
        sourceItem(
          "Apple Support: Install Windows 10 on your Mac with Boot Camp Assistant",
          WE_BOOT_CAMP_URL,
          WE_LEARN_READ_ISO
        ),
        sourceItem(
          "WallpaperMachine on GitHub",
          S.wallpaperMachine,
          COMPARISONS_RECHECKED_ISO
        ),
        sourceItem(
          "Microsoft Support: Options for using Windows 11 with Mac computers with Apple M1, M2 and M3 chips",
          S.windowsOnAppleSilicon,
          COMPARISONS_RECHECKED_ISO
        ),
        sourceItem(
          "iWallpaper on the Mac App Store",
          S.iwallpaper,
          COMPARISONS_RECHECKED_ISO
        ),
        sourceItem(
          "Live Wallpaper Engine HD on the Mac App Store",
          S.liveWallpaperEngineHd,
          COMPARISONS_RECHECKED_ISO
        ),
        sourceItem("Backdrop by Cindori", S.backdrop),
        sourceItem("Wallspace", S.wallspace),
        sourceItem("Wallper", S.wallper),
        sourceItem("Hanami on the Mac App Store", S.hanami),
        sourceItem("Plash on the Mac App Store", S.plashAppStore),
      ],
    },
    { type: "p", text: MACWALL_FACTS_NOTE },
  ],
  faq: [
    {
      question: "Does Wallpaper Engine work on Mac?",
      answer:
        "No. Its Steam page lists Windows 10 and Windows 11 only, and its help center says it is available for Windows and Android. On a Mac, WallpaperMachine plays Wallpaper Engine wallpapers you own, or you can use a native app such as MacWall, Backdrop or Wallspace.",
    },
    {
      question: "Is there a Wallpaper Engine for MacBook?",
      answer:
        "No. There is no macOS version for any Mac, MacBook included. Native apps such as MacWall play video wallpapers on MacBook Air and MacBook Pro running macOS 15 or later.",
    },
    {
      question: "Can I use my Wallpaper Engine wallpapers on Mac?",
      answer: `WallpaperMachine, a free open-source app, plays many Wallpaper Engine scene, video and web wallpapers on Apple silicon Macs if your Steam account owns Wallpaper Engine; compatibility varies by wallpaper. MacWall can't open Wallpaper Engine projects, but it can import ${macwallImportFormatsLabel} clips you made or have the rights to use during the trial or with Pro.`,
    },
    {
      question: "Will Wallpaper Engine come to Mac?",
      answer:
        "Its developers say a port isn't economically viable at the moment, because the app is custom software tailored closely to Windows, but that they keep an eye on Steam's platform statistics in case that changes.",
    },
    {
      question: "Why can't a Mac app open Wallpaper Engine scenes natively?",
      answer:
        "Scenes are projects for Wallpaper Engine's own real-time renderer, which runs on Windows with DirectX 11. Macs use Apple's Metal, so a Mac app has to reimplement that renderer, as WallpaperMachine does for many scenes, or play video loops instead, as MacWall does.",
    },
    {
      question: "Is Live Wallpaper Engine HD the same as Wallpaper Engine?",
      answer:
        "No. Live Wallpaper Engine HD is a separate Mac App Store app by Voros Innovation, with themed scenes, clock and weather widgets and a screensaver mode. Wallpaper Engine is made by the Wallpaper Engine Team and has no Mac version.",
    },
    {
      question: "How much does Wallpaper Engine cost compared with MacWall?",
      answer: `Wallpaper Engine is $4.99 one-time on Steam in the US, for Windows. MacWall Pro, for Mac, is a one-time license for ${PRO_MACS} to ${MAX_MACS} Macs after a free 24-hour trial; the pricing page shows today's price, including any running sale.`,
    },
    {
      question: "Is MacWall made by the Wallpaper Engine team?",
      answer:
        "No. MacWall is an independent Mac app and is not affiliated with Wallpaper Engine or Steam.",
    },
  ],
}))

export const macwallVsBackdropPage = salePricedPage((price) => ({
  slug: "macwall-vs-backdrop",
  pathname: "/alternatives/macwall-vs-backdrop",
  title: "MacWall vs Backdrop for Mac: Price and Features",
  headline: "MacWall vs Backdrop",
  description:
    "MacWall vs Backdrop by Cindori: prices, free tier, Lock Screen, library and requirements compared with dated sources, and when Backdrop fits better.",
  keywords: [
    "backdrop mac",
    "backdrop app mac",
    "macwall vs backdrop",
    "backdrop alternative mac",
    "backdrop cindori alternative",
  ],
  publishedAt: "2026-07-13",
  updatedAt: COMPARISONS_CHECKED_ISO,
  sections: [
    {
      type: "p",
      text: `**Backdrop and MacWall are both native Mac apps that play video as your wallpaper, including on the Lock Screen, and both need macOS 15.** Backdrop, by Cindori, has a free tier with no time limit and sells $1.99 monthly, $14.99 yearly and $29.99 lifetime plans, per [its page](${S.backdrop}). MacWall has a 24-hour trial and a one-time license: ${price.proText} for ${price.proMacs} Macs, and up to ${price.maxMacs} Macs on the same license, each extra Mac costing less.`,
    },
    {
      type: "table",
      columns: ["", "MacWall", "Backdrop"],
      rows: [
        ["Developer", "MacWall", "Cindori AB"],
        [
          "Price model",
          price.summary,
          "$1.99/month, $14.99/year or $29.99 lifetime",
        ],
        [
          "Free use",
          "24 hours of the full catalog, no card",
          "Free tier with no time limit, 3 watermarked wallpapers",
        ],
        [
          "Platforms",
          MACWALL_PLATFORMS,
          "macOS 15+; its page also says it supports macOS 27",
        ],
        [
          "Lock Screen",
          `Video, ${macwallLockScreenMacOSVersion} or later, plus Screen Saver`,
          "Video",
        ],
        [
          "Library",
          `${macwallCatalog.liveCountLabel} curated loops, most in 4K`,
          "“Thousands of community-created live wallpapers”",
        ],
        [
          "Your own videos",
          `Import ${macwallImportFormatsLabel} during the trial or with Pro`,
          "Custom video import (Creator)",
        ],
        [
          "Multiple displays",
          "Different loop per display, or the same on all",
          "Mirror one wallpaper or use a different one per screen",
        ],
        [
          "Rotation",
          "Shuffle, and Playlists by time of day",
          "Playlists with scheduling and shuffle",
        ],
        ["Full-screen apps", "Pauses behind them", "Pauses behind them"],
      ],
      caption: `Backdrop facts from cindori.com/backdrop, accessed ${CHECKED}, in USD; Backdrop's store shows local prices by region.`,
    },
    { type: "h2", text: "Pick Backdrop if" },
    {
      type: "ul",
      items: [
        "You want to use an app free for weeks before paying, and 3 watermarked wallpapers are enough for that.",
        "You prefer a monthly or yearly plan to paying upfront.",
        "You want to search by style, color, mood, resolution or creator; Backdrop lists all of these filters.",
        "You want playlists with scheduling.",
      ],
    },
    { type: "h2", text: "Pick MacWall if" },
    {
      type: "ul",
      items: [
        price.proCurrentCents < 2999
          ? `You want a one-time price below Backdrop's $29.99 lifetime plan: ${price.proText} for ${price.proMacs} Macs.`
          : `You want one license for ${price.proMacs} to ${price.maxMacs} Macs.`,
        "You like the categories in the [catalog](/wallpapers): anime, cars, nature, space, dark and more.",
        "You want Bend on an Apple silicon MacBook, music scenes with synced lyrics, or a live Screen Saver as well as the Lock Screen.",
      ],
    },
    { type: "h2", text: "Performance" },
    {
      type: "p",
      text: "Backdrop's page says it uses under 0.3% CPU on a 10-core M1 Max. MacWall decodes video in hardware and pauses behind full-screen apps. Neither of us publishes an independent head-to-head test, so compare both in Activity Monitor on your own Mac; the [performance guide](/docs/performance-and-battery) shows how.",
    },
    {
      type: "p",
      text: "More comparisons: [MacWall vs Wallspace](/alternatives/macwall-vs-wallspace), [iWallpaper vs MacWall](/alternatives/iwallpaper) and [the best live wallpaper apps for Mac](/compare#live-wallpaper-apps).",
    },
    { type: "h2", text: "Sources" },
    {
      type: "ul",
      items: [sourceItem("Backdrop by Cindori", S.backdrop)],
    },
    { type: "p", text: MACWALL_FACTS_NOTE },
  ],
  faq: [
    {
      question: "Is MacWall cheaper than Backdrop?",
      answer:
        PRO_REGULAR_CENTS < 2999
          ? `As a one-time purchase, yes: MacWall Pro for ${PRO_MACS} Macs costs less than Backdrop's $29.99 lifetime license, and the table above shows today's price. Backdrop also sells $1.99 monthly and $14.99 yearly plans, which cost less upfront.`
          : `MacWall Pro is a one-time license for ${PRO_MACS} to ${MAX_MACS} Macs; the table above shows today's price. Backdrop sells $1.99 monthly, $14.99 yearly and $29.99 lifetime plans.`,
    },
    {
      question: "Is Backdrop free?",
      answer:
        "Backdrop has a free tier with no time limit that is limited to 3 watermarked wallpapers. The full library needs a paid plan.",
    },
    {
      question: "Do both work on the Mac Lock Screen?",
      answer: `Yes. Both list Lock Screen video. MacWall's needs ${macwallLockScreenMacOSVersion} or later. Both rely on macOS wallpaper behavior that Apple can change in updates.`,
    },
    {
      question: "Can I use my own videos in both apps?",
      answer: `Yes. Backdrop lists custom video import through its Creator, and MacWall imports ${macwallImportFormatsLabel} files during the trial or with Pro.`,
    },
    {
      question: "Which app uses less CPU?",
      answer:
        "Backdrop says it uses under 0.3% CPU on an M1 Max; that is the developer's own figure. MacWall publishes no head-to-head test either. Run each in Activity Monitor with your own displays and videos.",
    },
  ],
}))

const WALLSPACE_PRO_CENTS = 1299

export const macwallVsWallspacePage = salePricedPage((price) => ({
  slug: "macwall-vs-wallspace",
  pathname: "/alternatives/macwall-vs-wallspace",
  title: "MacWall vs Wallspace: Price, Trial and Features",
  headline: "MacWall vs Wallspace",
  description:
    "MacWall vs Wallspace: free tier, one-time Pro price, Lock Screen, library and requirements compared with dated sources, and when Wallspace fits better.",
  keywords: [
    "wallspace",
    "wallspace app",
    "wallspace alternative mac",
    "macwall vs wallspace",
    "apps like wallspace mac",
  ],
  publishedAt: "2026-07-13",
  updatedAt: COMPARISONS_CHECKED_ISO,
  sections: [
    {
      type: "p",
      text: `**Wallspace and MacWall are both native Mac apps for video wallpapers that need macOS 15, with Lock Screen video on macOS 26.** Wallspace is free to download and use, and Wallspace Pro is $12.99 one-time, per [wallspace.app](${S.wallspace}). MacWall Pro is ${price.proText} one-time for ${price.proMacs} Macs (one license can cover up to ${price.maxMacs}), and MacWall starts with a 24-hour trial instead of a free tier.`,
    },
    {
      type: "table",
      columns: ["", "MacWall", "Wallspace"],
      rows: [
        ["Developer", "MacWall", "Tangent Labs LLP"],
        [
          "Price model",
          price.summary,
          "Free; Pro $12.99 one-time",
        ],
        [
          "Free use",
          "24-hour trial, then browse-only",
          "Free to download and use",
        ],
        ["Platforms", MACWALL_PLATFORMS, "macOS 15+"],
        [
          "Lock Screen",
          `${macwallLockScreenMacOSVersion} or later, plus Screen Saver`,
          "macOS 26+, with Pro",
        ],
        [
          "Library",
          `${macwallCatalog.liveCountLabel} curated loops, most in 4K`,
          "1,000+ wallpapers",
        ],
        [
          "Your own videos",
          `${macwallImportFormatsLabel} during the trial or with Pro`,
          "Your own MP4 files",
        ],
        [
          "Multiple displays",
          "Different loop per display, or the same on all",
          "Different per display, or mirrored",
        ],
        ["Install", "DMG from macwall.app", "Direct download or Homebrew"],
        [
          "Account",
          "None; the trial asks for an email",
          "No login; also says no ads or tracking",
        ],
      ],
      caption: `Wallspace facts from wallspace.app, accessed ${CHECKED}.`,
    },
    { type: "h2", text: "Pick Wallspace if" },
    {
      type: "ul",
      items: [
        "You want to keep using a free version indefinitely.",
        "You install apps with Homebrew.",
        "You want AI search across the library, which Wallspace lists.",
      ],
    },
    { type: "h2", text: "Pick MacWall if" },
    {
      type: "ul",
      items: [
        `You want one license for ${price.proMacs} to ${price.maxMacs} Macs.`,
        "You want Bend, music scenes with synced lyrics, or a live Screen Saver as well as the Lock Screen.",
        "You want rotation by time of day with Playlists.",
        "You like what is in the [MacWall catalog](/wallpapers).",
      ],
    },
    { type: "h2", text: "Performance" },
    {
      type: "p",
      text: "Wallspace says it uses under 2% CPU. Both apps decode video in hardware, and neither of us publishes an independent head-to-head test. Compare them in Activity Monitor on your own Mac; the [performance guide](/docs/performance-and-battery) shows how.",
    },
    {
      type: "p",
      text: "More comparisons: [MacWall vs Backdrop](/alternatives/macwall-vs-backdrop), [iWallpaper vs MacWall](/alternatives/iwallpaper) and [the best live wallpaper apps for Mac](/compare#live-wallpaper-apps).",
    },
    { type: "h2", text: "Sources" },
    {
      type: "ul",
      items: [sourceItem("Wallspace", S.wallspace)],
    },
    { type: "p", text: MACWALL_FACTS_NOTE },
  ],
  faq: [
    {
      question: "Is Wallspace free?",
      answer:
        "Wallspace is free to download and use. Wallspace Pro, at $12.99 one-time, adds unlimited downloads, 4K, the Lock Screen and community features, per its site.",
    },
    {
      question: "Which is cheaper, MacWall or Wallspace?",
      answer: `Wallspace Pro is $12.99 one-time in the US. MacWall Pro's regular US price is ${
        PRO_REGULAR_CENTS === WALLSPACE_PRO_CENTS
          ? "the same"
          : PRO_REGULAR_CENTS < WALLSPACE_PRO_CENTS
            ? "lower"
            : "higher"
      } for ${PRO_MACS} Macs (one license can cover up to ${MAX_MACS}), and costs less during sales; the pricing page shows today's price. Wallspace has a free version; MacWall has a 24-hour trial.`,
    },
    {
      question: "Does MacWall require an account?",
      answer: `No. MacWall has no accounts. The free trial asks for an email address but no card, and a Pro license is a key that activates on ${PRO_MACS} to ${MAX_MACS} Macs, depending on the license you buy.`,
    },
    {
      question: "Do both work on the Lock Screen?",
      answer:
        "Yes, on macOS 26 or later. Wallspace includes it with Pro; MacWall includes it in the trial and with Pro, and adds a live Screen Saver.",
    },
    {
      question: "Is MacWall lighter than Wallspace?",
      answer:
        "Both use hardware video decoding. Wallspace says it uses under 2% CPU, and neither of us publishes an independent head-to-head test. Compare them in Activity Monitor on your own Mac.",
    },
  ],
}))

export const livelyWallpaperMacPage = salePricedPage((price) => ({
  slug: "lively-wallpaper-mac",
  pathname: "/alternatives/lively-wallpaper-mac",
  title: "Lively Wallpaper for Mac: Is There a Mac Version?",
  headline: "Lively Wallpaper for Mac",
  description:
    "Lively Wallpaper is Windows only, per its GitHub README. Here is what runs on a Mac instead, free and paid, with prices from dated sources.",
  keywords: [
    "lively wallpaper mac",
    "lively wallpaper for macos",
    "lively wallpaper mac download",
    "lively wallpaper alternative mac",
    "free live wallpaper app mac",
    "rocksdanister lively mac",
  ],
  publishedAt: "2026-07-13",
  updatedAt: COMPARISONS_RECHECKED_ISO,
  sections: [
    {
      type: "p",
      text: `**Lively Wallpaper does not run on macOS.** Its [GitHub README](${S.lively}) describes a native Windows app, offered through the Microsoft Store (Windows 10 version 1809 or newer) and an installer (Windows 10 version 1903 or newer), and does not mention a Mac version. On a Mac you need a native app instead: MacWall is one, and free options are listed below.`,
    },
    {
      type: "table",
      columns: ["", "Lively Wallpaper", "MacWall"],
      rows: [
        ["Developer", "rocksdanister (GitHub repository)", "MacWall"],
        ["Price model", "Free, open source (GPL-3.0)", price.summary],
        [
          "Platforms",
          "Windows 10 (1903+ installer, 1809+ Microsoft Store) and Windows 11; no Mac version",
          MACWALL_PLATFORMS,
        ],
        ["Runs on a Mac", "No", "Yes"],
        [
          "Mac Lock Screen",
          "No Mac version",
          `Video, on ${macwallLockScreenMacOSVersion} or later`,
        ],
      ],
      caption: `Lively facts from its GitHub README, accessed ${RECHECKED}.`,
    },
    { type: "h2", text: "Free options on a Mac" },
    {
      type: "p",
      text: "Lively is free, so start with the free Mac apps if price matters most:",
    },
    {
      type: "ul",
      items: [
        "[Wallspace](/alternatives/macwall-vs-wallspace) is free to download and use, with Pro at $12.99 one-time. Needs macOS 15.",
        "[Backdrop](/alternatives/macwall-vs-backdrop) has a free tier with no time limit and 3 watermarked wallpapers. Needs macOS 15.",
        "Wallnetic is free on the Mac App Store with no in-app purchases listed. Needs macOS 13.",
        "[Plash](/alternatives/plash) is free and shows a website as your wallpaper instead of a video.",
      ],
    },
    { type: "h2", text: "Why MacWall instead of Lively on Mac" },
    {
      type: "ul",
      items: [
        "Native Swift app, built only for macOS",
        `Import the same video files you used in Lively (${macwallImportFormatsLabel}, trial or Pro)`,
        "Curated 4K catalog across Anime, Nature, Cars, Gaming, and more",
        "Pauses behind full-screen apps, with optional Pause on battery and Pause when your Mac is busy",
        `Live Lock Screen and Screen Saver on ${macwallLockScreenMacOSVersion}`,
        `One-time Pro license, ${price.proText} for ${price.proMacs} Macs, with lifetime updates`,
      ],
    },
    {
      type: "p",
      text: "Lively is the better fit if you are on Windows, or if you want a free, open-source app. MacWall is neither free nor open source. For a free, open-source Mac app, see WallpaperMachine on the [Wallpaper Engine for Mac](/alternatives/wallpaper-engine) page.",
    },
    { type: "h2", text: "Switching from Lively" },
    {
      type: "ol",
      items: [
        "Copy the video wallpapers you made or have the rights to use from your Windows PC.",
        "[Download MacWall](/download) and start the free 24-hour trial.",
        "Choose Add Wallpaper → Private and add the videos to your MacWall Library.",
        "Browse the catalog for 4K loops made for Mac displays.",
      ],
    },
    { type: "h2", text: "Sources" },
    {
      type: "ul",
      items: [
        sourceItem(
          "Lively Wallpaper on GitHub",
          S.lively,
          COMPARISONS_RECHECKED_ISO
        ),
        sourceItem("Wallspace", S.wallspace),
        sourceItem("Backdrop by Cindori", S.backdrop),
        sourceItem("Wallnetic on the Mac App Store", S.wallnetic),
        sourceItem("Plash on the Mac App Store", S.plashAppStore),
      ],
    },
    { type: "p", text: MACWALL_FACTS_NOTE },
  ],
  faq: [
    {
      question: "Is there a Lively Wallpaper version for Mac?",
      answer:
        "No. Lively Wallpaper's GitHub README describes a Windows app and does not mention macOS. On a Mac, use a native app such as MacWall, Wallspace or Backdrop.",
    },
    {
      question: "Is there a free alternative to Lively on Mac?",
      answer:
        "Yes. Wallspace is free to use, Backdrop has a free tier with 3 watermarked wallpapers, and Wallnetic is free on the Mac App Store. Plash is free and shows a website as your wallpaper.",
    },
    {
      question: "Can I use my Lively wallpapers in MacWall?",
      answer: `Video files you made or have the rights to use, yes: MacWall imports ${macwallImportFormatsLabel} during the trial or with Pro. Interactive Lively projects do not carry over.`,
    },
    {
      question: "How much does MacWall cost?",
      answer: `MacWall is free to try for 24 hours. Pro is one license, paid once, for any number of Macs from ${PRO_MACS} to ${MAX_MACS}, with no subscription. The pricing page shows today's price.`,
    },
  ],
}))

/** /screen-saver-mac: MacWall's loops as the macOS screen saver (macOS 26+). */
export const screenSaverMacPage: SeoContentPage = {
  slug: "screen-saver-mac",
  pathname: "/screen-saver-mac",
  title: "Live Video Screen Savers for Mac (macOS 26+)",
  headline: "Live video screen savers for Mac",
  description:
    "Set a video as your Mac screen saver and Lock Screen on macOS 26 Tahoe or later. Try your own clip or a MacWall wallpaper during the free trial.",
  keywords: [
    "mac screensaver",
    "screensaver mac",
    "video screensaver mac",
    "live screensaver mac",
    "custom screensaver mac",
    "aerial screensaver mac",
  ],
  publishedAt: COMPARISONS_RECHECKED_ISO,
  updatedAt: COMPARISONS_RECHECKED_ISO,
  sections: [
    {
      type: "p",
      text: `**On macOS 26 Tahoe or later, MacWall plays the wallpaper you set on your desktop, on the Lock Screen and as the screen saver, so the screen saver is a moving video loop instead of a still or one of Apple's aerials.** Pick one of ${macwallCatalog.liveCountLabel} loops from the catalog, most in 4K, or use your own ${macwallImportFormatsOrLabel} video during the trial or with Pro. On macOS 15 Sequoia, MacWall plays on the desktop only.`,
    },
    { type: "h2", text: "How to set a video screen saver on Mac" },
    {
      type: "ol",
      items: [
        "Check your version in Apple menu > About This Mac: you need macOS 26 Tahoe or later.",
        "[Download MacWall](/download) and start the free 24-hour trial, which includes the Lock Screen and screen saver.",
        "Open a wallpaper and click **Set Wallpaper**. With System Wallpaper playback, the default for new installs on macOS 26, the same loop now plays on the desktop, the Lock Screen and the screen saver.",
        `To choose when the screen saver starts, open System Settings > Wallpaper > Screen Saver and set **Start Screen Saver** to how long your Mac can be inactive ([Apple Support](${S.appleScreenSaverSettings})).`,
      ],
    },
    { type: "h2", text: "What changes with each playback mode" },
    {
      type: "p",
      text: "Choose a mode in Settings → Wallpaper. The screen saver behaves a little differently in each.",
    },
    {
      type: "ul",
      items: [
        "**System Wallpaper**: macOS plays the video even after you quit MacWall. In **Settings → Lock Screen → Wallpaper moves**, choose **Only when locked** to keep the desktop on a still frame and let the loop move when the Mac locks or the screen saver starts.",
        "**MacWall App**: MacWall plays the desktop while it's open, and Apple's own Aerials player plays a converted copy of the video, without sound, on the Lock Screen and as the screen saver. Turn it on with **Show on Lock Screen and screen saver** in Settings → Lock Screen. The first time a 4K loop goes on the Lock Screen, converting it takes several seconds.",
        "In either mode, set a desktop wallpaper first. For a separate Lock Screen and screen saver video, open a second loop and choose **Lock Screen Only** from the menu next to Set Wallpaper.",
      ],
    },
    { type: "h2", text: "Your song on the Lock Screen" },
    {
      type: "p",
      text: "While music plays, MacWall can show the [song's cover and its lyrics on the Lock Screen](/blog/mac-lock-screen-music-player), between the clock and the password field. It is off until you turn it on with the lock button on the Music page. It steps aside when a screen saver starts, and the display stays on while the song plays. To keep the display on for the wallpaper too, turn on **With the wallpaper** in **Settings → Lock Screen**; that uses more battery.",
    },
    { type: "h2", text: "MacWall or Apple's aerial screen savers" },
    {
      type: "p",
      text: `macOS already includes moving screen savers: slow-motion aerials in Landscape, Cityscape, Underwater and Earth, plus a Shuffle Aerials option, chosen in System Settings > Wallpaper > Screen Saver ([Apple Support](${S.appleScreenSaverSettings})). They are free and made by Apple, and if they are what you want, you don't need an app. MacWall adds a catalog of anime, nature, space, car and other loops, lets you use your own clips during the trial or with Pro, and keeps the same loop on your desktop if you like.`,
    },
    { type: "h2", text: "Loops that work well as a screen saver" },
    {
      type: "p",
      text: "Slow, calm scenes look best when you step away from the Mac: [rain](/wallpapers/collections/rain), [ocean](/wallpapers/collections/ocean), [snow](/wallpapers/collections/snow), [galaxy](/wallpapers/collections/galaxy), [city nights](/wallpapers/collections/city) and [lofi rooms](/wallpapers/collections/lofi). Browse the [full gallery](/wallpapers) for the rest.",
    },
    { type: "h2", text: "Requirements" },
    {
      type: "ul",
      items: [
        `${macwallLockScreenMacOSVersion} or later for the Lock Screen and screen saver; macOS 15 Sequoia for the desktop`,
        "Apple silicon or Intel Mac",
        "MacWall Pro or the free 24-hour trial, both of which include private imports",
      ],
    },
    {
      type: "p",
      text: "Step-by-step settings for both modes are in the [Lock Screen and screen saver guide](/docs/live-lock-screen-and-screen-saver). For other apps that offer a screensaver mode, see [the best live wallpaper apps for Mac](/compare#live-wallpaper-apps).",
    },
    { type: "h2", text: "Sources" },
    {
      type: "ul",
      items: [
        sourceItem(
          "Apple Support: Change Screen Saver settings on Mac",
          S.appleScreenSaverSettings,
          COMPARISONS_RECHECKED_ISO
        ),
        sourceItem(
          "Live Wallpaper Engine HD on the Mac App Store",
          S.liveWallpaperEngineHd,
          COMPARISONS_RECHECKED_ISO
        ),
      ],
    },
  ],
  faq: [
    {
      question: "Can I use a video as a screen saver on Mac?",
      answer:
        "Yes, on macOS 26 Tahoe or later with an app such as MacWall: the wallpaper you set also plays as the screen saver. Apple's Screen Saver settings list aerials, photos and built-in screen savers, not your own video files.",
    },
    {
      question: "Does a MacWall screen saver work on macOS Sequoia?",
      answer:
        "No. On macOS 15 Sequoia MacWall plays live wallpapers on the desktop only. The Lock Screen and screen saver need macOS 26 Tahoe or later.",
    },
    {
      question: "Can the screen saver show a different video from my desktop?",
      answer:
        "Yes. In both System Wallpaper and MacWall App playback, set a desktop wallpaper first. Open the video you want as your screen saver and choose Lock Screen Only from the menu beside Set Wallpaper.",
    },
    {
      question: "Does the screen saver play sound?",
      answer:
        "With System Wallpaper playback, the Lock Screen and screen saver play the wallpaper's sound, if it has any. With MacWall App playback they are silent, because Apple's Aerials player plays them.",
    },
    {
      question: "Does MacWall have a clock screen saver?",
      answer:
        "No. MacWall plays video loops without a clock or widgets. Live Wallpaper Engine HD on the Mac App Store lists clock and weather widgets and a screensaver mode.",
    },
    {
      question: "Is the live screen saver part of the free trial?",
      answer:
        "Yes. The 24-hour trial includes the full catalog, private imports and video on the Lock Screen and screen saver. Those features need Pro when the trial ends.",
    },
  ],
}

/**
 * /wallpapers/{category}: copy from lib/seo/category-seo.ts. `sections` start
 * with the intro (`categoryHubIntro`), then the how-to and collection links
 * (`categoryHubSections`); a route that renders the intro by the H1 renders
 * `categoryHubSections` below the grid instead of `sections`.
 */
export function wallpaperCategoryPage(
  categoryName: string,
  options: { total?: number } = {}
): SeoContentPage {
  const entry = categorySeoFor(categoryName)
  const slug = entry?.slug ?? categoryName.toLowerCase()
  const fallbackTitle = `${categoryName} Live Wallpapers for Mac`

  return {
    slug,
    pathname: `/wallpapers/${slug}`,
    title: entry?.title ?? fallbackTitle,
    headline: entry?.headline ?? fallbackTitle,
    description:
      entry?.description ??
      `${categoryName} live wallpapers for Mac from the ${macwall.name} catalog, as 4K video loops you can preview free and set on your desktop and Lock Screen.`,
    keywords: entry ? [...entry.keywords] : [],
    sections: [
      { type: "p", text: categoryHubIntro(categoryName, options.total) },
      ...categoryHubSections(categoryName),
    ],
    faq: entry ? entry.faq.map((item) => ({ ...item })) : [],
  }
}
