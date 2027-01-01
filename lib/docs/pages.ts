import {
  appleSources,
  sourcesBlocks,
  type PageSource,
} from "@/lib/content/sources"
import type { SeoContentPage } from "@/lib/content/types"
import {
  macwall,
  macwallBatteryPolicy,
  macwallCatalog,
  macwallImportFormatsLabel,
  macwallLockScreenMacOSVersion,
  macwallMinimumMacOSVersionLabel,
  macwallPermissions,
  macwallPlaybackModes,
  macwallRotation,
  macwallSupportedMacOS,
  macwallTrial,
} from "@/lib/macwall-site"
import {
  LICENSE_MAX_MACS,
  LICENSE_MIN_MACS,
  macsRegularPriceText,
} from "@/lib/ai/price-facts"

/**
 * Product documentation: task-oriented "how do I…" pages.
 *
 * Intent split that keeps these from cannibalising other surfaces:
 * `/docs` answers *how to use MacWall*; `/blog` explains concepts and
 * covers comparisons and news.
 *
 * Every product fact here matches the shipped app (4.5.0) and comes from the
 * constants in lib/macwall-site.ts where one exists. Give a page a new
 * `updatedAt` only when its own text changes.
 */

export type DocsSectionId =
  | "getting-started"
  | "wallpapers"
  | "music"
  | "pro"
  | "troubleshooting"
  | "developers"

export type DocsPage = SeoContentPage & {
  section: DocsSectionId
  /** Short label for hub cards and breadcrumbs. */
  navLabel: string
  publishedAt: string
  /** Day this page's text last changed (per page, never a shared date). */
  updatedAt: string
  /** Primary sources for platform claims, listed at the end of the page. */
  sources?: readonly PageSource[]
}

export const DOCS_SECTION_LABELS: Record<DocsSectionId, string> = {
  "getting-started": "Getting started",
  wallpapers: "Wallpapers",
  music: "Music and Notch Hub",
  pro: "Pro & licensing",
  troubleshooting: "Troubleshooting",
  developers: "Developers",
}

export const DOCS_SECTION_ORDER: readonly DocsSectionId[] = [
  "getting-started",
  "wallpapers",
  "music",
  "pro",
  "troubleshooting",
  "developers",
] as const

const minMacs = LICENSE_MIN_MACS
const maxMacs = LICENSE_MAX_MACS
/** Regular prices: they don't move with sales. Today's price is on /pricing. */
const proRegularPrice = macsRegularPriceText(minMacs, "default")

const systemPlayback = macwallPlaybackModes.systemWallpaper
const appPlayback = macwallPlaybackModes.app
const playbackPath = macwallPlaybackModes.settingsPath
/** "The MacWall process uses 0% CPU after you quit; macOS still decodes the video." */
const systemPlaybackCpuSentence = `${systemPlayback.cpu.charAt(0).toUpperCase()}${systemPlayback.cpu.slice(1)}.`
const power = macwallBatteryPolicy
const supportLink = `[${macwall.supportEmail}](mailto:${macwall.supportEmail})`

/** Apple's pages on the permission macOS 27.3 split in two. */
const macOS273ReleaseNotes: PageSource = {
  name: "macOS 27.3 Release Notes",
  url: "https://developer.apple.com/documentation/macos-release-notes/macos-27_3-release-notes",
  publisher: "Apple Developer",
  accessed: "2026-12-26",
}
const appProtectionOverride: PageSource = {
  name: "If an app asks for Full Disk Access or System & App Protection Override on your Mac",
  url: "https://support.apple.com/en-us/149699",
  publisher: "Apple Support",
  accessed: "2026-12-26",
}

/** Appends the page's Sources list to its sections. */
function doc(page: DocsPage): DocsPage {
  return {
    ...page,
    sections: [...page.sections, ...sourcesBlocks(page.sources)],
  }
}

