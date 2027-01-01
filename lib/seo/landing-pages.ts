import {
  macwall,
  macwallCatalog,
  macwallImportFormatsLabel,
  macwallImportFormatsOrLabel,
  macwallLockScreenMacOSVersion,
  macwallSocialProof,
  macwallPlaybackModes,
  macwallSupportedMacOS,
} from "@/lib/macwall-site"
import {
  categoryHubIntro,
  categoryHubSections,
  categorySeoFor,
} from "@/lib/seo/category-seo"
import {
  APPLE_SCREEN_SAVER_READ_ISO,
  COMPARISONS_RECHECKED_ISO,
  COMPARISON_SOURCES,
  MACWALL_FACTS_NOTE,
  MACWALL_LOCK_SCREEN,
  MACWALL_PLATFORMS,
  accessedLabel,
  comparisonTitleYear,
  salePricedPage,
  sourceItem,
  type MacwallPriceFacts,
} from "@/lib/seo/comparison-facts"
import { LICENSE_OFFERS } from "@/lib/license/offers.shared"
import { maxExtraSeats } from "@/lib/pricing/mac-seats"
import type { SeoContentPage } from "@/lib/content/types"

const S = COMPARISON_SOURCES
const RECHECKED = accessedLabel(COMPARISONS_RECHECKED_ISO)

/** Macs one Pro license covers; fixed per pack, so FAQs can name it. */
const PRO_MACS = LICENSE_OFFERS.permanent.maxDevices
/** Most Macs one license is sold with (3 + 96 extra). */
const MAX_MACS = PRO_MACS + maxExtraSeats(1)
/** Regular US Pro price in cents, for FAQ comparisons that name no price. */
const PRO_REGULAR_CENTS = LICENSE_OFFERS.permanent.usdCents

/**
 * MacWall's row in the comparison tables, at the regular US price: the rivals'
 * prices beside it are regular ones too, so a sale never skews the comparison.
 */
function regularPriceSummary(price: MacwallPriceFacts): string {
  return `${price.proRegular} one-time in the US for ${price.proMacs} Macs; extra Macs cost more, up to ${price.maxMacs} on one license; 3-day free trial`
}

/** The shared Lock Screen cell, plus the screen saver. */
const MACWALL_LOCK_AND_SAVER = `${MACWALL_LOCK_SCREEN}. Also plays as the Screen Saver`
/** MacWall's refund terms, from /legal/refund. */
const MACWALL_REFUND = `${macwall.refundWindowDays}-day money-back guarantee, also after you activate the license`

/** Other apps' own pages, read on COMPARISONS_RECHECKED_ISO. */
const AERIAL_URL = "https://aerialscreensaver.github.io/"
const FLIQLO_URL = "https://fliqlo.com/"
const BACKDROP_UTILITY_URL =
  "https://apps.apple.com/us/app/backdrop/id411461952?mt=12"