export const docsPages: DocsPage[] = [
  doc({
    section: "getting-started",
    navLabel: "Install MacWall",
    slug: "install-macwall",
    pathname: "/docs/install-macwall",
    title: "Install MacWall on Mac",
    headline: "Install MacWall on your Mac",
    description:
      "Download the MacWall DMG, move it to Applications, open it from there and get a live wallpaper running in about two minutes. Works on macOS 15, 26 and 27.",
    keywords: [
      "install macwall",
      "macwall setup",
      "macwall dmg",
      "live wallpaper mac install",
      "macwall macos 27",
    ],
    publishedAt: "2026-08-02",
    updatedAt: "2026-12-26",
    sections: [
      {
        type: "p",
        text: `MacWall is a native macOS app distributed as a signed and notarized DMG. There is no App Store build, no account and no installer bundle of extras. ${macwallSupportedMacOS.summary}`,
      },
      { type: "h2", text: "Install steps" },
      {
        type: "ol",
        items: [
          "Download the latest build from [macwall.app/download](/download). The link always serves the current release.",
          "Open the downloaded `.dmg` and drag **MacWall** into your Applications folder.",
          "Eject the disk image, then open MacWall from Applications or Spotlight. Running it from the disk image is a common cause of setup problems.",
          "On first launch macOS asks you to confirm an app downloaded from the internet: click **Open**. The build is Developer ID signed and notarized by Apple.",
          "Look for MacWall on the right side of the menu bar. You can change its icon and Dock behavior in **Settings → General**.",
        ],
      },
      { type: "h2", text: "First wallpaper" },
      {
        type: "ol",
        items: [
          "Click the MacWall menu bar icon, then **Open MacWall**.",
          "Pick any wallpaper from **Home** or **Explore**, or press **⌘K** to search. Your desktop stays as it is until you choose.",
          "Click **Set Wallpaper**. MacWall downloads the video once, then plays it on your desktop with hardware decoding.",
        ],
      },
      {
        type: "p",
        text: `${macwallTrial.summary} After it, the whole app needs Pro.`,
      },
      { type: "h2", text: "Permissions" },
      {
        type: "ul",
        items: [
          `**Setting a wallpaper** requires no ${macwallPermissions.never.join(", no ")}. Review optional access in **Settings → Privacy & Permissions**.`,
          "**Music** uses Automation to read and control Apple Music or Spotify. System Audio Recording lets the [music visualizer](/blog/music-visualizer-mac) react to sound. It does not save audio or capture your screen. Music can also follow other apps that report what they play to macOS, such as a browser.",
          "The [Notch Hub](/docs/notch-hub) uses Accessibility for system popups, such as the volume. Mirror uses the camera, and download alerts use Downloads Folder access. Calendars, Focus and Location Services power their respective features. Typing a weather location avoids a location prompt. To-Do uses Reminders, and Copy Text uses Screen Recording to read the words in the area you select. Everything is read on your Mac.",
          "**Notifications and Open MacWall at login (optional)**: change them any time in MacWall → **Settings → General**.",
        ],
      },
      {
        type: "h2",
        id: "accessibility-page",
        text: "Where to find Accessibility in System Settings",
      },
      {
        type: "p",
        text: `macOS 27 renamed this page, and macOS 27.3 [split it in two](${macOS273ReleaseNotes.url}). Open **System Settings → Privacy & Security**, then the page for your version:`,
      },
      {
        type: "table",
        columns: ["Your macOS", "Page to open"],
        rows: [
          ["macOS 15 and 26", "**Accessibility**"],
          ["macOS 27, before 27.3", "**Device Control and Data Access**"],
          [
            "macOS 27.3 and later",
            "**System & App Protection Override**. The page called Accessibility is now for assistive apps.",
          ],
        ],
      },
      {
        type: "p",
        text: "Access you already gave MacWall stays on after the update. MacWall 4.5.0 calls this permission Accessibility on every version of macOS.",
      },
      { type: "h2", text: "Updates" },
      {
        type: "p",
        text: "MacWall updates itself: a new version downloads by itself, and MacWall restarts into it at a good moment, then opens the way you left it. To look for a new version yourself, click **Check Now** in **Settings → Help & About**. Every release is listed in [the changelog](/changelog). You can also download the current build at any time from [/download](/download); installing over an existing copy keeps your library, favorites and license.",
      },
    ],
    faq: [
      {
        question: "Does MacWall work on Intel Macs?",
        answer: `Yes. MacWall ships a universal binary for Apple silicon and Intel and needs ${macwallMinimumMacOSVersionLabel}. macOS 27 itself runs only on Apple silicon, so Intel Macs use MacWall on macOS 15 or 26. On an Intel Mac, Lock Screen video needs macOS 26 and ${systemPlayback.setting} playback. Hardware video decoding is used on both.`,
      },
      {
        question: "Does MacWall work on macOS 27 Golden Gate?",
        answer: `Yes. MacWall runs on ${macwallSupportedMacOS.label}. Live Lock Screen and Screen Saver video works on macOS 26 and 27. macOS 27 itself needs an Apple silicon Mac.`,
      },
      {
        question: "Do I need an account to use MacWall?",
        answer: `No. There is no account or password. The ${macwallTrial.name} asks for your email address but never a card, and a Pro license is a key you activate.`,
      },
      {
        question: "Where does MacWall store downloaded wallpapers?",
        answer:
          "In the MacWall folder inside ~/Library/Application Support. Settings → Storage & Reset shows how much space it uses. See [Uninstall MacWall](/docs/uninstall-macwall) to remove it.",
      },
    ],
    sources: [
      appleSources.macOS27Compatibility,
      appleSources.findMacOSVersion,
      macOS273ReleaseNotes,
      appProtectionOverride,
    ],
  }),

  doc({
    section: "getting-started",
    navLabel: "Menu bar controls",
    slug: "menu-bar-controls",
    pathname: "/docs/menu-bar-controls",
    title: "MacWall Menu Bar Controls",
    headline: "Control playback from the menu bar",
    description:
      "Play, pause, skip, mute and shuffle live wallpapers from the MacWall menu bar icon without opening the full window, and choose its quick switches.",
    keywords: [
      "macwall menu bar",
      "pause live wallpaper mac",
      "macwall controls",
      "quit macwall",
    ],
    publishedAt: "2026-08-02",
    updatedAt: "2026-12-26",
    sections: [
      {
        type: "p",
        text: "Click the MacWall icon in the menu bar to pause a wallpaper before a call, switch loops or adjust playback without opening the main window. Right-click it for a short menu.",
      },
      { type: "h2", text: "What the menu offers" },
      {
        type: "ul",
        items: [
          "**Play / Pause**: a paused wallpaper keeps its last frame and decodes nothing until you press Play.",
          "**Previous and Next**: switch to the previous or next wallpaper.",
          "**Sound**: turns the wallpaper's sound on or off. Only wallpapers with sound play audio.",
          "**Speed**: from 0.5× to 2×.",
          "**Favorites**: click one to set it.",
          "**Six switches** you choose in Settings → General → Menu bar switches. New Macs start with Notch Hub, Edge Glow, Floating Lyrics, Shuffle, Pause on Battery and Keep Awake. What the first one turns on is in [Set up the Notch Hub](/docs/notch-hub).",
          "**Displays**, with more than one connected: what plays on each.",
          "**Open MacWall** and the **⋯** menu: Open Music, Keyboard Shortcuts, Settings and Quit MacWall.",
        ],
      },
      { type: "h2", text: "Music and lyrics" },
      {
        type: "p",
        text: "While music plays, **Show on desktop** puts your song and its words behind your windows. To see [synced lyrics over apps or in the menu bar](/blog/spotify-apple-music-lyrics-mac), open **Settings → Music**. For songs without a timed match, you can [create an LRC file](/blog/create-lrc-file-mac) in the Lyrics Editor. Scenes, lyric styles and permissions are in [Music, lyrics and Edge Glow](/docs/music-lyrics-edge-glow).",
      },
      { type: "h2", text: "Good to know" },
      {
        type: "ul",
        items: [
          "Closing the MacWall window doesn't quit MacWall or stop the wallpaper. MacWall keeps running in the menu bar.",
          "**Stop Wallpaper**, in MacWall's **Wallpaper** menu at the top of the screen, gives your own macOS wallpaper back. **Pause** keeps the current frame instead.",
          `**Quit MacWall** depends on the playback mode (${playbackPath}): with ${systemPlayback.setting} playback (${systemPlayback.minimumMacOS}+) the wallpaper keeps moving after you quit and after a restart; with ${appPlayback.setting} playback the desktop holds a still frame until MacWall opens again.`,
          `**Open MacWall at login** (Settings → General) starts MacWall when you log in, which ${appPlayback.setting} playback needs to keep your desktop moving.`,
          "**Shortcuts in every app**: ⌃⌥⌘P plays or pauses, ⌃⌥⌘M turns sound on or off.",
          "Hid the icon? MacWall keeps its Dock icon instead. Turn on **Show MacWall in the menu bar** in Settings → General to bring the menu bar icon back.",
        ],
      },
      {
        type: "p",
        text: "If you want motion to stop automatically instead of manually, use the pause rules described in [Performance and battery settings](/docs/performance-and-battery).",
      },
    ],
    faq: [
      {
        question: "Can I hide the MacWall menu bar icon?",
        answer:
          "Yes. Turn off Show MacWall in the menu bar in Settings → General. MacWall keeps working and keeps its Dock icon, so you can always get back to it.",
      },
      {
        question: "Does pausing keep the wallpaper on screen?",
        answer:
          "Yes. Pause holds the current frame on your desktop and stops decoding until you press Play.",
      },
      {
        question: "Does the wallpaper keep playing after I quit MacWall?",
        answer: `With ${systemPlayback.setting} playback on ${systemPlayback.minimumMacOS} or later, yes: macOS plays it, even after a restart. With ${appPlayback.setting} playback the desktop holds a still frame until MacWall opens again. To get your own wallpaper back, choose Stop Wallpaper in MacWall's Wallpaper menu.`,
      },
    ],
  }),

  doc({
    section: "wallpapers",
    navLabel: "Set a live wallpaper",
    slug: "set-a-live-wallpaper",
    pathname: "/docs/set-a-live-wallpaper",
    title: "Set a Wallpaper in the MacWall App: Displays, Modes",
    headline: "Set a live wallpaper in the MacWall app",
    description:
      "Pick a wallpaper in the MacWall app, set it on one display or all of them, choose a playback mode, and schedule or shuffle your favorites. Works on macOS 15+.",
    keywords: [
      "set live wallpaper mac",
      "macwall wallpaper",
      "multi monitor live wallpaper mac",
      "macwall system wallpaper",
    ],
    publishedAt: "2026-08-02",
    updatedAt: "2026-12-26",
    sections: [
      {
        type: "p",
        text: `New to live wallpapers? Start with [how to set a live wallpaper on Mac](/blog/how-to-set-live-wallpaper-mac). This page covers the MacWall app. MacWall wallpapers are video loops, most labeled 4K. Setting one replaces your desktop picture with hardware-decoded playback; your icons and windows sit on top as usual. The catalog spans ${macwall.categories.length} categories: ${macwall.categories.join(", ")}.`,
      },
      { type: "h2", text: "From the app" },
      {
        type: "ol",
        items: [
          "Open MacWall and browse **Home** or **Explore**, or press **⌘K** to search.",
          "Click a wallpaper to open it and preview the loop.",
          "Click **Set Wallpaper**. The first time, MacWall downloads the full video; after that it plays from your Mac with no internet.",
        ],
      },
      {
        type: "p",
        text: "**Save to Library** downloads a wallpaper without setting it.",
      },
      { type: "h2", text: "Playback modes: System Wallpaper or MacWall App" },
      {
        type: "p",
        text: `On ${macwallLockScreenMacOSVersion} and later, ${playbackPath} offers two ways to play, and you can switch any time. The homepage calls them ${systemPlayback.marketing} and ${appPlayback.marketing}. Before macOS 26, MacWall always uses ${appPlayback.setting}.`,
      },
      {
        type: "ul",
        items: [
          `**${systemPlayback.setting}** (${systemPlayback.minimumMacOS}+, the default for new installs): ${systemPlayback.summary} ${systemPlaybackCpuSentence}`,
          `**${appPlayback.setting}** (${appPlayback.minimumMacOS}+): ${appPlayback.summary} Turn on Open MacWall at login (Settings → General) to keep it running.`,
        ],
      },
      { type: "h2", text: "From the web gallery" },
      {
        type: "p",
        text: "You can also browse the full catalog at [macwall.app/wallpapers](/wallpapers) in any browser. Each wallpaper page has a **Set on Mac** button that opens that wallpaper in MacWall, which asks before downloading it. If MacWall isn't installed yet, the page offers the download instead.",
      },
      { type: "h2", text: "Multiple displays" },
      {
        type: "ul",
        items: [
          "Choose **All Displays** from the Set Wallpaper menu to use the same loop across your screens.",
          "**One display**: open a wallpaper, click the arrow next to **Set Wallpaper** and pick a display under Display.",
          "With two displays or more, **Same wallpaper on all displays** in **Settings → Wallpaper** decides whether Set Wallpaper changes all displays or just the one with the MacWall window.",
          "MacWall remembers each display's wallpaper for each monitor setup, so unplugging and reconnecting a display brings its wallpaper back.",
          "**Screen fit** (Settings → Wallpaper): **Fill** crops the edges and **Fit** shows the whole wallpaper.",
        ],
      },
      { type: "h2", text: "Shuffle and Playlists" },
      {
        type: "p",
        text: `${macwallRotation.summary} Both modes update all displays, even if you normally set wallpapers on one display at a time.`,
      },
      {
        type: "ul",
        items: [
          `**Shuffle** offers ${macwallRotation.intervals}. With fewer than two Favorites, Shuffle plays All Saved. Turn on Change on wake for a new wallpaper after you wake and unlock your Mac.`,
          `Shuffle waits while the Mac is locked, the displays sleep or ${power.pauseOnBattery.label} holds the wallpaper.`,
          "For a [daily wallpaper schedule](/blog/schedule-wallpaper-mac), open **Playlists**, choose a wallpaper for each time and check **Change on schedule**. Click a time to edit it.",
        ],
      },
    ],
    faq: [
      {
        question: "Will a live wallpaper cover my desktop icons?",
        answer:
          "No. MacWall plays behind your desktop icons and windows, where a static desktop picture would be.",
      },
      {
        question: "Does the loop keep playing in full screen apps?",
        answer: `No. While MacWall is open, it pauses a display that a full-screen app covers, because nothing there is visible. This is on by default. Turn off ${power.pauseBehindFullScreen.label} in ${power.settingsPath} to change that.`,
      },
      {
        question: "How many wallpapers are in the catalog?",
        answer: `The catalog has ${macwallCatalog.liveCountLabel} curated live wallpaper entries, most labeled 4K. You can set them during the ${macwallTrial.name} or with Pro.`,
      },
      {
        question: "Which playback mode should I use?",
        answer: `Choose ${systemPlayback.setting} on macOS 26 or later to keep the desktop moving when MacWall closes. Both modes support a separate Lock Screen wallpaper on those systems, but Lock Screen video on an Intel Mac needs ${systemPlayback.setting}. On macOS 15, desktop playback uses ${appPlayback.setting}.`,
      },
    ],
    sources: [appleSources.wallpaperSettings],
  }),

  doc({
    section: "wallpapers",
    navLabel: "Import your own videos",
    slug: "import-your-own-videos",
    pathname: "/docs/import-your-own-videos",
    title: "Import Your Own Video as a Mac Wallpaper",
    headline: "Use your own video as a live wallpaper",
    description: `Import ${macwallImportFormatsLabel} videos during the free trial or with Pro. Learn how to keep a clip private and choose a resolution, frame rate and codec.`,
    keywords: [
      "custom live wallpaper mac",
      "mp4 wallpaper mac",
      "own video wallpaper mac",
      "mov wallpaper mac",
    ],
    publishedAt: "2026-08-02",
    updatedAt: "2026-12-26",
    sections: [
      {
        type: "p",
        text: `Use **Add Wallpaper → Private** to turn a video on your Mac into a live wallpaper. The file stays on your Mac. ${macwallTrial.imports}`,
      },
      { type: "h2", text: "Do you need to convert it first?" },
      {
        type: "p",
        text: `Usually not. ${macwallImportFormatsLabel} files go straight in, and MacWall converts ProRes for you. Convert WebM, MKV and AVI files to MP4 first. If a video uses AV1 or VP9, export it as H.264 or HEVC, because not every Mac can read those.`,
      },
      { type: "h2", text: "Add a video" },
      {
        type: "ol",
        items: [
          "Click **Add Wallpaper** in the MacWall toolbar or press **⌘O**.",
          "Pick **Private**, then drag your videos in or click **Choose Files**. You can add up to 10 at a time.",
          "Click **Add to Library**, then open a video in Library and click **Set Wallpaper**.",
        ],
      },
      { type: "h2", text: "Supported formats" },
      {
        type: "ul",
        items: [
          `**${macwallImportFormatsLabel}** with H.264 or HEVC inside, the best choice: both decode on Apple's media hardware.`,
          "**ProRes inside**: MacWall makes an HEVC or H.264 copy when you set the wallpaper. That takes a while with a large file.",
          "**AV1 or VP9 inside**: MacWall can convert these only if your Mac can read them. An M1 or M2 has no AV1 decoder, for example. If MacWall says your Mac can't play the format, export the video as H.264 or HEVC.",
          "**JPG, PNG and HEIC** pictures work under Private. MacWall turns each into a three-second loop of the same frame. To keep an animated GIF moving, [convert the GIF to MP4](/tools/gif-to-video-wallpaper) first.",
        ],
      },
      {
        type: "p",
        text: "Not sure what is inside a file? The [wallpaper file checker](/tools/wallpaper-checker) reads its codec, size and frame rate in your browser. The file is not uploaded.",
      },
      { type: "h2", text: "Encoding settings that look and run best" },
      {
        type: "ul",
        items: [
          "**Resolution**: match your display, or 3840×2160 for a 4K panel. Encoding above your panel resolution wastes decode work with no visible gain.",
          "**Frame rate**: 24–30 fps is plenty for ambient motion and noticeably cheaper than 60 fps.",
          "**Codec**: HEVC (H.265) for the smallest file at equal quality; H.264 for maximum compatibility.",
          "**Length**: 5–30 seconds that loops cleanly. Short seamless loops beat long clips with a visible jump.",
          "**Audio**: keep it only if you want sound. MacWall plays a wallpaper's sound only when you turn it on (player bar, menu bar or Settings → Wallpaper) and remembers that for each wallpaper. Otherwise strip the track to keep the file small.",
        ],
      },
      { type: "h2", text: "Why seamless loops matter" },
      {
        type: "p",
        text: "A wallpaper repeats hundreds of times an hour in your peripheral vision, so any cut at the loop point becomes the only thing you notice. Pick footage whose first and last frames are close: slow pans, drifting clouds, rain, particle drift, or crossfade the ends before exporting.",
      },
      { type: "h2", text: "Share a wallpaper with everyone" },
      {
        type: "p",
        text: "To submit a video from the app with Pro, choose **Add Wallpaper → Public**. You can also use the [website submission form](/upload). Every upload is reviewed before it appears in Explore, and **Submissions** shows whether each one is pending, approved or rejected. Public uploads need at least 1920×1080 and at most 300 MB.",
      },
    ],
    faq: [
      {
        question: "Are imported videos uploaded anywhere?",
        answer:
          "No. Videos you add under Private stay on your Mac and only you see them. Only what you submit under Public is uploaded, for review before it appears in the catalog.",
      },
      {
        question: "Is there a file size limit for imports?",
        answer:
          "Not for private videos, but large ProRes files use more disk and take a while to convert. An HEVC export usually gives the same on-screen quality at a fraction of the size. Public submissions are capped at 300 MB.",
      },
      {
        question: "Can I import videos without Pro?",
        answer: `Yes. ${macwallTrial.imports}`,
      },
      {
        question: "Can I use a GIF as a live wallpaper?",
        answer:
          "Yes, after you turn it into a video. The [GIF to video converter](/tools/gif-to-video-wallpaper) makes an MP4 in your browser, which you can then add under Private. A GIF added as it is becomes a still picture.",
      },
    ],
  }),

  doc({
    section: "wallpapers",
    navLabel: "Live Lock Screen",
    slug: "live-lock-screen-and-screen-saver",
    pathname: "/docs/live-lock-screen-and-screen-saver",
    title: "Set Up MacWall's Live Lock Screen and Screen Saver",
    headline: "Enable live Lock Screen and Screen Saver motion",
    description:
      "Turn on MacWall's live Lock Screen and screen saver on macOS 26 Tahoe or macOS 27, pick a separate Lock Screen wallpaper, and fix a screen that stays still.",
    keywords: [
      "live lock screen mac",
      "macos live screen saver",
      "macos 26 lock screen wallpaper",
      "macos 27 lock screen wallpaper",
      "macwall lock screen",
    ],
    publishedAt: "2026-08-02",
    updatedAt: "2026-12-26",
    sections: [
      {
        type: "p",
        text: `Live Lock Screen and Screen Saver playback needs Pro (or the free trial) and ${macwallLockScreenMacOSVersion} or later, including macOS 27. On macOS 15 MacWall plays the desktop only, and the Lock Screen shows a still from your wallpaper. How the Lock Screen works depends on the playback mode in **${playbackPath}**. On an Intel Mac, choose **${systemPlayback.setting}**: Lock Screen video doesn't work there with ${appPlayback.setting} playback.`,
      },
      { type: "h2", text: `With ${systemPlayback.setting} playback` },
      {
        type: "ul",
        items: [
          "Set a desktop wallpaper first. By default the Lock Screen and screen saver share it, even when MacWall is closed.",
          "In **Settings → Lock Screen → Wallpaper moves**, choose **Everywhere**, **Only when locked** to keep the desktop still, or **Desktop only** to hold a still frame when locked.",
          "To rotate the Lock Screen, turn on **A different wallpaper each lock**. It needs at least two wallpapers in your Shuffle collection.",
        ],
      },
      { type: "h2", text: `With ${appPlayback.setting} playback` },
      {
        type: "p",
        text: "This needs an Apple silicon Mac.",
      },
      {
        type: "ol",
        items: [
          "Start the trial or [activate Pro](/docs/license-and-activation).",
          "Open MacWall → **Settings** → **Lock Screen** and turn on **Show on Lock Screen and screen saver**.",
          "Set a wallpaper as usual. The menu next to **Set Wallpaper** picks Desktop & Lock Screen, Desktop Only or Lock Screen Only.",
          "Lock your Mac (**Control-Command-Q**) to check it.",
        ],
      },
      {
        type: "p",
        text: "**Lock Screen only** in Settings → Lock Screen makes Set Wallpaper change only the Lock Screen. macOS then shows a still of that wallpaper on the desktop, because it uses one picture for both.",
      },
      {
        type: "h2",
        id: "separate-lock-screen-wallpaper",
        text: "Use a separate Lock Screen wallpaper",
      },
      {
        type: "ol",
        items: [
          "Set your desktop wallpaper first.",
          "Open the wallpaper you want on the Lock Screen.",
          "Click the arrow next to **Set Wallpaper** and choose **Lock Screen Only**.",
          "Lock your Mac (**Control-Command-Q**) to check it.",
        ],
      },
      {
        type: "p",
        text: `The steps are the same in both playback modes. With ${appPlayback.setting} playback, turn on **Show on Lock Screen and screen saver** first. To go back to one wallpaper, choose **Desktop & Lock Screen**, which replaces both.`,
      },
      {
        type: "h2",
        id: "depth-effect",
        text: "Put the clock behind your wallpaper's subject",
      },
      {
        type: "p",
        text: `**Depth Effect** shows MacWall's own clock on the Lock Screen, with the subject of your wallpaper in front of it. It works with live wallpapers and stills. It needs ${macwallLockScreenMacOSVersion} or later, ${systemPlayback.setting} playback, and Pro or the trial. It is off until you turn it on.`,
      },
      {
        type: "ol",
        items: [
          "Set a wallpaper with one clear subject, such as a person or a car.",
          "In MacWall, open **Settings → Lock Screen** and turn on **Depth Effect**.",
          "Next to **Your Mac's own clock**, click **Open Settings…**. In System Settings → Wallpaper, open **Clock Appearance** and set **Show large clock** to **Never**. Until you do, only the Mac's own clock shows.",
          "Back in MacWall, click **Customize…** next to **Clock** to move and resize it, or to change its font, color and date. **Place for Me** finds a spot beside the subject.",
          "Lock your Mac (**Control-Command-Q**) to check it.",
        ],
      },
      {
        type: "p",
        text: "MacWall looks for the subject on your Mac, and nothing is sent anywhere. If a wallpaper has no clear subject, the clock stays in front of it. If you turn Depth Effect off later, set **Show large clock** back on, or the Lock Screen has no clock.",
      },
      { type: "h2", text: "Music on the Lock Screen" },
      {
        type: "p",
        text: "While a song plays, your [music scene and its lyrics](/blog/mac-lock-screen-music-player) can fill the Lock Screen behind the password field. With System Wallpaper playback, the scene sits behind the Mac's own clock. With MacWall App playback, MacWall shows the time, and turning off **Fill the whole screen** keeps the scene between the clock and the password field. Turn it on with the lock button on the Music page, or with **Music on the Lock Screen** in **Settings → Lock Screen**. There are no playback buttons, and MacWall has to be open.",
      },
      { type: "h2", text: "Keep the screen on" },
      {
        type: "ul",
        items: [
          "**While music plays**: the display doesn't turn off while a song plays on the Lock Screen. It is on once music shows there.",
          "**With the wallpaper**: the display stays on the whole time your Mac is locked. It is off until you turn it on, and it uses more battery.",
          "Both are in **Settings → Lock Screen**. On battery, the display may turn off again when the charge gets low.",
        ],
      },
      { type: "h2", text: "How macOS handles it" },
      {
        type: "ul",
        items: [
          `With ${systemPlayback.setting}, MacWall's wallpaper extension is the system wallpaper: macOS runs it on the desktop, Lock Screen and screen saver.`,
          `With ${appPlayback.setting}, MacWall converts the wallpaper into a Lock Screen video that macOS plays itself, the way it plays Apple's Aerials, so the first apply takes a moment.`,
          "The screen saver and the Lock Screen show the same video.",
        ],
      },
      { type: "h2", text: "If motion does not appear" },
      {
        type: "ol",
        items: [
          "Confirm you are on macOS 26 or later: Apple menu → About This Mac.",
          "Confirm Pro (or the trial) is active in MacWall → Settings → MacWall Pro.",
          "Update MacWall (Settings → Help & About → Check Now), then set the wallpaper again.",
          "On macOS 26 and 27, check System Settings → Wallpaper → Screen Saver: if you picked another screen saver after MacWall set its own, macOS shows that one.",
          "Log out and back in, then lock your Mac again.",
          "If motion plays at first but the Lock Screen goes black after you unlock, read [how Lock Screen video works on macOS Tahoe](/blog/how-to-change-lock-screen-on-mac#how-lock-screen-video-works).",
        ],
      },
      {
        type: "p",
        text: `Still nothing? Send your macOS version and MacWall version to ${supportLink}. Behavior here can change between macOS releases; fixes are listed in [the changelog](/changelog).`,
      },
    ],
    faq: [
      {
        question: "Does the Lock Screen video drain battery while locked?",
        answer: `With ${systemPlayback.setting} playback the Lock Screen plays the wallpaper unless you choose Desktop only in Settings → Lock Screen → Wallpaper moves. Once the display sleeps nothing is decoded. With ${appPlayback.setting} playback the desktop stops while the Mac is locked.`,
      },
      {
        question: "Can I get a live Lock Screen on macOS 15?",
        answer: `Not with MacWall. Its Lock Screen video needs ${macwallLockScreenMacOSVersion} or later; on macOS 15 the Lock Screen shows a still from your wallpaper. Desktop live wallpapers work on macOS 15 and later.`,
      },
      {
        question: "Does live Lock Screen work on macOS 27?",
        answer:
          "Yes. Live Lock Screen and Screen Saver video works on macOS 26 Tahoe and macOS 27 Golden Gate. Apple silicon Macs can use either playback mode. An Intel Mac on macOS 26 needs System Wallpaper playback.",
      },
      {
        question: "Can the Lock Screen and desktop use different wallpapers?",
        answer: `Yes. On macOS 26 or later, set the desktop first. Open a second wallpaper, click the arrow beside Set Wallpaper and choose Lock Screen Only. This works with ${systemPlayback.setting} and ${appPlayback.setting} playback. On an Intel Mac, use ${systemPlayback.setting}.`,
      },
    ],
    sources: [
      appleSources.screenSaverSettings,
      appleSources.wallpaperSettings,
      appleSources.findMacOSVersion,
    ],
  }),

  doc({
    section: "music",
    navLabel: "Music, lyrics and Edge Glow",
    slug: "music-lyrics-edge-glow",
    pathname: "/docs/music-lyrics-edge-glow",
    title: "Set Up Music, Lyrics & Edge Glow",
    headline: "Set up music, lyrics and Edge Glow",
    description:
      "Show the playing song on your Mac desktop: choose one of 8 scenes and 21 lyric styles, decide where lyrics show, turn on Edge Glow and check permissions.",
    keywords: [
      "macwall music",
      "macwall lyrics",
      "macwall edge glow",
      "macwall lyric styles",
    ],
    publishedAt: "2026-12-26",
    updatedAt: "2026-12-26",
    sections: [
      {
        type: "p",
        text: "Open **Music** in MacWall, pick a look and click **Show on Desktop**. Play a song, and its cover and lyrics appear behind your windows. Edge Glow, floating lyrics and Lock Screen music are separate switches. All of them are off until you turn them on, and all are part of the trial and Pro.",
      },
      { type: "h2", text: "Show the song on your desktop" },
      {
        type: "ol",
        items: [
          "Open MacWall and click **Music**. The preview at the top plays MacWall's own song.",
          "Pick a card under **Scenes** and one under **All Styles**. Each click applies at once.",
          "Click **Show on Desktop**. The button changes to **On Your Desktop**.",
          "Play a song in Apple Music, Spotify or another app. If macOS asks whether MacWall can control Music or Spotify, allow it.",
        ],
      },
      {
        type: "p",
        text: "When you pause, the scene stays for about a minute, then your wallpaper comes back. To turn it off, click **On Your Desktop** again: it reads **Turn Off** under the pointer. If it doesn't leave, see [Music wallpaper stuck](/blog/music-wallpaper-stuck-mac).",
      },
      { type: "h2", text: "Choose a scene" },
      {
        type: "table",
        columns: ["Scene", "What you see"],
        rows: [
          [
            "Sleeve (the default)",
            "The record slides out of its sleeve and spins",
          ],
          ["Melt", "The cover fills one side and melts into its own colors"],
          ["Full Cover", "The cover fills the whole screen"],
          ["Cover", "The cover on its own colors, with the words beside it"],
          ["Colors", "Only the cover's colors, drifting slowly"],
          ["Turntable", "A record player"],
          ["Big Record", "One huge record turning at the edge of the screen"],
          ["My Wallpaper", "Your own wallpaper, with only the words added"],
        ],
      },
      {
        type: "p",
        text: "**Background**, at the top of the Music page, changes what moves behind the scene. There are eight: Silk, Swirl, Folds, Sails, Aurora, Mosaic, Letters and Soft Light. Their colors come from the cover, or from a set you pick. You won't see a background with My Wallpaper, or with a scene that covers the screen.",
      },
      { type: "h2", text: "Choose a lyric style" },
      {
        type: "p",
        text: "There are 21 styles: Flow, Drift, Icons, Lens, Big Word, Typewriter, Stars, Vine, Web, Chat, Receipts, Alerts, Map, Neon, Rise, Liquid, Decode, Hop, Glitch, Shine and Split Flap. Choose **No Lyrics** to show the scene without words. **Size**, **Font** and **Colors** at the top of the page change how the words look.",
      },
      { type: "h2", text: "Where lyrics can show" },
      {
        type: "table",
        columns: ["Place", "How to turn it on"],
        rows: [
          [
            "On the desktop, behind your windows",
            "**Show on Desktop** on the Music page",
          ],
          [
            "Over your apps",
            "**Settings → Music → Floating lyrics window**. Turn on **Let clicks pass through it** to click what's underneath.",
          ],
          [
            "In the menu bar",
            "**Settings → Music → Lyric line in the menu bar**",
          ],
          [
            "On the Lock Screen",
            "The lock button on the Music page, or **Settings → Lock Screen → Music on the Lock Screen**",
          ],
          [
            "In the Notch Hub",
            "On Home, under the song. [Set up the Notch Hub](/docs/notch-hub)",
          ],
          [
            "As a full page",
            "The **…** menu on the Music page, then **Read Lyrics**",
          ],
        ],
      },
      { type: "h3", text: "If the words are missing, wrong or late" },
      {
        type: "ul",
        items: [
          "**Missing**: not every song has synced lyrics. While the song plays, open the **…** menu on the Music page, then **Fix Lyrics**. Choose **Look Again**, or **Add Lyrics File…** to use your own. You can also [create an LRC file](/blog/create-lrc-file-mac).",
          "**Wrong song**: choose **Choose Different Lyrics…** in the same **Fix Lyrics** menu.",
          "**Early or late**: press **⌥⌘[** to move the words earlier, or **⌥⌘]** to move them later. **Timing for every song**, in Settings → Music → More options, shifts all of them.",
        ],
      },
      {
        type: "p",
        text: "MacWall uses your own lyrics first, then looks online at [LRCLIB](https://lrclib.net). It sends the song's title and artist, and for Apple Music and Spotify the album and length too. To stop that, set **Where lyrics come from** to **Only on this Mac** in Settings → Music → More options.",
      },
      { type: "h2", text: "Turn on Edge Glow" },
      {
        type: "p",
        text: "**Edge Glow** draws a band of light around your screen in the cover's colors while music plays. Click its round button on the Music page, or turn it on in **Settings → Music**. It works with or without a music scene.",
      },
      {
        type: "ul",
        items: [
          "**Look**: click **Glow** at the top of the Music page and choose Glow, Comet, Spectrum or Aurora.",
          "**Place**: **Over Everything** keeps the light in front of your apps. **Desktop Only** keeps it behind your windows.",
          "**Strength**: **Beat sensitivity** in Settings → Music → More options sets how strongly it reacts.",
          "**Flashing**: **Limit flashing** is on by default and keeps flashes to three a second at most.",
        ],
      },
      {
        type: "p",
        text: "The light needs System Audio Recording to follow the beat. Without it, the light drifts on its own, and Spectrum stays a still line. More tuning steps are in [audio-reactive wallpaper](/blog/audio-reactive-wallpaper-mac).",
      },
      { type: "h2", text: "Permissions" },
      {
        type: "table",
        columns: ["Permission", "What it is for"],
        rows: [
          [
            "Automation",
            "Reading and controlling the song in Apple Music or Spotify. macOS asks once for each app.",
          ],
          [
            "System Audio Recording",
            "Following the beat. Nothing is saved, and your screen is not captured.",
          ],
          [
            "None",
            "**Other apps**, such as a browser or Podcasts. Turn it on or off in Settings → Music.",
          ],
        ],
      },
      {
        type: "p",
        text: "Clicked Don't Allow? Open **Settings → Privacy & Permissions** in MacWall to see what is missing. In System Settings, Automation is under Privacy & Security.",
      },
      { type: "h2", text: "What works on macOS 15 and macOS 26" },
      {
        type: "ul",
        items: [
          "**macOS 15 and later**: every scene and lyric style, floating lyrics, the menu bar line, Edge Glow and music on the Lock Screen.",
          `**${macwallLockScreenMacOSVersion} and later**: a translation under each lyric line, and ${systemPlayback.setting} playback, which puts Lock Screen music behind the Mac's own clock. On macOS 15, MacWall shows the time there itself.`,
        ],
      },
      {
        type: "p",
        text: "MacWall has to be open for any of this. More about [music on the Lock Screen](/docs/live-lock-screen-and-screen-saver).",
      },
    ],
    faq: [
      {
        question: "Do the scenes move to the beat?",
        answer:
          "No. Scenes follow the song, its cover and its words. Edge Glow follows the beat, and moving backgrounds can too when Move with the Beat is on.",
      },
      {
        question: "Which music apps work with MacWall?",
        answer:
          "Apple Music, Spotify, and other apps that tell macOS what they play, such as a browser or Podcasts. If several play at once, choose one under When several play in Settings → Music.",
      },
      {
        question: "Are music and lyrics included in the trial?",
        answer: `Yes. The ${macwallTrial.days}-day trial opens music, lyrics and Edge Glow. After it, they need Pro.`,
      },
    ],
  }),

  doc({
    section: "music",
    navLabel: "Notch Hub",
    slug: "notch-hub",
    pathname: "/docs/notch-hub",
    title: "Set Up the MacWall Notch Hub",
    headline: "Set up the Notch Hub",
    description:
      "Turn on the MacWall Notch Hub, pin the pages you use, choose its displays and stop it opening by accident. All 14 pages with the permission each one needs.",
    keywords: [
      "macwall notch hub",
      "macwall notch",
      "mac notch app settings",
      "turn off notch hub",
    ],
    publishedAt: "2026-12-26",
    updatedAt: "2026-12-26",
    sections: [
      {
        type: "p",
        text: "Open **Settings → Notch Hub** in MacWall and turn on **Notch Hub**. Move the pointer to the notch and the hub opens, with your music on Home and a place for files on Shelf. It is off on a new install. It is part of the trial and Pro, and works on Macs without a notch too.",
      },
      { type: "h2", text: "Pin the pages you use" },
      {
        type: "p",
        text: "The bar under the open hub starts with **Home**, **Shelf** and **More**. Everything else waits in More.",
      },
      {
        type: "ol",
        items: [
          "Right-click the notch and choose **Edit Bar…**, or open **More** and click **Edit**.",
          "Click a page or shortcut to pin it, and click it again to unpin it. Home always stays.",
          "To change the order, use **Pinned pages** and **Pinned shortcuts** in **Settings → Notch Hub**.",
        ],
      },
      { type: "h2", text: "All 14 pages" },
      {
        type: "table",
        columns: ["Page", "What it does", "Starts in", "Permission"],
        rows: [
          [
            "Home",
            "Player and lyrics for the playing song",
            "The bar",
            "Automation, for Apple Music or Spotify",
          ],
          [
            "Shelf",
            "Holds up to 50 files, links, images and bits of text",
            "The bar",
            "None",
          ],
          [
            "Clipboard",
            "Your last 20 copies. History is off until you turn it on.",
            "More",
            "None",
          ],
          [
            "Mirror",
            "Shows your camera while the page is open",
            "More",
            "Camera",
          ],
          ["Note", "One plain-text note, saved on this Mac", "More", "None"],
          [
            "System",
            "Processor, memory, storage, network and batteries",
            "More",
            "None",
          ],
          [
            "To-Do",
            "Reminders that are overdue, due today or without a date",
            "More",
            "Reminders",
          ],
          [
            "Launcher",
            "Opens apps, files, folders and Shortcuts",
            "More",
            "None",
          ],
          [
            "Colors",
            "Picks a color from the screen and keeps the last 12",
            "More",
            "None",
          ],
          [
            "Drives",
            "Ejects drives, memory cards and disk images",
            "More",
            "None",
          ],
          [
            "Prompter",
            "Scrolls a script at the top of the screen",
            "More",
            "None",
          ],
          [
            "Calendar",
            "Your next event. Its shortcut is called **Next event**.",
            "More",
            "Calendars",
          ],
          [
            "Weather",
            "The weather where you are, or in a place you type",
            "More",
            "None if you type a place; otherwise Location Services",
          ],
          [
            "Timer",
            "A timer from 1 minute to 8 hours, or Pomodoro rounds",
            "More",
            "None; Notifications are optional",
          ],
        ],
      },
      {
        type: "p",
        text: "More also has two tools. **Keep Awake** stops your Mac from sleeping, for a set time or until you turn it off. You can also right-click the notch and choose **Keep Mac Awake**. **Copy Text** reads the words in an area of the screen you select, and needs Screen Recording.",
      },
      { type: "h2", text: "Choose where it shows" },
      {
        type: "ul",
        items: [
          "**Displays**: the display with the notch (the default), your main display, or all of them.",
          "**Displays without a notch**: a floating pill (the default), a notch shape, or off.",
        ],
      },
      {
        type: "p",
        text: "For a closed lid or a desk with several screens, see [the Notch Hub on an external monitor](/blog/macbook-notch-external-monitor).",
      },
      { type: "h2", text: "Stop it opening by accident" },
      {
        type: "ul",
        items: [
          "Set **Open with** to **Click**. The default is **Hover**; a click always works.",
          "Keep **Pause while typing** on, under **More options**. The hub then doesn't open on hover while you type.",
          "Keep **Hide in full-screen apps** on. Both are on by default.",
        ],
      },
      { type: "h2", text: "Volume, brightness and other popups" },
      {
        type: "p",
        text: "**System popups** can show the volume, screen brightness, keyboard backlight and Caps Lock in the notch. They need the Accessibility permission, and Caps Lock also needs one of the other popups on. Until you allow it, macOS shows its own popups. Brightness and keyboard backlight are off until you turn them on. System Settings calls that page something else on macOS 27: [find it for your version](/docs/install-macwall#accessibility-page).",
      },
      {
        type: "p",
        text: "Download alerts are off by default and need access to your Downloads folder. MacWall asks for a permission only when you turn on something that uses it. Review them all in **Settings → Privacy & Permissions**.",
      },
      { type: "h2", text: "Turn it off" },
      {
        type: "p",
        text: "Turn off **Notch Hub** at the top of **Settings → Notch Hub**. You can also use its switch in [the menu bar window](/docs/menu-bar-controls). Your music and wallpapers keep playing.",
      },
    ],
    faq: [
      {
        question: "Does the Notch Hub work on a Mac without a notch?",
        answer:
          "Yes. It shows as a floating pill at the top of the screen. In Settings → Notch Hub, Displays without a notch changes it to a notch shape or turns it off there.",
      },
      {
        question: "Does the clipboard page save passwords?",
        answer:
          "It skips copies from common password managers and anything an app marks as hidden. The history is off until you turn it on, and it stays in memory, not in a file.",
      },
      {
        question:
          "Why doesn't the hub open when I move the pointer to the notch?",
        answer:
          "Open with may be set to Click, or the hub may be waiting because you are typing or using a full-screen app. Leave the full-screen app or click the notch, then check those settings in Settings → Notch Hub. With no music playing, Open the hub with nothing playing must also be on, under Closed notch.",
      },
    ],
  }),

  doc({
    section: "pro",
    navLabel: "License and activation",
    slug: "license-and-activation",
    pathname: "/docs/license-and-activation",
    title: "MacWall License & Activation",
    headline: "Activate your MacWall Pro license",
    description: `How MacWall Pro licensing works: one payment for ${minMacs} to ${maxMacs} Macs, instant key activation, finding a lost key and moving a license to a new Mac.`,
    keywords: [
      "macwall license",
      "macwall pro activation",
      "macwall license key",
      "transfer macwall license",
    ],
    publishedAt: "2026-08-02",
    updatedAt: "2026-12-12",
    sections: [
      {
        type: "p",
        text: `MacWall Pro is a one-time purchase, not a subscription. One license covers as many of your Macs as you choose, from ${minMacs} to ${maxMacs}, and each extra Mac costs less. The regular US price is ${proRegularPrice} for ${minMacs} Macs, before tax, and it is lower in many countries. [Pricing](/pricing) shows today's price where you are. You get one license key and free updates, with no account and no recurring charge. Every Mac can try MacWall first with a ${macwallTrial.name}.`,
      },
      { type: "h2", text: "Activate after purchase" },
      {
        type: "ol",
        items: [
          "Complete checkout from [/pricing](/pricing). Payment is processed by Stripe; MacWall never sees your card details.",
          "Stripe returns you to the activation page, which verifies the payment and shows your license key.",
          "MacWall opens and applies the key by itself. If it doesn't open, click **Open MacWall** on that page.",
          "Prefer to paste it? Open MacWall → **Settings** → **MacWall Pro** → **Enter License Key…** and paste the key, or the whole line from the email.",
          "Bought inside MacWall? Pro turns on by itself a few moments after you pay; keep MacWall open.",
        ],
      },
      { type: "h2", text: "Lost your key" },
      {
        type: "p",
        text: `Your key (it starts with MW-) is in the email we send from licenses@macwall.app right after payment. Search for MacWall or "MW-", and check Spam and Promotions. Still missing? In MacWall, open **Settings → MacWall Pro** and click **Email Me My Key**, or use the [lost-key form](/contact#resend-key) with the email you paid with or your receipt number. Either way the key goes to the address used at checkout. You can also email ${supportLink}.`,
      },
      { type: "h2", text: "Move a license to a new Mac" },
      {
        type: "ul",
        items: [
          "A key works on the number of Macs you bought it for. Under that limit, just enter the same key on the new Mac.",
          "At the limit, open **Settings → MacWall Pro** on the old Mac and click **Unlink**. That frees its place at once and removes the key from that Mac; to use Pro there again later, enter the key again.",
          `No longer have the old Mac? Email ${supportLink} with your key and we will release it.`,
          `Need more machines for a studio, a family or a lab? One license goes up to ${maxMacs} Macs; see [/pricing](/pricing).`,
        ],
      },
      { type: "h2", text: "What Pro unlocks" },
      {
        type: "ul",
        items: [
          `Setting live wallpapers from the catalog of ${macwallCatalog.liveCountLabel} entries on your desktop`,
          `Live Lock Screen and Screen Saver on ${macwallLockScreenMacOSVersion} or later`,
          "Importing your own videos and pictures after the trial",
          "Submitting your videos to the community from the Mac app",
        ],
      },
      {
        type: "p",
        text: `${macwallTrial.imports} Synced lyrics, the music scenes and the Notch Hub are part of Pro too. Updates are free for every license.`,
      },
      { type: "h2", text: "Refunds" },
      {
        type: "p",
        text: `Every license has a ${macwall.refundWindowDays}-day money-back guarantee. Email ${supportLink} within ${macwall.refundWindowDays} days of purchase for a full refund, no reason needed; details are in the [Refund Policy](/legal/refund). A refund or a chargeback turns the license key off on every Mac.`,
      },
    ],
    faq: [
      {
        question: "Is MacWall Pro a subscription?",
        answer: `No. Pro is a single payment with free updates: ${proRegularPrice} at the regular US price for ${minMacs} Macs (lower in many countries, plus tax where it applies), and less per Mac on bigger licenses, up to ${maxMacs} Macs. The annual plan is retired for new purchases.`,
      },
      {
        question: "Does the license work offline?",
        answer:
          "Yes. Activation needs an internet connection, and downloaded wallpapers play offline. If your Mac has been offline for a long time, MacWall asks you to reconnect so it can check the license, never to pay again.",
      },
      {
        question: "Do I need to buy again for a new macOS version?",
        answer:
          "No. Lifetime updates mean new releases, including support for new macOS versions and new Pro features, are included.",
      },
    ],
  }),

  doc({
    section: "pro",
    navLabel: "Performance and battery",
    slug: "performance-and-battery",
    pathname: "/docs/performance-and-battery",
    title: "MacWall Performance & Battery Settings",
    headline: "Tune performance, CPU, and battery behavior",
    description:
      "Learn when MacWall pauses live wallpapers, which battery settings are optional and how to measure CPU use and energy impact in Activity Monitor.",
    keywords: [
      "live wallpaper cpu usage mac",
      "macwall battery",
      "macwall performance settings",
      "mac wallpaper battery drain",
      "pause on battery",
    ],
    publishedAt: "2026-08-02",
    updatedAt: "2026-12-26",
    sections: [
      {
        type: "p",
        text: "While MacWall is open, it pauses behind full-screen apps by default. If you usually work in several overlapping windows, there is a separate setting for that. Both options are in **Settings → Battery**.",
      },
      { type: "h2", text: "Pause rules" },
      {
        type: "ul",
        items: [
          `**${power.pauseBehindFullScreen.label}** is on by default. While MacWall is open, a full-screen app pauses the wallpaper on the display it covers.`,
          `**${power.pauseWhenDesktopCovered.label}** is off by default. Turn it on to pause a wallpaper when regular windows hide most of that display.`,
          "**Displays asleep**: always. Nothing decodes while the displays sleep.",
          `**Screen locked**: with ${appPlayback.setting} playback the desktop stops while the Mac is locked. With ${systemPlayback.setting} playback the Lock Screen plays the wallpaper unless you choose **Desktop only** in Settings → Lock Screen → Wallpaper moves.`,
          `**${power.pauseOnBattery.label}** (off by default): since 4.1.0 it ${power.pauseOnBattery.detail}, even while MacWall is closed. Pressing Play overrides it until you plug in or unplug again. Through 4.0.9 it acted only in Low Power Mode or at the low-battery warning.`,
          `**${power.lowerQualityOnBattery.label}** (off by default): ${power.lowerQualityOnBattery.detail}. It also applies in [Low Power Mode](#low-power-mode). With ${systemPlayback.setting} playback the wallpaper shows at most 30 frames a second. With ${appPlayback.setting} playback the picture is scaled to at most 1,920 pixels on its long edge. It's not needed while ${power.pauseOnBattery.label} is on, since the wallpaper is already paused then.`,
          `**${power.pauseWhenBusy.label}** (off by default): ${power.pauseWhenBusy.detail}, then plays again when the load drops.`,
        ],
      },
      {
        type: "p",
        text: `If you quit MacWall with ${systemPlayback.setting} playback, the wallpaper keeps going and MacWall can no longer check for full-screen apps or a busy Mac. **${power.pauseOnBattery.label}** and **${power.pauseWhenDesktopCovered.label}** still work.`,
      },
      {
        type: "p",
        text: `Find playback pause settings in ${power.settingsPath} and Lock Screen motion in Settings → Lock Screen. Automatic pauses hold the last frame and resume playback when the pause condition clears.`,
      },
      { type: "h2", id: "low-power-mode", text: "In Low Power Mode" },
      {
        type: "p",
        text: `Low Power Mode doesn't pause your wallpaper by itself. To make the wallpaper lighter while it's on, turn on **${power.lowerQualityOnBattery.label}** in ${power.settingsPath}. It is off by default. Once on, it applies on battery and in Low Power Mode, even while your Mac is plugged in.`,
      },
      {
        type: "p",
        text: `**${power.pauseOnBattery.label}** is different: it follows the power cable, not Low Power Mode.`,
      },
      { type: "h2", text: "Playback mode and CPU" },
      {
        type: "p",
        text: `On ${macwallLockScreenMacOSVersion} and later, **${systemPlayback.setting}** playback (${playbackPath}) lets macOS play the wallpaper, so MacWall can stay closed: ${systemPlayback.cpu}. With **${appPlayback.setting}** playback MacWall plays the video itself and stays open.`,
      },
      { type: "h2", text: "Verify it yourself" },
      {
        type: "ol",
        items: [
          "Open **Activity Monitor** → **CPU** tab.",
          "Search for `MacWall` and watch the **% CPU** column with a wallpaper playing.",
          "Switch to the **Energy** tab and check **Energy Impact** over a few minutes.",
          "Pause from the menu bar and watch both values drop.",
        ],
      },
      {
        type: "p",
        text: `With ${systemPlayback.setting} playback the video is decoded by macOS's wallpaper process rather than by the MacWall app, so compare the whole Mac's CPU and energy use, not just MacWall's row. Readings vary by Mac, source video, display setup and settings; use the steps above to measure your own setup. What drives the cost, and how to compare readings, is in [live wallpaper CPU and battery use](/blog/live-wallpaper-cpu-usage-mac).`,
      },
      {
        type: "p",
        text: "**Energy Impact** is a relative score, not watts: compare apps on the same Mac, averaged over a few minutes. For a battery reading, run the Mac unplugged for an hour with the wallpaper playing and another hour with it paused, at the same brightness and with the same apps open. A paused wallpaper decodes nothing, so it uses no meaningful power. On a MacBook the display backlight is usually the largest draw, so lowering the brightness saves more than any wallpaper setting.",
      },
      { type: "h2", text: "If usage looks higher than expected" },
      {
        type: "ul",
        items: [
          "**Check the source video.** A 60 fps 8K import costs far more to decode than a 4K 30 fps loop. Re-encode using the guidance in [Import your own videos](/docs/import-your-own-videos).",
          "**Check the codec.** H.264 and HEVC decode in hardware. MacWall converts ProRes first. Not every Mac can read AV1 or VP9, so export those as H.264 or HEVC.",
          `**Count displays.** With ${systemPlayback.setting} playback, displays showing the same video share one player, so only a display with its own wallpaper adds decode work. With ${appPlayback.setting} playback, each display has its own player. Several 4K displays with different loops cost more than one.`,
          "**Check memory too.** [How much RAM a live wallpaper uses](/blog/live-wallpaper-memory-mac) shows how to measure it on your Mac.",
          "**Quit other wallpaper apps.** On macOS 26 there is one system wallpaper, and another app setting its own replaces MacWall's.",
        ],
      },
    ],
    faq: [
      {
        question: "Will a live wallpaper drain my MacBook battery?",
        answer: `Expect a modest cost, similar to a small video playing in a window. ${power.lowerQualityOnBattery.label} reduces it, and ${power.pauseOnBattery.label} stops it entirely whenever your Mac is unplugged. We have not published a measured battery test yet.`,
      },
      {
        question: "Does MacWall pause in Low Power Mode?",
        answer: `Not by itself since 4.1.0. Turn on ${power.pauseOnBattery.label} to hold the frame whenever your Mac is unplugged, whether or not Low Power Mode is on. To keep it moving but decode less, turn on ${power.lowerQualityOnBattery.label}: it also applies in Low Power Mode, even while plugged in.`,
      },
      {
        question: "Does MacWall run when the lid is closed?",
        answer:
          "Not on the built-in display: closing the lid turns it off, and nothing is decoded for it. With an external display and the lid closed, the wallpaper keeps playing on the external display.",
      },
      {
        question: "Does MacWall affect gaming performance?",
        answer: `Games usually run full screen, and ${power.pauseBehindFullScreen.label} (on by default) stops the wallpaper there while MacWall is open. Turn on ${power.pauseWhenBusy.label} for heavy work in a window.`,
      },
    ],
    sources: [
      appleSources.videoToolbox,
      appleSources.activityMonitorEnergy,
      appleSources.powerModes,
    ],
  }),

  doc({
    section: "troubleshooting",
    navLabel: "Fix common issues",
    slug: "troubleshooting",
    pathname: "/docs/troubleshooting",
    title: "MacWall Troubleshooting",
    headline: "Fix the most common MacWall issues",
    description:
      "Wallpaper not showing, stuck on one frame, black after a macOS update, failed downloads or a missing Depth Effect clock, with the fix for each.",
    keywords: [
      "macwall not working",
      "live wallpaper not showing mac",
      "macwall troubleshooting",
      "mac wallpaper black screen",
    ],
    publishedAt: "2026-08-02",
    updatedAt: "2026-12-26",
    sections: [
      {
        type: "p",
        text: "Most issues come from one of four causes: MacWall is out of date or running from the disk image, a pause rule is doing exactly what you asked, another wallpaper app is replacing MacWall's, or a macOS update changed wallpaper behavior. Work through the matching section below.",
      },
      { type: "h2", text: "Wallpaper does not appear" },
      {
        type: "ol",
        items: [
          "Update MacWall (Settings → Help & About → Check Now). Most apply errors are fixed in the latest version.",
          "Make sure MacWall is in Applications and opened from there, not from the disk image, and quit other live wallpaper apps.",
          "Check the MacWall menu bar icon. If the wallpaper is paused, press Play.",
          `Check the pause rules: a full-screen app in front, ${power.pauseOnBattery.label} while unplugged, or ${power.pauseWhenBusy.label} during heavy work.`,
          `If MacWall says macOS didn't start the wallpaper, click **Use MacWall App** on that message, or choose ${appPlayback.setting} in ${playbackPath}.`,
          "Click **Set Wallpaper** again.",
        ],
      },
      { type: "h2", text: "Playback is frozen on one frame" },
      {
        type: "p",
        text: `A frozen frame is what a paused wallpaper looks like. That is deliberate, not a crash. Press Play in the menu bar. If it pauses again right away, a rule is firing: a full-screen app, ${power.pauseOnBattery.label} while unplugged, or ${power.pauseWhenBusy.label}. Review them in [Performance and battery](/docs/performance-and-battery). If no rule explains it, [find out why a live wallpaper freezes](/blog/live-wallpaper-freezing-mac).`,
      },
      { type: "h2", text: "Downloads fail or stall" },
      {
        type: "ul",
        items: [
          "Catalog videos are served over HTTPS from a CDN. A VPN, corporate proxy, or content filter can block them, so try with it off.",
          "Confirm free disk space. 4K loops are large. Settings → Storage & Reset → Caches can free room.",
          "Retry from the wallpaper's page; MacWall resumes where the download stopped rather than starting from zero.",
          "Still waiting? [Why a wallpaper download gets stuck](/blog/mac-wallpaper-download-stuck) explains each message on the button.",
        ],
      },
      { type: "h2", text: "Black desktop after a macOS update" },
      {
        type: "ol",
        items: [
          "Update MacWall first. [/download](/download) always serves the current build, and wallpaper behavior changes between macOS releases.",
          "Make sure MacWall is running (its icon is in the menu bar), then click **Set Wallpaper** again.",
          "Your own ProRes video can stay black while MacWall converts it, so give it a moment. If the video uses AV1 or VP9, export it as H.264 or HEVC: not every Mac can read those.",
          "If the desktop stays black, restart your Mac and set the wallpaper again.",
        ],
      },
      {
        type: "p",
        text: "If it goes black only when your Mac wakes, follow [the steps for a black wallpaper after sleep](/blog/wallpaper-black-after-sleep-mac).",
      },
      { type: "h2", text: "Lock Screen motion missing" },
      {
        type: "p",
        text: "Lock Screen playback needs Pro (or the trial) and macOS 26 or later. The full checklist is in [Live Lock Screen and Screen Saver](/docs/live-lock-screen-and-screen-saver).",
      },
      {
        type: "h2",
        id: "depth-effect",
        text: "The Depth Effect clock doesn't show, or stays in front",
      },
      {
        type: "p",
        text: `If you see only your Mac's own clock, macOS is still showing it in place of MacWall's. Check these in order:`,
      },
      {
        type: "ol",
        items: [
          "In System Settings → Wallpaper, open **Clock Appearance** and set **Show large clock** to **Never**.",
          `In MacWall, make sure ${playbackPath} is set to **${systemPlayback.setting}**. Depth Effect doesn't show with ${appPlayback.setting} playback, and it needs ${macwallLockScreenMacOSVersion} or later.`,
          "Check that **Depth Effect** is on in **Settings → Lock Screen**. It is off until you turn it on, and needs Pro or the trial.",
          "Lock your Mac (**Control-Command-Q**) and look again.",
        ],
      },
      {
        type: "p",
        text: "If the clock shows but nothing stands in front of it, read the line under **Clock** in the same settings. When a wallpaper has no clear subject, the clock stays in front, so try one with a single person, animal or car. If MacWall says the subject couldn't be found, click **Customize…** to try again.",
      },
      {
        type: "p",
        text: "No clock at all? Depth Effect is off while **Show large clock** is still set to Never. Turn either one back on. The full setup is in [Put the clock behind your wallpaper's subject](/docs/live-lock-screen-and-screen-saver#depth-effect).",
      },
      { type: "h2", text: "Still stuck" },
      {
        type: "p",
        text: `Ask on [Discord](${macwall.discordInvite}), where the team and other people answer, or email ${supportLink} with your macOS version, Mac model, MacWall version and what you already tried. **Settings → Help & About → Support report** saves a file you can attach to an email. It has no license key, and nothing is sent by itself. Discord is public, so use email for payments and license keys.`,
      },
    ],
    faq: [
      {
        question: "Can I run MacWall alongside another wallpaper app?",
        answer:
          "Not reliably. On macOS 26 there is one system wallpaper: another wallpaper app, or a still image set in System Settings, replaces MacWall's. Quit the other app, then click Set Wallpaper in MacWall.",
      },
      {
        question: "How do I report a bug?",
        answer: `Email ${supportLink} with your macOS and MacWall versions and steps to reproduce, and attach the support report from Settings → Help & About. Fixes ship in the next release and are listed in [the changelog](/changelog).`,
      },
    ],
  }),

  doc({
    section: "troubleshooting",
    navLabel: "Uninstall MacWall",
    slug: "uninstall-macwall",
    pathname: "/docs/uninstall-macwall",
    title: "Uninstall MacWall",
    headline: "Uninstall MacWall completely",
    description:
      "Remove MacWall from your Mac, get your own wallpaper back on the desktop and Lock Screen, delete its downloaded videos and keep your license for later.",
    keywords: [
      "uninstall macwall",
      "remove macwall mac",
      "delete live wallpaper app mac",
    ],
    publishedAt: "2026-08-02",
    updatedAt: "2026-12-20",
    sections: [
      {
        type: "p",
        text: "MacWall installs no kernel extensions and no launch daemons. The cleanest way to remove it is built in: **Uninstall MacWall** gives your own wallpaper back, takes MacWall out of Login Items, deletes its downloads, caches and settings, turns off its wallpaper extension and moves the app to the Trash.",
      },
      { type: "h2", text: "Uninstall from MacWall's settings" },
      {
        type: "ol",
        items: [
          "Click the MacWall menu bar icon → **⋯** → **Settings…**.",
          "Open **Storage & Reset** and click **Uninstall…** next to Uninstall MacWall, then confirm.",
          "MacWall lists anything it couldn't remove, then quits. Empty the Trash when you're ready.",
        ],
      },
      { type: "h2", text: "Remove it by hand" },
      {
        type: "ol",
        items: [
          "With MacWall open, choose **Wallpaper → Stop Wallpaper** at the top of the screen. This gives your own macOS wallpaper back; quitting alone doesn't, because with System Wallpaper playback the wallpaper keeps playing after you quit.",
          "Click the MacWall menu bar icon and choose **⋯** → **Quit MacWall**.",
          "Open **Applications** and move **MacWall** to the Trash.",
          "In Finder press **Shift-Command-G**, go to `~/Library/Application Support/` and delete the **MacWall** folder, where downloaded and added videos are kept. Do the same in `~/Library/Caches/`.",
          "To clear settings too, delete `com.macwall.ogapps.plist` from `~/Library/Preferences/`.",
          "If you turned on Open MacWall at login, remove MacWall in System Settings → General → Login Items & Extensions.",
        ],
      },
      { type: "h2", text: "Your license after uninstalling" },
      {
        type: "p",
        text: `A Pro license belongs to you, not to the install, and uninstalling doesn't unlink it. Keep the key: reinstalling and entering it restores Pro. To free that Mac's place on your license, click **Unlink** in Settings → MacWall Pro **before** removing the app, or email ${supportLink} and we will release it.`,
      },
    ],
    faq: [
      {
        question: "Does uninstalling change my desktop wallpaper back?",
        answer:
          "Yes, with Uninstall MacWall in Settings → Storage & Reset, or with Stop Wallpaper in MacWall's Wallpaper menu before you remove the app by hand. Both put back the wallpaper you had before MacWall.",
      },
      {
        question: "Do I lose imported videos?",
        answer:
          "Your original files stay wherever you keep them. Uninstalling removes only MacWall's own copies.",
      },
      {
        question: "What's the difference between Reset and Uninstall?",
        answer:
          "Reset MacWall (Settings → Storage & Reset) removes downloads, your own videos, the listening journal and settings but keeps your license, favorites and the lyrics you edited, so you can start over. Uninstall MacWall removes the app and its files completely.",
      },
    ],
  }),

  doc({
    section: "developers",
    navLabel: "Public API & feeds",
    slug: "public-api",
    pathname: "/docs/public-api",
    title: "MacWall Public API & Machine-Readable Feeds",
    headline: "Public API and machine-readable feeds",
    description:
      "Read-only MacWall endpoints for the wallpaper catalog and release metadata, plus the RSS, JSON Feed, llms.txt and API catalog documents for this site.",
    keywords: [
      "macwall api",
      "wallpaper api",
      "macwall rss feed",
      "macwall llms.txt",
      "api catalog",
    ],
    publishedAt: "2026-08-02",
    updatedAt: "2026-10-27",
    sections: [
      {
        type: "p",
        text: "MacWall publishes a small read-only HTTP surface plus a set of discovery documents. Everything below is public, unauthenticated, JSON or text, and CDN-cached. Machine clients should start at [/.well-known/api-catalog](/.well-known/api-catalog), which links to every endpoint and its OpenAPI description.",
      },
      { type: "h2", text: "Catalog: GET /api/wallpapers" },
      {
        type: "p",
        text: "Paginated public wallpaper catalog. Same data that powers [the web gallery](/wallpapers).",
      },
      {
        type: "ul",
        items: [
          "`q`: case-insensitive search across name, id, category and resolution.",
          `\`category\`: one of ${macwall.categories.join(", ")}.`,
          "`tag`: filter by a single tag.",
          "`sort`: `newest` (default), `popular`, or `older`.",
          "`page`: 1-based page number, default `1`.",
          "`limit`: items per page, default `24`, at most `60`.",
        ],
      },
      {
        type: "p",
        text: "Returns `{ wallpapers, total, page, limit, hasMore }`. Each wallpaper includes `id`, `name`, `category`, `tags`, `resolution`, `durationSeconds`, `fileSizeBytes`, `videoKey`, `thumbKey`, `thumbUrl`, `videoUrl`, `likeCount`, and `createdAt`. A page past the end returns `200` with an empty `wallpapers` array and `hasMore: false`. `videoUrl` is a downscaled, silent web preview, not the source file; full-resolution wallpapers are only available in the app.",
      },
      {
        type: "h2",
        text: "Releases: GET /api/installers/releases/version.json",
      },
      {
        type: "p",
        text: "Current release metadata: `version`, optional `build`, a download `url`, and optional `notes`. This is the same feed the in-app updater reads and the source for [the changelog](/changelog). It is intentionally uncached so a new build is visible immediately.",
      },
      { type: "h2", text: "Installer: GET /download/latest" },
      {
        type: "p",
        text: "Stable path that `302`-redirects to the current signed DMG. Link to this rather than a versioned file so your link never goes stale.",
      },
      { type: "h2", text: "Discovery documents" },
      {
        type: "ul",
        items: [
          "[/ai-info](/ai-info) and [/ai-info.md](/ai-info.md): canonical product facts, limitations, source precedence, and assistant guidance.",
          "[/.well-known/api-catalog](/.well-known/api-catalog): RFC 9727 API catalog in `application/linkset+json`.",
          "[/openapi.json](/openapi.json): OpenAPI 3.1 description of the endpoints above.",
          "[/llms.txt](/llms.txt): curated Markdown index of the whole site for language models.",
          "[/llms-full.txt](/llms-full.txt): combined long-form product, documentation, blog, and comparison text.",
          "[/rss.xml](/rss.xml), [/atom.xml](/atom.xml), [/feed.json](/feed.json): blog feeds in RSS 2.0, Atom 1.0, and JSON Feed 1.1.",
          "[/sitemap.xml](/sitemap.xml) and [/robots.txt](/robots.txt): crawl surface.",
          "[/ai.txt](/ai.txt) and the [crawler policy](/ai-info#crawlers): AI and crawler usage policy.",
        ],
      },
      { type: "h2", text: "Markdown twin of every page" },
      {
        type: "p",
        text: "Append `.md` to any content URL to get a clean Markdown version with YAML frontmatter, for example `/blog/how-to-set-live-wallpaper-mac.md` or `/docs/public-api.md`. These responses are `text/markdown` and `noindex`, so they exist for agents and pipelines without competing with the HTML page in search.",
      },
      { type: "h2", text: "Fair use" },
      {
        type: "ul",
        items: [
          "Cache responses and keep request rates reasonable. These endpoints are shared infrastructure, not a bulk export.",
          "Hotlinking video files is discouraged; link to the wallpaper page or the app deep link instead.",
          "Wallpaper videos are licensed for use inside MacWall and are not redistributable. See [Terms](/legal/terms).",
          "Send a descriptive `User-Agent` with a contact URL so we can reach you before rate limiting you.",
        ],
      },
    ],
    faq: [
      {
        question: "Do I need an API key?",
        answer:
          "No. These endpoints are public and unauthenticated. There is no write API and no user data exposed.",
      },
      {
        question: "Is the API versioned?",
        answer:
          "Response shapes are additive: new fields may appear, existing ones are not renamed or removed without notice in [the changelog](/changelog).",
      },
      {
        question: "Can I use the catalog data in my own app?",
        answer: `Metadata, yes, with attribution and a link back to macwall.app. The wallpaper videos themselves are licensed for MacWall use only. Ask first at ${supportLink}.`,
      },
    ],
  }),
]

export function getDocsPage(slug: string): DocsPage | undefined {
  return docsPages.find((page) => page.slug === slug)
}

export function getAllDocsSlugs(): string[] {
  return docsPages.map((page) => page.slug)
}

/** Newest `updatedAt` across the docs, for the hub's dateModified. */
export function docsLastUpdatedIso(): string {
  return docsPages
    .map((page) => page.updatedAt)
    .reduce((latest, iso) => (iso > latest ? iso : latest))
}

export function docsPagesBySection(): {
  id: DocsSectionId
  label: string
  pages: DocsPage[]
}[] {
  return DOCS_SECTION_ORDER.map((id) => ({
    id,
    label: DOCS_SECTION_LABELS[id],
    pages: docsPages.filter((page) => page.section === id),
  })).filter((group) => group.pages.length > 0)
}