export const downloadPage: SeoContentPage = {
  slug: "download",
  pathname: "/download",
  title: "Download MacWall for Mac, Free 3-Day Trial",
  headline: "Download MacWall for Mac",
  description: `Live wallpapers for macOS 15 or later. Free 3-day trial with no card, then a one-time Pro license; see pricing for today's price. ${macwallSocialProof.downloadsLine}.`,
  keywords: [
    "macwall download",
    "download live wallpaper mac",
    "mac wallpaper app download",
    "macos wallpaper app",
  ],
  updatedAt: "2026-12-26",
  sections: [
    {
      type: "p",
      text: `**MacWall runs on ${macwallSupportedMacOS.label}**, on Apple silicon and Intel Macs. A live Lock Screen and Screen Saver need **${macwallLockScreenMacOSVersion} or later**, and an Intel Mac also needs System Wallpaper playback for them. To see your version, open Apple menu → About This Mac. If you are on an older version, see [live wallpapers on macOS Sonoma](/blog/macos-wallpapers#macos-sonoma).`,
    },
    {
      type: "p",
      text: `The download is free and starts with a 3-day trial of the full catalog: ${macwallCatalog.liveCountLabel} curated live wallpaper entries, most labeled 4K. The trial asks for an email address, never a card, needs internet to start, and runs once per Mac. After it, a one-time Pro license keeps everything unlocked; see [pricing](/pricing) for today's price. ${macwallSocialProof.downloadsLine}.`,
    },
    { type: "h2", text: "Install MacWall" },
    {
      type: "ol",
      items: [
        "Click **Download for Mac** on this page to get the latest DMG.",
        "Open the disk image and drag MacWall to Applications.",
        "Open MacWall from Applications. macOS asks you to confirm an app downloaded from the internet; click Open.",
        "Follow the short setup, then choose **Try Free · 3 Days** on the last screen, or enter the license key from your purchase email.",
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
        `Live Lock Screen and Screen Saver on ${macwallLockScreenMacOSVersion} and later, with a Depth Effect clock in ${macwallPlaybackModes.systemWallpaper.setting} playback`,
        "Hardware-decoded playback that pauses behind full-screen apps while MacWall is open",
        "Menu bar control: play, pause, stop, switch",
        "Music scenes with synced lyrics for Apple Music and Spotify, the Notch Hub, and Bend on Apple silicon MacBooks",
        `Import your own ${macwallImportFormatsLabel} clips during the trial or with Pro`,
      ],
    },
    { type: "h2", text: "System requirements" },
    {
      type: "ul",
      items: [
        `${macwallSupportedMacOS.label}. macOS 14 and earlier can't run it`,
        `Lock Screen & Screen Saver video: ${macwallLockScreenMacOSVersion} or later. Intel Macs also need System Wallpaper playback`,
        "Apple silicon or Intel Mac; macOS 27 itself needs Apple silicon. There is no Windows, iPhone, iPad or Android version",
        "Internet to start the trial, activate a license and download wallpapers. Downloaded ones play offline. Pro pauses after 7 days without an online license check and comes back when you reconnect",
        "About 50 MB for the download (version 4.5.1), plus your wallpapers. In December 2026 half of the catalog's files were under 30 MB, and 8 in 10 were between 9 and 92 MB",
      ],
    },
  ],
  faq: [
    {
      question: "Is there a MacWall app for Windows?",
      answer:
        "No. MacWall runs only on Macs with macOS 15 or later. There is no Windows, iPhone, iPad or Android version. If you also own a Mac, open this page on your PC or phone and choose Send to my Mac to email yourself the download link.",
    },
    {
      question: "How much does MacWall cost?",
      answer: `The download and the 3-day trial are free. Pro is one license, paid once, for any number of Macs from ${PRO_MACS} to ${MAX_MACS}, with free updates and no subscription; each extra Mac costs less. The pricing page shows today's price, including any running sale. Every license has a ${macwall.refundWindowDays}-day money-back guarantee.`,
    },
    {
      question: "What happens when the trial ends?",
      answer:
        "The whole app then needs Pro: wallpapers, Lock Screen video, your own files, synced lyrics and the Notch Hub. The trial needs no card and ends without a charge.",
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
const PHOSPHENE_WE_URL =
  "https://github.com/kageroumado/phosphene/blob/main/WALLPAPER-ENGINE.md"
const WALLUX_IMPORT_URL =
  "https://wallux.app/wallpaper-engine-alternative-for-mac"
const WE_BOOT_CAMP_URL = "https://support.apple.com/en-us/102622"

export const wallpaperEngineAlternativePage = salePricedPage((price) => ({
  slug: "wallpaper-engine",
  pathname: "/alternatives/wallpaper-engine",
  title: `Does Wallpaper Engine Work on Mac? Options (${comparisonTitleYear(COMPARISONS_RECHECKED_ISO)})`,
  headline:
    "Wallpaper Engine for Mac: every way to get it, and the best alternatives",
  description:
    "Wallpaper Engine has no Mac version. Ways round it: WallpaperMachine or LiveWall for wallpapers you own, Windows in a virtual machine, or a native Mac app.",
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
      text: `**Wallpaper Engine has no Mac version, but some Mac apps play many of its wallpapers.** WallpaperMachine is free and needs Apple silicon. LiveWall is $5.99 at its regular US price and also runs on Intel Macs. You can also run Windows in a virtual machine, or use a native Mac live wallpaper app with its own loops.`,
    },
    {
      type: "p",
      text: `Wallpaper Engine's [Steam page](${S.wallpaperEngineSteam}) lists Windows 10 and Windows 11 only, and its [help center](${S.wallpaperEngineHelpMac}) says it is "currently available for Windows and Android", with no immediate plans for other platforms. MacWall is one of the native apps and wrote this page, so every outside fact links to its source, read on the date shown. MacWall plays video; it cannot open Wallpaper Engine projects. MacWall is not affiliated with Wallpaper Engine.`,
    },
    { type: "h2", text: "Can Wallpaper Engine be used on Mac?" },
    {
      type: "p",
      text: "Not natively. Wallpaper Engine runs only on Windows (the reasons are [below](#why-not-on-mac)), so each way to use it on a Mac works around that:",
    },
    {
      type: "table",
      columns: ["Route", "Cost", "What plays", "What you need"],
      rows: [
        [
          "[WallpaperMachine](#wallpapermachine) (option 1)",
          "Free app; Wallpaper Engine is $4.99 on Steam",
          "Many Wallpaper Engine scene, video and web wallpapers, on your Mac desktop",
          "macOS 15+ on Apple silicon, and a Steam account that owns Wallpaper Engine for Workshop downloads",
        ],
        [
          "[LiveWall](#other-importers)",
          "$5.99 one-time on Steam",
          "Wallpaper Engine scene, video and web wallpapers you import; scene support varies",
          "macOS 14+ on Apple silicon or Intel",
        ],
        [
          "[Phosphene](#other-importers)",
          "Free app",
          "Looping videos made from Workshop video wallpapers and many scenes, on the desktop and Lock Screen; no web wallpapers",
          "macOS 26+ on Apple silicon or Intel, and Steam for Windows running on your Mac",
        ],
        [
          "[Wallux](#other-importers)",
          "Paid app with a free trial",
          "Wallpaper Engine video wallpapers and some scenes; the importer is in beta",
          "macOS 15+, and your Wallpaper Engine folders copied to the Mac",
        ],
        [
          "Windows in a virtual machine (option 2)",
          "A Windows license and Wallpaper Engine; some virtual machine apps cost extra",
          "Wallpaper Engine itself, on the Windows desktop inside the virtual machine",
          "A virtual machine app, Windows and Wallpaper Engine",
        ],
        [
          "A native Mac app (option 3)",
          "From free to $29.99 once (Backdrop), or a subscription",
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
          "Not in Wallpaper Engine; WallpaperMachine and LiveWall list support that varies by scene",
        ],
        [
          "**Video**",
          "A pre-rendered video file; Workshop uploads are MP4",
          "The video file can play in a Mac video wallpaper app, if you have the right to use it",
        ],
        [
          "**Web**",
          "A page built with HTML, CSS and JavaScript",
          "WallpaperMachine or LiveWall, or a web-page wallpaper app such as [Plash](/alternatives/plash) showing a website instead",
        ],
        [
          "**Application**",
          "A Windows program running as the wallpaper",
          "No. Windows programs don't run on macOS",
        ],
      ],
      caption: `Types from Wallpaper Engine's designer documentation and its Steam page, read ${accessedLabel(WE_LEARN_READ_ISO)}.`,
    },
    {
      type: "h2",
      text: "Option 1: WallpaperMachine (free, open source)",
      id: "wallpapermachine",
    },
    {
      type: "p",
      text: `[WallpaperMachine](${S.wallpaperMachine}) is an independent, open-source Mac app (GPL-3.0) from MMFoundation that plays Wallpaper Engine scene, video and web wallpapers on the desktop, with Steam Workshop browsing built in. Its README says it is not affiliated with Wallpaper Engine or Valve and that compatibility varies by wallpaper. It needs macOS 15 Sequoia or later on Apple silicon (M1 or later); Intel Macs aren't supported.`,
    },
    {
      type: "p",
      text: "**The ownership caveat**: you can browse the Workshop without signing in, but downloads need a Steam account that owns Wallpaper Engine ($4.99 on Steam in the US), and scene wallpapers use shared resources from a Wallpaper Engine you own. The README says Workshop wallpapers belong to their creators and the app bundles neither those wallpapers nor Wallpaper Engine's resources. Its lock screen and screen saver features are marked experimental. We haven't tested WallpaperMachine, so read its README for current details before you install it.",
    },
    {
      type: "h2",
      text: "Other Mac apps that import Wallpaper Engine wallpapers",
      id: "other-importers",
    },
    {
      type: "p",
      text: `**On an Intel Mac or macOS 14**, look at [LiveWall Wallpaper for Mac](${S.liveWall}). Its regular US price on Steam is $5.99, and it lists macOS 14+ on Intel and Apple silicon. Its Steam page says it imports Wallpaper Engine web, video and scene wallpapers, with scene support that varies by wallpaper; some scenes also need files from Wallpaper Engine itself. It came out on 16 September 2026. [Mirage](${S.mirage}) is a free, open-source app (GPL-3.0) for macOS 14.2 or later on Intel and Apple silicon, and its README lists Wallpaper Engine scenes, videos and web pages too. We haven't tested either one. [Open-source live wallpaper apps for Mac](/blog/open-source-live-wallpaper-mac) compares it with eight others.`,
    },
    {
      type: "p",
      text: `**To keep the loop on the Lock Screen**, [Phosphene](${S.phosphene}) is a free, open-source app (MIT) for macOS 26 or later on Intel and Apple silicon. It turns video wallpapers and many scenes you download through Steam for Windows into looping videos. Its [guide](${PHOSPHENE_WE_URL}) says sound, text and clocks are left out, and web wallpapers, application wallpapers and 3D scenes don't work yet. Its README names Sevoflurane, CrossOver and Whisky as ways to run that Steam on a Mac.`,
    },
    {
      type: "p",
      text: `**[Wallux](${WALLUX_IMPORT_URL})** has an importer in beta. Its site says video wallpapers import directly, supported scenes keep selected effects, and web wallpapers aren't supported yet. We haven't tested Phosphene or Wallux.`,
    },
    { type: "h2", text: "Option 2: Windows in a virtual machine" },
    {
      type: "p",
      text: `Microsoft names Parallels Desktop versions 18, 19 and 20 as authorized for running the Arm versions of Windows 11 Pro and Enterprise on Apple M1, M2 and M3 Macs, and warns that Windows on Arm limits some games and apps, including those that rely on DirectX 12 ([Microsoft Support](${S.windowsOnAppleSilicon})). Wallpaper Engine would then decorate the Windows desktop inside the virtual machine's window, not the desktop behind your Mac apps, and Windows needs its own license. On an Intel Mac, [Boot Camp](${WE_BOOT_CAMP_URL}) installs Windows alongside macOS instead, with the same result: Wallpaper Engine animates Windows, not macOS. Wallpaper Engine doesn't list compatibility layers such as CrossOver as supported either. We haven't tested either route.`,
    },
    { type: "h2", text: "Option 3: a native Mac live wallpaper app" },
    {
      type: "p",
      text: `If you mostly used Wallpaper Engine for video loops, a native app gives you the same look plus Mac features such as the Lock Screen, without Wallpaper Engine. [MacWall](/download) has a catalog of ${macwallCatalog.liveCountLabel} curated live wallpaper entries (most labeled 4K), plays your own ${macwallImportFormatsLabel} files during the trial or with Pro, and puts motion on the Lock Screen and Screen Saver on ${macwallLockScreenMacOSVersion} or later. The other native options, each with its own sourced price:`,
    },
    {
      type: "table",
      columns: ["App", "Price (US)", "Needs", "Notes"],
      rows: [
        [
          "**MacWall**",
          `${price.proRegular} one-time in the US for ${price.proMacs} Macs; 3-day free trial`,
          MACWALL_PLATFORMS,
          "Curated catalog; Lock Screen and screen saver on macOS 26+",
        ],
        [
          `[iWallpaper](/alternatives/iwallpaper)`,
          "Free; Remove watermark $4.99 (in-app purchase)",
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
          "Free version with a watermark; $1.99/month, $14.99/year or $29.99 lifetime",
          "macOS 15+, Apple silicon only",
          "Community library; Lock Screen video",
        ],
        [
          `[Wallspace](/alternatives/macwall-vs-wallspace)`,
          "Free plan; Pro $12.99 one-time for one Mac",
          "macOS 15+",
          "Curated library; Lock Screen with Pro on macOS 26+",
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
      caption: `Regular US prices from each developer's site or the US Mac App Store, read on ${RECHECKED}.`,
    },
    {
      type: "p",
      text: "For more apps, with every price and macOS version, see [the best live wallpaper apps for Mac](/compare#live-wallpaper-apps).",
    },
    { type: "h2", text: "What is the Mac equivalent of Wallpaper Engine?" },
    {
      type: "p",
      text: "No single Mac app does everything Wallpaper Engine does, so pick by the job:",
    },
    {
      type: "ul",
      items: [
        "**Play Workshop wallpapers you own**: WallpaperMachine on Apple silicon (free), or LiveWall ($5.99) or Mirage (free) on Intel.",
        "**Video loops on the desktop and Lock Screen**: MacWall, Backdrop, or Wallspace with Pro. All three also play your own clips.",
        "**A web page as the wallpaper**: Plash (free). Its App Store version needs macOS 26.4.",
        "**Clocks and weather on the desktop**: Live Wallpaper Engine HD.",
        "**Motion with nothing to install**: macOS's own aerials, which animate as you lock or unlock, in System Settings > Wallpaper. [Live vs dynamic vs aerial wallpapers](/blog/dynamic-wallpaper-vs-live-wallpaper-mac) explains the difference.",
      ],
    },
    {
      type: "p",
      text: "Used Lively Wallpaper on Windows instead? It has no Mac version either. [Lively Wallpaper on a Mac](/alternatives/lively-wallpaper-mac) lists the free apps that come closest.",
    },
    { type: "h2", text: "Wallpaper Engine vs MacWall" },
    {
      type: "table",
      columns: ["", "Wallpaper Engine", "MacWall"],
      rows: [
        ["Developer", "Wallpaper Engine Team", "MacWall"],
        [
          "Price model",
          "$4.99 one-time on Steam (US)",
          regularPriceSummary(price),
        ],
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
        ["Mac Lock Screen", "No Mac version", MACWALL_LOCK_AND_SAVER],
      ],
      caption: `Wallpaper Engine facts from Steam, its help center and wallpaperengine.io, accessed ${RECHECKED}. The price is the regular one; Steam runs sales.`,
    },
    { type: "h2", text: "Where Wallpaper Engine is the better fit" },
    {
      type: "p",
      text: `If you also use a Windows PC, Wallpaper Engine costs less: its regular US price is $4.99 on Steam, against ${price.proRegular} for MacWall. It plays 3D and 2D animations, websites and some applications as well as video, its Steam page says the Workshop has over a million free wallpapers, and it has an Android companion app. It just won't run on the Mac itself.`,
    },
    { type: "h2", text: "Moving your own clips over" },
    {
      type: "ol",
      items: [
        `Copy the video files you made yourself or have the rights to use. Wallpaper Engine's Steam page lists MP4, WebM, AVI, M4V, MOV and WMV for local video wallpapers; MacWall imports ${macwallImportFormatsLabel}. Only move files you own: Workshop wallpapers from other people stay under their terms.`,
        "[Download MacWall](/download) and start the 3-day trial to test the catalog on your displays.",
        "During the trial or with Pro, import your clips into the Library and assign a different one to each display if you like. The [import guide](/docs/import-your-own-videos) covers formats and encoding.",
      ],
    },
    {
      type: "p",
      text: "Scene, web and application wallpapers don't convert by copying or renaming files; [which Wallpaper Engine files work on a Mac](/blog/wallpaper-engine-files-mac) goes through each type. If a scene is your own work, recording it on Windows as a seamless video loop is the nearest you can get in a video wallpaper app, without the interactivity. Convert other formats to an H.264 or HEVC MP4 at your display's resolution first; [video formats and codecs](/blog/video-formats-and-codecs) has the export settings.",
    },
    { type: "h2", text: "Sources" },
    {
      type: "ul",
      items: [
        sourceItem("Wallpaper Engine on Steam", S.wallpaperEngineSteam),
        sourceItem(
          "Wallpaper Engine help: Wallpaper Engine on Linux or Mac OS",
          S.wallpaperEngineHelpMac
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
        sourceItem("WallpaperMachine on GitHub", S.wallpaperMachine),
        sourceItem("LiveWall Wallpaper for Mac on Steam", S.liveWall),
        sourceItem("Mirage on GitHub", S.mirage),
        sourceItem("Phosphene on GitHub", S.phosphene),
        sourceItem("Phosphene: Wallpaper Engine wallpapers", PHOSPHENE_WE_URL),
        sourceItem("Wallux: Wallpaper Engine import", WALLUX_IMPORT_URL),
        sourceItem(
          "Microsoft Support: Options for using Windows 11 with Mac computers with Apple M1, M2 and M3 chips",
          S.windowsOnAppleSilicon
        ),
        sourceItem("iWallpaper on the Mac App Store", S.iwallpaper),
        sourceItem(
          "Live Wallpaper Engine HD on the Mac App Store",
          S.liveWallpaperEngineHd
        ),
        sourceItem("Backdrop by Cindori", S.backdrop),
        sourceItem("Wallspace", S.wallspace),
        sourceItem("Wallper", S.wallper),
        sourceItem("Wallux", S.wallux),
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
        "No. Its Steam page lists Windows 10 and Windows 11 only, and its help center says it is available for Windows and Android. On a Mac, WallpaperMachine (Apple silicon) and LiveWall (Apple silicon and Intel) play many Wallpaper Engine wallpapers, or you can use a native app with its own loops, such as MacWall, Backdrop or Wallspace.",
    },
    {
      question: "Is there a Wallpaper Engine for MacBook?",
      answer:
        "No. There is no macOS version for any Mac, MacBook included. Native apps such as MacWall play video wallpapers on MacBook Air and MacBook Pro running macOS 15 or later.",
    },
    {
      question: "Can I use my Wallpaper Engine wallpapers on Mac?",
      answer: `WallpaperMachine, a free open-source app, plays many Wallpaper Engine scene, video and web wallpapers on Apple silicon Macs if your Steam account owns Wallpaper Engine. On an Intel Mac, LiveWall ($5.99 on Steam) imports the same three types, and so does Mirage, a free open-source app, per its README. Compatibility varies by wallpaper. MacWall can't open Wallpaper Engine projects, but it can import ${macwallImportFormatsLabel} clips you made or have the rights to use during the trial or with Pro.`,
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
      answer: `Wallpaper Engine is $4.99 one-time on Steam in the US, for Windows. MacWall Pro, for Mac, is a one-time license for ${PRO_MACS} to ${MAX_MACS} Macs after a free 3-day trial; the pricing page shows today's price, including any running sale.`,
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
  title: "Backdrop for Mac vs MacWall: Is Backdrop Free?",
  headline: "MacWall vs Backdrop",
  description:
    "Is Backdrop free? It has a free version with a watermark. Compare its plans, Lock Screen, library and Mac requirements with MacWall, from dated sources.",
  keywords: [
    "backdrop mac",
    "backdrop app mac",
    "is backdrop free",
    "macwall vs backdrop",
    "backdrop alternative mac",
    "backdrop cindori alternative",
  ],
  publishedAt: "2026-07-13",
  updatedAt: COMPARISONS_RECHECKED_ISO,
  sections: [
    {
      type: "p",
      text: `**Backdrop is free to download and try on a Mac, but the free version puts a watermark on your wallpaper.** Paying removes it: $1.99 a month, $14.99 a year or $29.99 once in the US, for up to three of your own Macs, per Cindori's [Backdrop page](${S.backdrop}) and [store](${S.backdropStore}). It needs Apple silicon and macOS 15.`,
    },
    {
      type: "p",
      text: `MacWall has no free version. After a 3-day trial it is ${price.proRegular} once in the US for ${price.proMacs} Macs. Extra Macs cost more, up to ${price.maxMacs} on one license. It needs macOS 15 and also runs on Intel Macs. Both apps play video on the desktop and the Lock Screen.`,
    },
    {
      type: "p",
      text: `This page is about Backdrop by Cindori. The Mac App Store also has an unrelated [Backdrop](${BACKDROP_UTILITY_URL}) by Apps From Outer Space, a utility that fills your screen with a plain color or picture.`,
    },
    {
      type: "table",
      columns: ["", "MacWall", "Backdrop"],
      rows: [
        ["Developer", "MacWall", "Cindori AB"],
        [
          "Price model",
          regularPriceSummary(price),
          "$1.99/month, $14.99/year or $29.99 lifetime, for up to 3 Macs",
        ],
        [
          "Free use",
          "3 days of the full catalog, no card",
          "Free version with a watermark and a limited number of wallpapers",
        ],
        [
          "Refunds",
          MACWALL_REFUND,
          "Within 14 days, but only before you activate the license",
        ],
        [
          "Platforms",
          MACWALL_PLATFORMS,
          "macOS 15+ on Apple silicon, macOS 27 included; interactive scenes need macOS 26",
        ],
        ["Lock Screen", MACWALL_LOCK_AND_SAVER, "Video"],
        [
          "Library",
          `Catalog of ${macwallCatalog.liveCountLabel} curated live wallpaper entries, most labeled 4K`,
          "“Thousands of community-created live wallpapers”",
        ],
        [
          "Your own videos",
          `Import ${macwallImportFormatsLabel} during the trial or with Pro`,
          "Custom video import",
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
        [
          "Full-screen apps",
          "Pauses behind them while MacWall is open",
          "Pauses behind them",
        ],
      ],
      caption: `Backdrop facts from cindori.com, accessed ${RECHECKED}, in USD; Backdrop's store shows local prices by region.`,
    },
    { type: "h2", text: "Which Macs run Backdrop?" },
    {
      type: "p",
      text: "The current Backdrop runs on Apple silicon Macs with macOS 15 or later, including macOS 27. On an Intel Mac, Cindori says Backdrop 2 keeps working. MacWall runs on Intel with macOS 15 or later, but its Lock Screen video there needs macOS 26 and [System Wallpaper playback](/docs/live-lock-screen-and-screen-saver).",
    },
    {
      type: "p",
      text: "**Test before you activate.** Activating a Backdrop license ends the right to a refund, so use the free version first to check your displays and Lock Screen.",
    },
    { type: "h2", text: "Pick Backdrop if" },
    {
      type: "ul",
      items: [
        "You want to try an app with a watermark before you decide to pay.",
        "You prefer a monthly or yearly plan to paying upfront.",
        "You want to search by style, color, mood, resolution or creator; Backdrop lists all of these filters.",
        "You want playlists with scheduling.",
      ],
    },
    { type: "h2", text: "Pick MacWall if" },
    {
      type: "ul",
      items: [
        price.proRegularCents < 2999
          ? `You want a one-time price below Backdrop's $29.99 lifetime plan: ${price.proRegular} for ${price.proMacs} Macs.`
          : `You want one license for ${price.proMacs} to ${price.maxMacs} Macs.`,
        "You have an Intel Mac. The current Backdrop needs Apple silicon. For Lock Screen video on Intel, use System Wallpaper playback on macOS 26.",
        "You like the categories in the [catalog](/wallpapers): anime, cars, nature, space, dark and more.",
        "You want Bend on an Apple silicon MacBook, music scenes with synced lyrics, or a live Screen Saver as well as the Lock Screen.",
      ],
    },
    { type: "h2", text: "Backdrop alternatives, by reason" },
    {
      type: "ul",
      items: [
        `**You have an Intel Mac**: MacWall (macOS 15 or later) or [Wallper](/alternatives/macwall-vs-wallper) (macOS 14.6 or later).`,
        `**You want to pay once, for less than Backdrop's $29.99**: MacWall is ${price.proRegular} for ${price.proMacs} Macs, [Wallspace](/alternatives/macwall-vs-wallspace) Pro is $12.99 for one Mac and Wallper Pro is $14.99 for three.`,
        `**You want no watermark without paying**: Wallspace's [free library](${S.wallspacePricing}). Lock Screen video and your own clips need its Pro license.`,
        `**You want everything free**: [Muro](${S.muro}) runs on macOS 14 or newer, Intel included, with Lock Screen video on macOS 26. Its code is public, but not under an open-source license. Apple hasn't notarized it, so macOS blocks the first launch until you allow it in Privacy & Security. We haven't tested it.`,
      ],
    },
    { type: "h2", text: "Performance" },
    {
      type: "p",
      text: "Backdrop's page says it uses under 0.3% CPU on a 10-core M1 Max, which its footnote says Activity Monitor shows as 3%. MacWall decodes video in hardware and, while it is open, pauses behind full-screen apps. Neither of us publishes an independent head-to-head test, so compare both in Activity Monitor on your own Mac; the [performance guide](/docs/performance-and-battery) shows how.",
    },
    {
      type: "p",
      text: "More comparisons: [MacWall vs Wallspace](/alternatives/macwall-vs-wallspace), [MacWall vs Wallper](/alternatives/macwall-vs-wallper), [iWallpaper vs MacWall](/alternatives/iwallpaper) and [the best live wallpaper apps for Mac](/compare#live-wallpaper-apps).",
    },
    { type: "h2", text: "Sources" },
    {
      type: "ul",
      items: [
        sourceItem("Backdrop by Cindori", S.backdrop),
        sourceItem("Backdrop store", S.backdropStore),
        sourceItem(
          "Backdrop by Apps From Outer Space on the Mac App Store",
          BACKDROP_UTILITY_URL
        ),
        sourceItem("Wallspace pricing", S.wallspacePricing),
        sourceItem("Wallper pricing", S.wallperPricing),
        sourceItem("Muro on GitHub", S.muro),
      ],
    },
    { type: "p", text: MACWALL_FACTS_NOTE },
  ],
  faq: [
    {
      question: "Is MacWall cheaper than Backdrop?",
      answer:
        PRO_REGULAR_CENTS < 2999
          ? `As a one-time purchase, yes: MacWall Pro for ${PRO_MACS} Macs costs less than Backdrop's $29.99 lifetime license, and the pricing page shows today's price. Backdrop also sells $1.99 monthly and $14.99 yearly plans, which cost less upfront.`
          : `MacWall Pro is a one-time license for ${PRO_MACS} to ${MAX_MACS} Macs; the pricing page shows today's price. Backdrop sells $1.99 monthly, $14.99 yearly and $29.99 lifetime plans.`,
    },
    {
      question: "Is Backdrop free?",
      answer:
        "Backdrop is free to download and try. The free version shows a watermark on your wallpaper and limits how many wallpapers you can use; a paid plan removes both limits.",
    },
    {
      question: "Can I get a refund on Backdrop?",
      answer: `Within 14 days of buying, and only if you haven't activated the license, per Cindori's store. MacWall refunds within ${macwall.refundWindowDays} days, also after activation.`,
    },
    {
      question: "Do both work on the Mac Lock Screen?",
      answer: `Yes. Both list Lock Screen video. MacWall's needs ${macwallLockScreenMacOSVersion} or later, and System Wallpaper playback on an Intel Mac. Both rely on macOS wallpaper behavior that Apple can change in updates.`,
    },
    {
      question: "Can I use my own videos in both apps?",
      answer: `Yes. Backdrop lists custom video import, and MacWall imports ${macwallImportFormatsLabel} files during the trial or with Pro.`,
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
  title: "Wallspace for Mac vs MacWall: Free Plan and Price",
  headline: "MacWall vs Wallspace",
  description:
    "Is Wallspace free? Its free plan, one-time Pro price, Lock Screen and library compared with MacWall, from dated sources, and when Wallspace fits better.",
  keywords: [
    "wallspace",
    "wallspace app",
    "is wallspace free",
    "wallspace alternative mac",
    "macwall vs wallspace",
    "apps like wallspace mac",
  ],
  publishedAt: "2026-07-13",
  updatedAt: COMPARISONS_RECHECKED_ISO,
  sections: [
    {
      type: "p",
      text: `**Wallspace is free to use, with its curated library and no time limit, watermark or account.** Wallspace Pro is $12.99 once for one Mac. It adds Lock Screen wallpapers, automatic changes, premium collections and your own videos, per its [pricing page](${S.wallspacePricing}).`,
    },
    {
      type: "p",
      text: `MacWall has no free plan. After a 3-day trial, Pro is ${price.proRegular} once in the US for ${price.proMacs} Macs. Extra Macs cost more, up to ${price.maxMacs} on one license. Both are native Mac apps that need macOS 15, and macOS 26 for Lock Screen video. If a free library on the desktop is all you want, Wallspace is the better pick.`,
    },
    {
      type: "table",
      columns: ["", "MacWall", "Wallspace"],
      rows: [
        ["Developer", "MacWall", "Tangent Labs LLP"],
        [
          "Price model",
          regularPriceSummary(price),
          "Free plan; Pro $12.99 one-time for one Mac",
        ],
        [
          "Free use",
          "3-day trial, then Pro",
          "The curated library, with no time limit, watermark or download cap",
        ],
        [
          "Macs per license",
          `${price.proMacs}, or up to ${price.maxMacs} if you buy more`,
          "1; also sold in packs of 2, 3 or 5 licenses",
        ],
        ["Refunds", MACWALL_REFUND, "Full refund within 5 days"],
        ["Platforms", MACWALL_PLATFORMS, "macOS 15+"],
        [
          "Lock Screen",
          MACWALL_LOCK_AND_SAVER,
          "Video on macOS 26 or later, with Pro",
        ],
        [
          "Library",
          `Catalog of ${macwallCatalog.liveCountLabel} curated live wallpaper entries, most labeled 4K`,
          "5,000+ curated wallpapers",
        ],
        [
          "Your own videos",
          `${macwallImportFormatsLabel} during the trial or with Pro`,
          "Your own MP4 files, with Pro",
        ],
        [
          "Multiple displays",
          "Different loop per display, or the same on all",
          "Different per display, or mirrored",
        ],
        [
          "Rotation",
          "Shuffle, and Playlists by time of day",
          "Automatic changes and playlists, with Pro",
        ],
        ["Install", "DMG from macwall.app", "Direct download or Homebrew"],
        [
          "Account",
          "None; the trial asks for an email",
          "No login; also says no ads or tracking",
        ],
      ],
      caption: `Wallspace facts from wallspace.app, accessed ${RECHECKED}. $12.99 is its regular price; the site showed a holiday discount that day.`,
    },
    { type: "h2", text: "Pick Wallspace if" },
    {
      type: "ul",
      items: [
        "You want a free plan and don't need the Lock Screen or your own videos.",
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
    { type: "h2", text: "Wallspace alternatives, by reason" },
    {
      type: "ul",
      items: [
        `**You have more than one Mac**: one license covers ${price.proMacs} Macs with MacWall (${price.proRegular}), three with [Wallper](${S.wallperPricing}) Pro ($14.99) and up to three with [Backdrop](${S.backdrop}) ($29.99 once, or a subscription). Wallspace Pro is sold per Mac.`,
        `**You want the loop as your screen saver too**: MacWall or Wallper, on macOS 26 or later. Wallspace's pricing page lists the Lock Screen but no screen saver.`,
        `**You want open source**: [Phosphene](${S.phosphene}) is free (MIT) and plays your own videos on the desktop and Lock Screen. It needs macOS 26. We haven't tested it.`,
        "**You want a web page as your wallpaper**: [Plash](/alternatives/plash) is free and shows a website. Its App Store version needs macOS 26.4; its developer's site keeps older ones.",
      ],
    },
    {
      type: "h2",
      text: "Wallspace or Backdrop?",
      id: "wallspace-or-backdrop",
    },
    {
      type: "p",
      text: "For free use, Wallspace gives you more: its free plan has no watermark, while Backdrop shows one until you pay. Both sell a one-time license, Wallspace Pro at $12.99 for one Mac and Backdrop at $29.99 for up to three, and Backdrop also has monthly and yearly plans. Backdrop needs an Apple silicon Mac. The [comparison table](/compare#live-wallpaper-apps) puts both next to the other Mac apps.",
    },
    { type: "h2", text: "Performance" },
    {
      type: "p",
      text: "Wallspace says it uses under 2% CPU. Both apps decode video in hardware, and neither of us publishes an independent head-to-head test. Compare them in Activity Monitor on your own Mac; the [performance guide](/docs/performance-and-battery) shows how.",
    },
    {
      type: "p",
      text: "More comparisons: [MacWall vs Backdrop](/alternatives/macwall-vs-backdrop), [MacWall vs Wallper](/alternatives/macwall-vs-wallper), [iWallpaper vs MacWall](/alternatives/iwallpaper) and [every Mac wallpaper app](/compare).",
    },
    { type: "h2", text: "Sources" },
    {
      type: "ul",
      items: [
        sourceItem("Wallspace", S.wallspace),
        sourceItem("Wallspace pricing", S.wallspacePricing),
        sourceItem("Wallspace comparison", S.wallspaceCompare),
        sourceItem("Backdrop by Cindori", S.backdrop),
        sourceItem("Backdrop store", S.backdropStore),
        sourceItem("Wallper pricing", S.wallperPricing),
        sourceItem("Phosphene on GitHub", S.phosphene),
        sourceItem("Plash on the Mac App Store", S.plashAppStore),
      ],
    },
    { type: "p", text: MACWALL_FACTS_NOTE },
  ],
  faq: [
    {
      question: "Is Wallspace free?",
      answer:
        "Yes. The free plan has the curated library with no time limit, watermark, account or ads. Wallspace Pro, $12.99 one-time for one Mac, adds the Lock Screen, automatic changes, premium collections and your own videos, per its site.",
    },
    {
      question: "Which is cheaper, MacWall or Wallspace?",
      answer: `Wallspace Pro is $12.99 one-time in the US for one Mac. MacWall Pro's regular US price is ${
        PRO_REGULAR_CENTS === WALLSPACE_PRO_CENTS
          ? "the same"
          : PRO_REGULAR_CENTS < WALLSPACE_PRO_CENTS
            ? "lower"
            : "higher"
      } for ${PRO_MACS} Macs (one license can cover up to ${MAX_MACS}). Check both pricing pages for today's price. Wallspace has a free plan; MacWall has a 3-day trial.`,
    },
    {
      question: "Can I use Wallspace Pro on more than one Mac?",
      answer: `Yes, with one license per Mac: Wallspace sells packs of 2, 3 and 5. One MacWall Pro license covers ${PRO_MACS} Macs and can be bought for up to ${MAX_MACS}.`,
    },
    {
      question: "Does MacWall require an account?",
      answer: `No. MacWall has no accounts. The free trial asks for an email address but no card, and a Pro license is a key that activates on ${PRO_MACS} to ${MAX_MACS} Macs, depending on the license you buy.`,
    },
    {
      question: "Do both work on the Lock Screen?",
      answer:
        "Yes, on macOS 26 or later. Wallspace includes it with Pro; MacWall includes it in the trial and with Pro, and adds a live Screen Saver. On an Intel Mac, MacWall needs System Wallpaper playback for both.",
    },
    {
      question: "Is MacWall lighter than Wallspace?",
      answer:
        "Both use hardware video decoding. Wallspace says it uses under 2% CPU, and neither of us publishes an independent head-to-head test. Compare them in Activity Monitor on your own Mac.",
    },
  ],
}))

const WALLPER_PRO_CENTS = 1499

export const macwallVsWallperPage = salePricedPage((price) => ({
  slug: "macwall-vs-wallper",
  pathname: "/alternatives/macwall-vs-wallper",
  title: "Wallper vs MacWall: Price, Trial and Lock Screen",
  headline: "MacWall vs Wallper",
  description:
    "Wallper and MacWall compared on price, trial length, macOS version, library size, Lock Screen and lyrics, from dated sources, and when Wallper fits better.",
  keywords: [
    "wallper",
    "wallper app",
    "wallper mac app",
    "wallper alternative mac",
    "macwall vs wallper",
    "wallper vs macwall",
  ],
  publishedAt: "2026-12-26",
  updatedAt: COMPARISONS_RECHECKED_ISO,
  sections: [
    {
      type: "p",
      text: `**Wallper has the longer trial, the larger library and support for macOS 14.6. MacWall's one-time license can cover more Macs than Wallper's personal plans, and it shows synced lyrics on the Lock Screen.** Wallper Pro is $14.99 one-time for 3 Macs after a 7-day trial, per its [pricing page](${S.wallperPricing}). MacWall Pro is ${price.proRegular} one-time for ${price.proMacs} Macs after a 3-day trial; extra Macs cost more, up to ${price.maxMacs} on one license. Neither app has a free plan, and both need macOS 26 for Lock Screen video.`,
    },
    {
      type: "table",
      columns: ["", "MacWall", "Wallper"],
      rows: [
        ["Developer", "MacWall", "Sandimax LLC"],
        [
          "Price model",
          regularPriceSummary(price),
          "Pro $14.99 one-time for 3 Macs; Pro+ $24.99 one-time for 5 Macs; per-seat plans for teams",
        ],
        [
          "Trial",
          "3 days, no card; asks for an email",
          "7 days, no card and no login; then the app locks until you buy",
        ],
        ["Refunds", MACWALL_REFUND, "14-day money-back guarantee"],
        [
          "Platforms",
          MACWALL_PLATFORMS,
          "macOS 14.6+ (Apple silicon and Intel)",
        ],
        [
          "Lock Screen",
          MACWALL_LOCK_AND_SAVER,
          "Video on macOS 26 or later, plus screen saver",
        ],
        [
          "Library",
          `Catalog of ${macwallCatalog.liveCountLabel} curated live wallpaper entries, most labeled 4K`,
          "3,300+ wallpapers; its FAQ lists Full HD and 4K",
        ],
        [
          "Your own videos",
          `${macwallImportFormatsLabel} during the trial or with Pro`,
          "MP4 (H.264 or HEVC)",
        ],
        [
          "Multiple displays",
          "Different loop per display, or the same on all",
          "Different wallpaper per display",
        ],
        [
          "Music on the desktop",
          "8 scenes, 21 lyric styles",
          "12 layouts, two of them with synced lyrics",
        ],
        [
          "Music on the Lock Screen",
          "Cover and synced lyrics, while MacWall is open",
          "The song's colors as a moving gradient, macOS 26 or later; no lyrics",
        ],
        [
          "On battery",
          "Keeps playing; Pause on battery is a setting",
          "Pauses by default; you can change it",
        ],
      ],
      caption: `Wallper facts from wallper.app, accessed ${RECHECKED}, in USD; its pricing page shows local prices by region and says sales tax is added at checkout where it applies.`,
    },
    { type: "h2", text: "Pick Wallper if" },
    {
      type: "ul",
      items: [
        "You want a week to try the app before you pay, or a longer refund window.",
        "Your Mac runs macOS 14.6 Sonoma. MacWall needs macOS 15 Sequoia.",
        "You want the larger library.",
        "You want to make your own live wallpapers; Wallper has a built-in Studio, with full export in Pro.",
        "You want more music layouts, including several with a record player.",
        "You need it for a café, studio or office. Wallper sells per-seat plans with central admin. MacWall's [terms](/legal/terms) limit its catalog wallpapers to personal, non-commercial use.",
      ],
    },
    { type: "h2", text: "Pick MacWall if" },
    {
      type: "ul",
      items: [
        `You want one license for ${price.proMacs} to ${price.maxMacs} Macs.`,
        "You want synced lyrics on the Lock Screen as well as the desktop, or more lyric styles to choose from.",
        "You want [Bend](/bend) on an Apple silicon MacBook, or the Notch Hub.",
        "You like what is in the [MacWall catalog](/wallpapers).",
      ],
    },
    { type: "h2", text: "Lyrics in both apps" },
    {
      type: "p",
      text: `Both apps can show synced lyrics on the desktop for Apple Music and Spotify. Wallper has two lyric layouts and also names YouTube Music in the browser, per its [lyrics guide](${S.wallperLyrics}). MacWall has 21 lyric styles and can also float lyrics over your apps or show them in the menu bar. Not every song has synced lyrics in either app.`,
    },
    { type: "h2", text: "Performance" },
    {
      type: "p",
      text: `Wallper's [performance page](${S.wallperPerformance}) gives 5% CPU or less for a 4K HEVC video and 1 to 3% extra battery drain, from its own testing on Apple silicon. Both apps decode video in hardware and pause behind full-screen apps; MacWall does this while it is open. Neither of us publishes an independent head-to-head test. Compare them in Activity Monitor on your own Mac; the [performance guide](/docs/performance-and-battery) shows how.`,
    },
    {
      type: "p",
      text: "More comparisons: [MacWall vs Wallspace](/alternatives/macwall-vs-wallspace), [MacWall vs Backdrop](/alternatives/macwall-vs-backdrop) and [every Mac wallpaper app](/compare).",
    },
    { type: "h2", text: "Sources" },
    {
      type: "ul",
      items: [
        sourceItem("Wallper", S.wallper),
        sourceItem("Wallper pricing", S.wallperPricing),
        sourceItem("Wallper FAQ", S.wallperFaq),
        sourceItem("Wallper performance", S.wallperPerformance),
        sourceItem("Wallper music wallpaper guide", S.wallperMusic),
        sourceItem("Wallper lyrics wallpaper guide", S.wallperLyrics),
      ],
    },
    { type: "p", text: MACWALL_FACTS_NOTE },
  ],
  faq: [
    {
      question: "Is Wallper free?",
      answer:
        "Not after the trial. Wallper is free for 7 days with no card, then the app locks until you buy a license: Pro is $14.99 one-time for 3 Macs, per its pricing page. MacWall works the same way with a shorter, 3-day trial.",
    },
    {
      question: "Which is cheaper, MacWall or Wallper?",
      answer: `Wallper Pro is $14.99 one-time in the US for 3 Macs. MacWall Pro's regular US price is ${
        PRO_REGULAR_CENTS === WALLPER_PRO_CENTS
          ? "the same"
          : PRO_REGULAR_CENTS < WALLPER_PRO_CENTS
            ? "lower"
            : "higher"
      } for ${PRO_MACS} Macs, and one license can cover up to ${MAX_MACS}. Check both pricing pages for today's price.`,
    },
    {
      question: "Do both work on the Mac Lock Screen?",
      answer:
        "Yes. Both play video on the Lock Screen on macOS 26 or later. On an Intel Mac, MacWall's Lock Screen video needs System Wallpaper playback.",
    },
    {
      question: "Do both show song lyrics?",
      answer:
        "Yes, both show synced lyrics on the desktop for Apple Music and Spotify. MacWall can also show them on the Lock Screen while it is open. Wallper says its Lock Screen option shows the song's colors without lyrics.",
    },
    {
      question: "Does Wallper work on macOS Sonoma?",
      answer:
        "Yes, on macOS 14.6 or later, per its site; its Lock Screen video needs macOS 26. MacWall needs macOS 15 Sequoia or later, so on Sonoma Wallper is the one that runs.",
    },
    {
      question: "Is MacWall affiliated with Wallper?",
      answer:
        "No. MacWall is an independent Mac app and is not affiliated with Wallper or Sandimax LLC.",
    },
  ],
}))

export const livelyWallpaperMacPage = salePricedPage((price) => ({
  slug: "lively-wallpaper-mac",
  pathname: "/alternatives/lively-wallpaper-mac",
  title: "Lively Wallpaper for Mac: Is There a Mac Version?",
  headline: "Lively Wallpaper for Mac",
  description:
    "No Mac version of Lively Wallpaper exists. These Mac apps do the same job: free picks, one open-source option and MacWall, with prices and dated sources.",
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
      text: `**There is no Mac version of Lively Wallpaper; it runs only on Windows.** The closest free picks on a Mac are Muro or Wallspace for video and Plash for web pages. MacWall is a paid Mac app with a 3-day trial. Lively's [GitHub README](${S.lively}) lists a Microsoft Store version (Windows 10 version 1809 or newer) and an installer (version 1903 or newer), and doesn't mention macOS.`,
    },
    { type: "h2", text: "Free options on a Mac" },
    {
      type: "p",
      text: "Lively is free, so start with the free Mac apps, sorted by what you used it for. The details come from each app's own page; we haven't tested the apps ourselves.",
    },
    {
      type: "ul",
      items: [
        "**Video, from a ready library**: [Wallspace](/alternatives/macwall-vs-wallspace) has a free plan with no watermark. Needs macOS 15. Your own videos and the Lock Screen need Pro, $12.99 once for one Mac.",
        `**Your own videos, or interactive wallpapers**: [Muro](${S.muro}) is free with no paid tier. It imports videos and HTML pages, and some of its wallpapers follow the pointer. Needs macOS 14, on Intel or Apple silicon. Its code is public, but not under an open-source license. Apple hasn't notarized it, so macOS blocks the first launch until you allow it in Privacy & Security.`,
        `**Open source**: [Phosphene](${S.phosphene}) (MIT) plays your own videos on the desktop and Lock Screen and needs macOS 26. [WallpaperMachine](${S.wallpaperMachine}) (GPL-3.0) plays Wallpaper Engine wallpapers and needs macOS 15 and Apple silicon; Workshop downloads need a Steam account that owns [Wallpaper Engine](${S.wallpaperEngineSteam}).`,
        "**A website**: [Plash](/alternatives/plash) is free and shows a web page as your wallpaper. Its App Store version needs macOS 26.4; its developer's site keeps older ones.",
        `**From the Mac App Store**: [Wallnetic](${S.wallnetic}) is free with no in-app purchases listed. Needs macOS 13.`,
        "**Free to try**: [Backdrop](/alternatives/macwall-vs-backdrop) puts a watermark on your wallpaper until you pay. Needs macOS 15 and Apple silicon.",
      ],
    },
    { type: "h2", text: "Lively Wallpaper and MacWall compared" },
    {
      type: "table",
      columns: ["", "Lively Wallpaper", "MacWall"],
      rows: [
        ["Developer", "lively-community (GitHub)", "MacWall"],
        [
          "Price model",
          "Free, open source (GPL-3.0)",
          regularPriceSummary(price),
        ],
        [
          "Platforms",
          "Windows 10 (1903+ installer, 1809+ Microsoft Store) and Windows 11; no Mac version",
          MACWALL_PLATFORMS,
        ],
        ["Runs on a Mac", "No", "Yes"],
        ["Mac Lock Screen", "No Mac version", MACWALL_LOCK_AND_SAVER],
      ],
      caption: `Lively facts from its GitHub README, accessed ${RECHECKED}.`,
    },
    { type: "h2", text: "What MacWall adds" },
    {
      type: "ul",
      items: [
        "Native Swift app, built only for macOS",
        `Import the same video files you used in Lively (${macwallImportFormatsLabel}, trial or Pro)`,
        `Catalog of ${macwallCatalog.liveCountLabel} curated live wallpaper entries, most labeled 4K, across Anime, Nature, Cars, Gaming and more`,
        "Pauses behind full-screen apps while it is open, with optional Pause on battery and Pause when your Mac is busy",
        `Live Lock Screen and Screen Saver on ${macwallLockScreenMacOSVersion} or later; Intel Macs need System Wallpaper playback for both`,
        `One-time Pro license, ${price.proRegular} in the US for ${price.proMacs} Macs, with lifetime updates`,
      ],
    },
    {
      type: "p",
      text: "Lively is the better fit if you are on Windows, or if you want a free, open-source app. MacWall is neither. For free, open-source Mac apps, see Phosphene and WallpaperMachine above, or [nine of them compared](/blog/open-source-live-wallpaper-mac). If you miss Rainmeter as well, see [what to use on a Mac](/blog/rainmeter-for-mac).",
    },
    { type: "h2", text: "Switching from Lively" },
    {
      type: "ol",
      items: [
        "Copy the video wallpapers you made or have the rights to use from your Windows PC.",
        "[Download MacWall](/download) and start the free 3-day trial.",
        "Choose Add Wallpaper → Private and add the videos to your MacWall Library.",
        "Click **Set Wallpaper** on one, or browse the [catalog](/wallpapers) for more loops.",
      ],
    },
    { type: "h2", text: "Sources" },
    {
      type: "ul",
      items: [
        sourceItem("Lively Wallpaper on GitHub", S.lively),
        sourceItem("Muro on GitHub", S.muro),
        sourceItem("Phosphene on GitHub", S.phosphene),
        sourceItem("WallpaperMachine on GitHub", S.wallpaperMachine),
        sourceItem("Wallpaper Engine on Steam", S.wallpaperEngineSteam),
        sourceItem("Wallspace pricing", S.wallspacePricing),
        sourceItem("Backdrop by Cindori", S.backdrop),
        sourceItem("Backdrop store", S.backdropStore),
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
        "Yes. Muro is free with no paid tier, Wallspace has a free plan, Wallnetic is free on the Mac App Store, and Phosphene and WallpaperMachine are free and open source. Backdrop is free to try with a watermark. Plash is free and shows a website as your wallpaper.",
    },
    {
      question: "Can I use my Lively wallpapers in MacWall?",
      answer: `Video files you made or have the rights to use, yes: MacWall imports ${macwallImportFormatsLabel} during the trial or with Pro. Interactive Lively projects do not carry over.`,
    },
    {
      question: "How much does MacWall cost?",
      answer: `MacWall is free to try for 3 days. Pro is one license, paid once, for any number of Macs from ${PRO_MACS} to ${MAX_MACS}, with no subscription. The pricing page shows today's price.`,
    },
  ],
}))

/** /screen-saver-mac: MacWall's loops as the macOS screen saver (macOS 26+). */
export const screenSaverMacPage: SeoContentPage = {
  slug: "screen-saver-mac",
  pathname: "/screen-saver-mac",
  title: "Mac Screensaver App: Your Own Video, macOS 26+",
  headline: "Live video screen savers for Mac",
  description:
    "Turn a video into your Mac screensaver on macOS 26 Tahoe or later. Use your own clip or a catalog loop, on the Lock Screen too. 3-day trial, then pay once.",
  keywords: [
    "mac screensaver app",
    "mac screensaver",
    "screensaver mac",
    "video screensaver mac",
    "live screensaver mac",
    "custom screensaver mac",
    "aerial screensaver mac",
  ],
  publishedAt: "2026-11-06",
  updatedAt: "2026-12-26",
  sections: [
    {
      type: "p",
      text: `**On macOS 26 Tahoe or later, MacWall plays the wallpaper you set on your desktop, on the Lock Screen and as the screen saver, so the screen saver is a moving video loop instead of a still or one of Apple's aerials.** Pick one from the catalog of ${macwallCatalog.liveCountLabel} live wallpaper entries, most labeled 4K, or use your own ${macwallImportFormatsOrLabel} video during the trial or with Pro. On macOS 15 Sequoia, MacWall plays on the desktop only.`,
    },
    { type: "h2", text: "How to set a video screen saver on Mac" },
    {
      type: "ol",
      items: [
        "Check your version in Apple menu > About This Mac: you need macOS 26 Tahoe or later.",
        "[Download MacWall](/download) and start the free 3-day trial, which includes the Lock Screen and screen saver.",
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
        "**MacWall App**: MacWall plays the desktop while it's open, and Apple's own Aerials player plays a converted copy of the video, without sound, on the Lock Screen and as the screen saver. Turn it on with **Show on Lock Screen and screen saver** in Settings → Lock Screen. The first time a 4K loop goes on the Lock Screen, converting it takes several seconds. An Intel Mac can't make that copy, so choose System Wallpaper there.",
        "For a separate Lock Screen and screen saver video, set a desktop wallpaper first, then open a second loop and choose **Lock Screen Only** from the menu next to Set Wallpaper. On Intel Macs, Lock Screen video needs System Wallpaper playback.",
      ],
    },
    { type: "h2", text: "Which kind of screen saver app do you need?" },
    {
      type: "table",
      columns: ["You want", "Pick", "Price", "Needs"],
      rows: [
        [
          "Apple's aerials, and nothing to install",
          "The screen savers in System Settings",
          "Free, part of macOS",
          "macOS 14 or newer",
        ],
        [
          "Apple's aerials with more control, or your own clips in a free app",
          `[Aerial](${AERIAL_URL}): overlays for the clock and weather, playlists and live camera feeds`,
          "Free, open source",
          "macOS 26 or later; an older version runs on macOS 15",
        ],
        [
          "A clock",
          `[Fliqlo](${FLIQLO_URL}): a flip clock on a black background. It runs from the menu bar, not from Screen Saver settings`,
          "Free",
          "macOS 14 or newer",
        ],
        [
          "One loop on the desktop, the Lock Screen and the screen saver, from a catalog or your own video",
          "MacWall",
          "3-day trial, then a [one-time license](/pricing)",
          `${macwallLockScreenMacOSVersion} or later; Intel Macs also need System Wallpaper playback`,
        ],
      ],
      caption: `Aerial and Fliqlo facts from their own sites, accessed ${RECHECKED}. We haven't tested either.`,
    },
    { type: "h2", text: "Your song on the Lock Screen" },
    {
      type: "p",
      text: "While music plays, MacWall can show the [song's cover and its lyrics on the Lock Screen](/blog/mac-lock-screen-music-player). Your music scene fills the Lock Screen behind the clock and password field. It is off until you turn it on with the lock button on the Music page. It steps aside when a screen saver starts, and the display stays on while the song plays. To keep the display on for the wallpaper too, turn on **With the wallpaper** in **Settings → Lock Screen**; that uses more battery.",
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
        "Apple silicon or Intel Mac; on Intel, the Lock Screen and screen saver need System Wallpaper playback",
        "MacWall Pro or the free 3-day trial, both of which include private imports",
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
          APPLE_SCREEN_SAVER_READ_ISO
        ),
        sourceItem("Aerial", AERIAL_URL),
        sourceItem("Fliqlo", FLIQLO_URL),
        sourceItem(
          "Live Wallpaper Engine HD on the Mac App Store",
          S.liveWallpaperEngineHd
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
        "Yes. Set a desktop wallpaper first, then open the video you want as your screen saver and choose Lock Screen Only from the menu beside Set Wallpaper. On Intel Macs this needs System Wallpaper playback.",
    },
    {
      question: "Does the screen saver play sound?",
      answer:
        "With System Wallpaper playback, the Lock Screen and screen saver play the wallpaper's sound, if it has any, while MacWall is open. With MacWall App playback they are silent, because Apple's Aerials player plays them.",
    },
    {
      question: "Does MacWall have a clock screen saver?",
      answer:
        "Not a clock-only one: its screen saver is a video loop. For the Lock Screen, Depth Effect adds a large clock with your wallpaper's subject in front of it. It needs macOS 26 or later, System Wallpaper playback, and Show large clock set to Never in System Settings > Wallpaper > Clock Appearance. For a plain clock screen saver, Fliqlo is a free flip clock.",
    },
    {
      question: "Is the live screen saver part of the free trial?",
      answer:
        "Yes. The 3-day trial includes the full catalog, private imports and video on the Lock Screen and screen saver. Those features need Pro when the trial ends.",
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
      `${categoryName} live wallpapers for Mac from the ${macwall.name} catalog, as video loops you can preview free and set on your desktop and Lock Screen.`,
    keywords: entry ? [...entry.keywords] : [],
    sections: [
      { type: "p", text: categoryHubIntro(categoryName, options.total) },
      ...categoryHubSections(categoryName),
    ],
    faq: entry ? entry.faq.map((item) => ({ ...item })) : [],
  }
}
