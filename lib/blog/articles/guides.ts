import { blogSources } from "@/lib/blog/sources"
import { sourcesBlocks, type PageSource } from "@/lib/content/sources"
import type { BlogArticleInput } from "@/lib/content/types"
import { MACS_PER_KEY, maxExtraSeats } from "@/lib/pricing/mac-seats"
import {
  macwall,
  macwallBatteryPolicy,
  macwallCatalog,
  macwallImportFormatsLabel,
  macwallImportFormatsOrLabel,
  macwallLockScreenMacOSVersion,
  macwallMinimumMacOSVersion,
  macwallPermissions,
  macwallPlaybackModes,
  macwallRotation,
  macwallSupportedMacOS,
  macwallTrial,
} from "@/lib/macwall-site"

/** Pages the Lock Screen guide cites for how macOS plays Lock Screen video, read 6 November 2026. */
const lockScreenVideoSources = {
  tahoeCompatibility: {
    name: "macOS Tahoe 26 is compatible with these computers",
    url: "https://support.apple.com/en-us/122867",
    publisher: "Apple Support",
    accessed: "2026-11-06",
  },
  hevcTemporalLevel: {
    name: "kCMSampleAttachmentKey_HEVCTemporalLevelInfo",
    url: "https://developer.apple.com/documentation/coremedia/kcmsampleattachmentkey_hevctemporallevelinfo",
    publisher: "Apple Developer",
    accessed: "2026-11-06",
  },
  baseLayerFrameRate: {
    name: "kVTCompressionPropertyKey_BaseLayerFrameRate",
    url: "https://developer.apple.com/documentation/videotoolbox/kvtcompressionpropertykey_baselayerframerate",
    publisher: "Apple Developer",
    accessed: "2026-11-06",
  },
} as const satisfies Record<string, PageSource>

/** "Full Disk Access, Accessibility or Screen Recording" */
const neverAskedPermissions = `${macwallPermissions.never.slice(0, -1).join(", ")} or ${macwallPermissions.never[macwallPermissions.never.length - 1]}`

export const guideArticles: BlogArticleInput[] = [
  {
    slug: "how-to-set-live-wallpaper-mac",
    pathname: "/blog/how-to-set-live-wallpaper-mac",
    title: "How to Set a Live Wallpaper on Mac",
    headline: "How to Set a Live Wallpaper or Photo on Your Mac",
    description:
      "Set a live wallpaper on your Mac: install an app, pick a video loop and click Set Wallpaper. Plus how to change a normal wallpaper in System Settings.",
    excerpt:
      "A live video wallpaper with MacWall, Apple's steps for changing and rotating a normal wallpaper on macOS 27 and Tahoe, and the rest of a custom desktop.",
    category: "guides",
    publishedAt: "2026-07-13",
    updatedAt: "2026-12-26",
    keywords: [
      "how to change wallpaper on mac",
      "how to change macbook wallpaper",
      "how to change desktop wallpaper on mac",
      "how to set live wallpaper on mac",
      "animated wallpaper mac",
      "live wallpaper macbook",
      "rotate wallpaper mac",
      "how to set a photo as wallpaper on mac",
      "how to customize mac desktop",
      "how to customize macbook",
    ],
    sections: [
      {
        type: "p",
        text: `**To set a live wallpaper on a Mac, install an app such as MacWall, open a wallpaper and click Set Wallpaper. System Settings has no option for a video that keeps playing on the desktop. For a still photo or one of Apple's wallpapers, open System Settings, click Wallpaper in the sidebar and pick one.**`,
      },
      {
        type: "p",
        text: `The live wallpaper steps come first, then the System Settings steps, which come from Apple's help pages for macOS 27 Golden Gate, the current version, and macOS Tahoe 26. Apple gives one set of steps for every Mac, so a MacBook Air or MacBook Pro works exactly like an iMac. To check which version you have, choose Apple menu > About This Mac. MacWall runs on ${macwallSupportedMacOS.architectures} with ${macwallMinimumMacOSVersion} or later.`,
      },
      {
        type: "h2",
        text: "Set a live wallpaper with MacWall",
        id: "live-wallpaper",
      },
      {
        type: "p",
        text: `Apple's help pages describe still images, Dynamic Wallpapers, and aerials that move when you lock or unlock. None of them describes a video that keeps playing on the desktop while you work. MacWall does: a native Mac app with ${macwallCatalog.liveCountLabel} live wallpapers, most in 4K.`,
      },
      { type: "h3", text: "Step 1: Install MacWall" },
      {
        type: "p",
        text: `[Download MacWall](/download), open the DMG and drag MacWall to Applications, then open it from Applications rather than from the DMG (running it from the disk image is a common cause of black flashes). At the end of setup, choose **Try Free**, then **Start Free Trial**, for the ${macwallTrial.name}: ${macwallTrial.includesLabel}, once per Mac. It asks for your email address, never a card. You can [compare the free wallpaper options](/blog/animated-desktop-background-mac-free) before choosing an app.`,
      },
      { type: "h3", text: "Step 2: Pick a wallpaper" },
      {
        type: "p",
        text: `Browse **Home** and **Explore** in the app, or press Command-K to search. The catalog has ${macwallCatalog.liveCountLabel} loops, most in 4K, across ${macwall.categories.length} categories: ${macwall.categories.join(", ")}. Open one to preview it, then click **Set Wallpaper**. Your desktop stays as it is until you do. MacWall downloads the full file first, so the loop keeps playing offline afterwards. You can also start from the [web gallery](/wallpapers): every wallpaper page has a **Set on Mac** button that opens it in the app.`,
      },
      { type: "h3", text: "Step 3: Choose how it plays" },
      {
        type: "p",
        text: `MacWall has two playback modes in **${macwallPlaybackModes.settingsPath}**:`,
      },
      {
        type: "ul",
        items: [
          `**${macwallPlaybackModes.systemWallpaper.setting}** (${macwallPlaybackModes.systemWallpaper.minimumMacOS} and later, the default for new installs there): ${macwallPlaybackModes.systemWallpaper.summary}`,
          `**${macwallPlaybackModes.app.setting}** (every supported version, and the only mode on macOS 15): ${macwallPlaybackModes.app.summary}`,
        ],
      },
      {
        type: "p",
        text: `With ${macwallPlaybackModes.systemWallpaper.setting}, ${macwallPlaybackModes.systemWallpaper.cpu}. With ${macwallPlaybackModes.app.setting}, turn on **Open MacWall at login** so the desktop moves after a restart.`,
      },
      { type: "h3", text: "Step 4: Control it from the menu bar" },
      {
        type: "p",
        text: "Click the MacWall icon in the menu bar for what's playing and quick controls: play or pause, the previous or next wallpaper, sound and speed. Stop Wallpaper is in MacWall's Wallpaper menu. From any app, Control-Option-Command-P plays or pauses and Control-Option-Command-M turns sound on or off. A paused wallpaper keeps its last frame and starts again on its own.",
      },
      { type: "h3", text: "Step 5: Add the Lock Screen (optional)" },
      {
        type: "p",
        text: `On ${macwallLockScreenMacOSVersion} or later, MacWall can play on the Lock Screen and as the screen saver too, with Pro or during the trial. With ${macwallPlaybackModes.systemWallpaper.setting} it happens on its own; with ${macwallPlaybackModes.app.setting}, turn on **Show on Lock Screen and screen saver** in Settings → Lock Screen. The Lock Screen guide is [how to change the Lock Screen on Mac](/blog/how-to-change-lock-screen-on-mac).`,
      },
      { type: "h3", text: "Rotate live wallpapers" },
      {
        type: "p",
        text: `${macwallRotation.summary} To switch to a particular video every evening, [schedule your wallpaper by time of day](/blog/schedule-wallpaper-mac).`,
      },
      {
        type: "table",
        columns: ["Option", "What changes", "Interval"],
        rows: [
          [
            "Shuffle Aerials (macOS)",
            "Still aerial images",
            "Set in the Shuffle pop-up menu (values not listed by Apple)",
          ],
          [
            "Your Photos shuffle (macOS)",
            "Your own photos",
            "Set in Wallpaper settings",
          ],
          [
            "Colors Rotate (macOS)",
            "Solid colors",
            "Cycles with the Rotate button",
          ],
          [
            "Dynamic Wallpapers (macOS)",
            "Brightness of one image",
            "Follows the time of day where you are",
          ],
          ["MacWall Shuffle", "Video wallpapers", macwallRotation.intervals],
          ["MacWall Playlists", "Video wallpapers", "By time of day"],
        ],
        caption:
          "macOS rows from Apple Support; MacWall rows from the MacWall docs.",
      },
      { type: "h2", text: "Live wallpapers on a MacBook" },
      {
        type: "p",
        text: `${macwallBatteryPolicy.summary} The settings worth knowing on a laptop, all in **${macwallBatteryPolicy.settingsPath}**:`,
      },
      {
        type: "ul",
        items: [
          `**${macwallBatteryPolicy.pauseOnBattery.label}** (off by default): ${macwallBatteryPolicy.pauseOnBattery.detail}. Turn it on if you work unplugged and want the most battery.`,
          `**${macwallBatteryPolicy.lowerQualityOnBattery.label}** (off by default): ${macwallBatteryPolicy.lowerQualityOnBattery.detail}. A middle ground when you still want motion.`,
          `**${macwallBatteryPolicy.pauseWhenBusy.label}** (off by default): ${macwallBatteryPolicy.pauseWhenBusy.detail}.`,
          `**${macwallBatteryPolicy.pauseBehindFullScreen.label}** (on by default): while MacWall is open, a wallpaper covered by a full-screen app, a video call or a game does no decoding.`,
        ],
      },
      {
        type: "p",
        text: "Match the loop to the screen: a 4K loop on a 13-inch MacBook Air decodes pixels the panel can't show. [MacBook wallpaper size](/blog/macbook-wallpaper-size) lists every model's native resolution, and [live wallpaper CPU and battery use](/blog/live-wallpaper-cpu-usage-mac) explains what drives the cost. On Apple silicon MacBooks, MacWall's Bend effect also frosts and dims the desktop as you close the lid; see [Bend](/bend).",
      },
      { type: "h2", text: "Use your own video" },
      {
        type: "p",
        text: `During the trial or with Pro, click **Add Wallpaper** (Command-O), choose **Private** and drop in up to 10 ${macwallImportFormatsLabel} files. They stay on your Mac and play like any catalog wallpaper. An animated GIF won't move, so convert it with the [GIF to video converter](/tools/gif-to-video-wallpaper) first. Encoding settings are in [how to use a video as your wallpaper](/blog/how-to-use-video-as-wallpaper-mac).`,
      },
      {
        type: "h2",
        text: "Change the wallpaper in System Settings",
        id: "change-wallpaper",
      },
      {
        type: "ol",
        items: [
          "Choose Apple menu > **System Settings**.",
          "Click **Wallpaper** in the sidebar. Apple notes that you may need to scroll down to see it.",
          "Click a wallpaper in one of the categories, or go to **Your Photos** to use an image of your own.",
        ],
      },
      {
        type: "p",
        text: "Apple groups its wallpapers into categories. macOS 27 adds a Mac category that macOS 26 does not have; the rest of the list is the same.",
      },
      {
        type: "table",
        columns: [
          "Category",
          "macOS 27",
          "macOS 26",
          "What Apple says about it",
        ],
        rows: [
          [
            "Dynamic Wallpapers",
            "Yes",
            "Yes",
            "Images that brighten and darken based on the time of day for your location",
          ],
          [
            "Your Photos",
            "Yes",
            "Yes",
            "Your own images, added with Add Photo",
          ],
          [
            "Landscape, Cityscape, Underwater, Earth",
            "Yes",
            "Yes",
            "Aerials that animate as you lock or unlock your Mac",
          ],
          ["Mac", "Yes", "No", "Listed in macOS 27 only"],
          [
            "Shuffle Aerials",
            "Yes",
            "Yes",
            "Still aerial images that change at an interval you set",
          ],
          ["Pictures", "Yes", "Yes", "Listed in both versions"],
          ["Colors", "Yes", "Yes", "Solid colors, with a Rotate button"],
        ],
        caption:
          "Wallpaper categories in System Settings, from Apple Support, accessed 27 October 2026.",
      },
      { type: "h3", text: "Use your own photo" },
      {
        type: "ol",
        items: [
          "Open System Settings > Wallpaper and find **Your Photos**.",
          "Click **Add Photo**.",
          "Choose **Choose from Photos**, **Choose File**, or **Choose Folder**, then select the image or folder.",
        ],
      },
      {
        type: "p",
        text: "You can also drag an image file onto the wallpaper thumbnail at the top of Wallpaper settings. For a sharp result, use an image at least as large as your screen's native resolution. [MacBook wallpaper size](/blog/macbook-wallpaper-size) lists Apple's figure for every current model, the [screen resolution checker](/tools/screen-resolution) helps you confirm your screen, and the [wallpaper resizer](/tools/wallpaper-resizer) fits an image to it.",
      },
      { type: "h3", text: "Set a wallpaper from Photos, Finder, or Safari" },
      {
        type: "ul",
        items: [
          "**Photos**: select a photo, click the Share button, then choose **Set Wallpaper**.",
          "**Finder**: Control-click an image file, then choose **Set Desktop Picture**.",
          "**Safari**: Control-click an image on a web page, then choose **Use Image as Desktop Wallpaper**.",
        ],
      },
      { type: "h2", text: "Rotate wallpapers automatically", id: "rotate" },
      {
        type: "p",
        text: "macOS can change the wallpaper for you. Apple's current help pages describe three ways to do it:",
      },
      {
        type: "ul",
        items: [
          "**Shuffle Aerials**: still aerial images that change at an interval you set. Pick the interval from the pop-up menu next to **Shuffle** at the top of the window.",
          "**Your Photos**: photos you added can also shuffle, so a folder of your own images becomes a rotating set.",
          "**Colors**: the **Rotate** button cycles through Apple's solid colors.",
        ],
      },
      {
        type: "p",
        text: "Apple's pages for macOS 26 and 27 do not list the interval values, so open the Shuffle pop-up menu on your Mac to see which options it offers. On macOS Ventura 13 the same feature used different labels: turn on **Auto-Rotate** to cycle through the pictures in a folder or album, choose a time interval from the **Change picture** pop-up menu, and select **Randomly** to shuffle the order. Ventura also lists five ways to arrange a picture: Fill Screen, Fit to Screen, Stretch to Fill Screen, Center, and Tile.",
      },
      {
        type: "p",
        text: "A Dynamic Wallpaper needs no schedule. Apple describes these images as ones that brighten and darken based on the time of day for your current location, and the Appearance pop-up menu offers Automatic, Dynamic, Light (Still), and Dark (Still). Apple first shipped the idea in macOS Mojave in 2018 as Dynamic Desktop. The full comparison is in [dynamic wallpaper vs live wallpaper](/blog/dynamic-wallpaper-vs-live-wallpaper-mac).",
      },
      { type: "h2", text: "Aerials, the screen saver, and the Lock Screen" },
      {
        type: "p",
        text: "On macOS 26 and 27, the aerial wallpapers (Landscape, Cityscape, Underwater, and Earth) animate as you lock or unlock your Mac, and the aerial you choose as wallpaper is also the screen saver by default. The Lock Screen shows the same picture as the desktop, so changing one changes the other. Screen saver options are in System Settings > Wallpaper > Screen Saver, and the idle timing is in System Settings > Lock Screen; both are covered in [how to change the Lock Screen and screen saver on Mac](/blog/how-to-change-lock-screen-on-mac).",
      },
      {
        type: "p",
        text: "macOS Sonoma 14 worked the other way round: in Screen Saver settings you turned on **Show as wallpaper** to use a still aerial image as the desktop picture. That label does not appear on Apple's macOS 26 or 27 pages.",
      },
      { type: "h2", text: "Multiple displays and Spaces" },
      {
        type: "p",
        text: "Apple's Wallpaper settings page covers one switch for bigger setups: if you added desktop spaces or connected more than one display, turn on **Show on all Spaces** to use the same wallpaper on every space and display. Apple's page does not give steps for a different picture on each display. For that, and for live wallpapers across several screens, see [multi-monitor wallpaper on Mac](/blog/multi-monitor-wallpaper-mac).",
      },
      {
        type: "h2",
        text: "Customize the rest of the desktop",
        id: "customize-desktop",
      },
      {
        type: "p",
        text: "The wallpaper sets the mood, and everything else takes its color from it, especially the translucent Liquid Glass menus and Dock of macOS Tahoe and later. These changes work the same on a MacBook Air, a MacBook Pro or a desktop Mac.",
      },
      {
        type: "ul",
        items: [
          "**Appearance and Liquid Glass**: System Settings > Appearance chooses Light, Dark or Auto, plus an accent color and a highlight color. On macOS 27, Apple says you can also customize how Liquid Glass looks, from ultraclear to fully tinted, in the same settings. An accent that matches the wallpaper, purple with a purple loop for example, ties the system together.",
          "To follow a song while you work, [float synced lyrics over your apps](/blog/spotify-apple-music-lyrics-mac) or try a [music visualizer around the screen](/blog/music-visualizer-mac).",
          "**Desktop widgets**: Control-click an empty part of the desktop, choose **Edit Widgets**, and drag widgets such as Calendar, Weather, Reminders or Clock onto it. This works on macOS Sonoma and later, and widgets from iPhone apps work too when your iPhone is nearby or on the same network.",
          "**Hide desktop icons**: in Finder > Settings > General, uncheck hard disks, external disks and connected servers under **Show these items on the desktop**, or turn on **Use Stacks** (Control-click the desktop) to group files. To hide every icon, run `defaults write com.apple.finder CreateDesktop false; killall Finder` in Terminal; replace `false` with `true` to bring them back.",
          "**The Dock**: in System Settings > Desktop & Dock, turn on **Automatically hide and show the Dock**, which also gives a 13-inch screen more room, and turn off **Show suggested and recent apps in Dock**. Drag apps you rarely use out of the Dock until you see Remove.",
          "**The menu bar**: hold Command and drag menu bar icons to reorder or remove them, and choose which system icons appear in System Settings > Control Center. Setting the menu bar to hide automatically gives a cleaner desktop.",
          "**Custom app and folder icons**: copy an image (PNG works best), select the app or folder in Finder, press Command-I to open Get Info, click the small icon at the top left and press Command-V. On macOS Tahoe and later, folders can also take a color and a symbol or emoji directly from the Finder.",
          "**Stage Manager and Spaces**: Stage Manager (in Control Center) keeps one app in focus and parks the rest at the side, leaving more of the wallpaper visible. Spaces in Mission Control give each workspace its own wallpaper, unless **Show on all Spaces** is on in Wallpaper settings.",
          "**Lock Screen and screen saver**: the Lock Screen shows your wallpaper; on macOS 26 and 27, **Clock Appearance** in Wallpaper settings sets the large clock's font, weight and where it appears, System Settings > Lock Screen adds a message, and Users & Groups sets your login picture. Steps for each are in [how to change the Lock Screen and screen saver on Mac](/blog/how-to-change-lock-screen-on-mac).",
          "**Battery**: fewer widgets that refresh often, a still or Dynamic Wallpaper when you need every minute, and a live wallpaper that pauses when it is hidden all help a MacBook last unplugged.",
        ],
      },
      { type: "h2", text: "Where to find live wallpapers" },
      {
        type: "p",
        text: "Browse the [web gallery](/wallpapers) or start from a collection such as [rain](/wallpapers/collections/rain), [lofi](/wallpapers/collections/lofi), [purple](/wallpapers/collections/purple), [galaxy](/wallpapers/collections/galaxy) or [ocean](/wallpapers/collections/ocean), or a category such as [anime](/wallpapers/anime). For a laptop, start with [MacBook live wallpapers](/wallpapers/macbook). The [MacBook Air](/wallpapers/display/macbook-air) and [MacBook Pro](/wallpapers/display/macbook-pro) pages list loops sized for those panels. Full app steps are also in [set a live wallpaper](/docs/set-a-live-wallpaper), and prices are on the [pricing page](/pricing).",
      },
      { type: "h2", text: "Sources" },
      {
        type: "ul",
        items: [
          "[Customize the wallpaper on your Mac (macOS 27)](https://support.apple.com/guide/mac-help/mchlp3013/mac), Apple Support, accessed 27 October 2026",
          "[Customize the wallpaper on your Mac (macOS Tahoe 26)](https://support.apple.com/guide/mac-help/mchlp3013/26.0/mac/26), Apple Support, accessed 27 October 2026",
          "[Wallpaper settings on Mac (macOS 27)](https://support.apple.com/guide/mac-help/mchlp1103/mac), Apple Support, accessed 27 October 2026",
          "[Wallpaper settings on Mac (macOS Tahoe 26)](https://support.apple.com/guide/mac-help/mchlp1103/26/mac/26), Apple Support, accessed 27 October 2026",
          "[Wallpaper settings on Mac (macOS Ventura 13)](https://support.apple.com/guide/mac-help/mchlp1103/13.0/mac/13.0), Apple Support, accessed 27 October 2026",
          "[Use a screen saver on your Mac](https://support.apple.com/guide/mac-help/use-a-screen-saver-mchl4b68853d/mac), Apple Support, accessed 27 October 2026",
          "[Change Screen Saver settings on Mac](https://support.apple.com/guide/mac-help/change-screen-saver-settings-mchlp1227/mac), Apple Support, accessed 27 October 2026",
          "[Change Screen Saver settings on Mac (macOS Sonoma 14)](https://support.apple.com/guide/mac-help/mchlp1227/14.0/mac/14.0), Apple Support, accessed 27 October 2026",
          "[Find out which macOS your Mac is using](https://support.apple.com/en-us/109033), Apple Support, accessed 27 October 2026",
          "[Apple introduces macOS Mojave](https://www.apple.com/newsroom/2018/06/apple-introduces-macos-mojave/), Apple Newsroom, accessed 27 October 2026",
        ],
      },
    ],
    faq: [
      {
        question: "How do I change the wallpaper on a MacBook?",
        answer:
          "The same way as on any Mac: choose Apple menu > System Settings, click Wallpaper in the sidebar, and pick a wallpaper or add your own under Your Photos. Apple's steps do not differ between MacBook Air, MacBook Pro, and desktop Macs.",
      },
      {
        question: "How do I make my Mac wallpaper rotate automatically?",
        answer:
          "In System Settings > Wallpaper, choose Shuffle Aerials or let Your Photos shuffle, then set the interval in the pop-up menu next to Shuffle. On macOS Ventura the options are called Auto-Rotate, Change picture, and Randomly. MacWall’s Shuffle rotates saved live wallpapers at intervals from five minutes to one week.",
      },
      {
        question: "Can you have a live wallpaper on a Mac?",
        answer: `Yes, with an app. macOS plays Dynamic Wallpapers and aerials that animate at lock and unlock, but a video that keeps playing on the desktop needs an app such as MacWall, which runs on ${macwallMinimumMacOSVersion} or later.`,
      },
      {
        question: "How do I get a live wallpaper on my MacBook?",
        answer:
          "Install MacWall, open a wallpaper from the catalog and click Set Wallpaper. It works on every MacBook Air and MacBook Pro that runs macOS 15 or later, Apple silicon or Intel.",
      },
      {
        question: "How do I use the same wallpaper on every display?",
        answer:
          "Turn on Show on all Spaces in Wallpaper settings. Apple says this uses the same wallpaper on every desktop space and every connected display.",
      },
      {
        question: "Do live wallpapers drain a MacBook's battery?",
        answer:
          "Playing video uses some energy. While it is open, MacWall pauses behind full-screen apps by default, and Pause on battery holds the frame whenever the Mac is unplugged if you turn it on; how much it costs depends on your Mac, the video and your settings.",
      },
      {
        question: "Can I use a GIF as a live wallpaper on Mac?",
        answer: `Not directly. MacWall plays ${macwallImportFormatsLabel} videos, so turn the GIF into an MP4 first with the [GIF to video converter](/tools/gif-to-video-wallpaper).`,
      },
      {
        question: "How do I add widgets to the Mac desktop?",
        answer:
          "Control-click the desktop, choose Edit Widgets, and drag widgets from the gallery onto the desktop. This works on macOS Sonoma and later.",
      },
      {
        question: "How do I hide desktop icons on a Mac?",
        answer:
          "Uncheck the items in Finder > Settings > General, use Stacks, or run defaults write com.apple.finder CreateDesktop false; killall Finder in Terminal.",
      },
      {
        question: "How do I remove a live wallpaper on Mac?",
        answer:
          "With MacWall open, choose Wallpaper > Stop Wallpaper in the menu bar, then pick any wallpaper in System Settings > Wallpaper.",
      },
    ],
  },
  {
    slug: "how-to-use-video-as-wallpaper-mac",
    pathname: "/blog/how-to-use-video-as-wallpaper-mac",
    title: "How to Use a Video as Your Wallpaper on Mac",
    headline: "How to Use a Video as Your Wallpaper on Mac",
    description:
      "Set your own MP4 or MOV as a moving Mac wallpaper, convert a GIF first, and export loops that play smoothly: formats, settings and steps.",
    excerpt:
      "Which video files work, how to turn a GIF into an MP4, export settings for clean loops, and the steps to set your clip in MacWall.",
    category: "guides",
    publishedAt: "2026-07-13",
    updatedAt: "2026-12-26",
    keywords: [
      "video as wallpaper mac",
      "mp4 wallpaper mac",
      "custom video wallpaper macos",
      "import wallpaper macos",
    ],
    sections: [
      {
        type: "p",
        text: `**To use a video as your Mac wallpaper, open MacWall, click Add Wallpaper, choose Private, drop in an ${macwallImportFormatsOrLabel} file, add it to your Library and click Set Wallpaper.** System Settings only takes still images, Dynamic Wallpapers and Apple's aerials, so a clip of your own needs an app. ${macwallTrial.imports}`,
      },
      {
        type: "p",
        text: "Most of the work is in the file, not the app. A short, well-encoded clip that loops cleanly looks better and costs less to play than a long one, and a GIF has to become a video first. This guide covers both, then the steps in MacWall.",
      },
      { type: "h2", text: "Which files work" },
      {
        type: "table",
        columns: ["File", "Plays as a wallpaper?", "What to do"],
        rows: [
          [
            `${macwallImportFormatsLabel} with H.264 or HEVC inside`,
            "Yes",
            "The best choice: both decode on Apple's media hardware",
          ],
          [
            "MP4 or MOV with ProRes, AV1 or VP9 inside",
            "Yes, after a conversion",
            "MacWall converts these when you set them, and the wallpaper can look black until that finishes. Export H.264 or HEVC instead",
          ],
          ["GIF", "No", "Convert it to an MP4 first (below)"],
          ["MKV, AVI, WMV, WebM", "No", "Re-export as MP4 or MOV"],
          [
            "JPG, PNG or HEIC pictures",
            "As a still",
            "MacWall adds them under Private; System Settings > Wallpaper shows them too",
          ],
        ],
        caption:
          "In MacWall, private videos have no resolution or size limit; public catalog submissions need 1920 × 1080 and at most 300 MB.",
      },
      { type: "h2", text: "Turn a GIF into an MP4" },
      {
        type: "p",
        text: "A GIF is a sequence of images with at most 256 colors per frame, so it is large for what it shows and bands on gradients. Converting it to an H.264 MP4 gives a smaller file that plays like any other video. The quickest way is the [GIF to video converter](/tools/gif-to-video-wallpaper): it makes the MP4 in your browser and uploads nothing. To set the quality yourself, use the free command-line tool ffmpeg (install it with Homebrew: `brew install ffmpeg`) and run this in Terminal from the GIF's folder:",
      },
      {
        type: "p",
        text: '`ffmpeg -i loop.gif -c:v libx264 -crf 18 -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" -movflags +faststart loop.mp4`',
      },
      {
        type: "ul",
        items: [
          "`-c:v libx264 -crf 18` encodes H.264 at high quality; raise the number (to 23, say) for a smaller file.",
          "`-pix_fmt yuv420p` uses the color format every Mac player expects.",
          "The `scale` filter rounds the width and height down to even numbers, which H.264 at that color format requires and many GIFs don't have.",
          "`-movflags +faststart` puts the file's index at the start so it opens quickly.",
        ],
      },
      {
        type: "p",
        text: "Most GIFs are small, often under 600 pixels wide, so even converted they look soft on a Retina display. If the GIF came from a video, go back to that video instead.",
      },
      { type: "h2", text: "Export settings for a smooth loop" },
      {
        type: "table",
        columns: ["Setting", "Use", "Why"],
        rows: [
          [
            "Resolution",
            "Your display's native size, or 3840 × 2160 for a 4K panel",
            "Pixels above the panel's resolution are decoded and never seen",
          ],
          [
            "Codec",
            "HEVC for the smallest file; H.264 for the widest compatibility",
            "Both decode in hardware on Apple silicon",
          ],
          [
            "Frame rate",
            "24 to 30 fps",
            "Plenty for ambient motion, and cheaper to play than 60 fps",
          ],
          [
            "Length",
            "5 to 30 seconds that loop cleanly",
            "A short seamless loop beats a long clip with a visible jump",
          ],
          [
            "Audio",
            "Only if you want sound",
            "MacWall plays a wallpaper's sound only when you turn it on, and remembers that for each wallpaper",
          ],
        ],
        caption:
          "From MacWall's import guide. Native resolutions for every Mac are in MacBook wallpaper size.",
      },
      {
        type: "p",
        text: "On a Mac without other tools, QuickTime Player covers the basics. Apple's guide says **Edit > Trim** cuts a clip down with yellow handles, and **File > Export As** saves a QuickTime movie at 4K, 1080p, 720p or 480p; at 4K or 1080p the Format menu offers **Smaller File Size** (HEVC) or **Greater Compatibility** (H.264). That is also the quickest way to turn a ProRes clip into one MacWall plays without converting. Native sizes for every Mac are in [MacBook wallpaper size](/blog/macbook-wallpaper-size).",
      },
      { type: "h3", text: "Make the loop seamless" },
      {
        type: "p",
        text: "A wallpaper repeats hundreds of times an hour at the edge of your vision, so a jump at the loop point is the one thing you will notice. Pick footage whose first and last frames are close: slow pans, drifting clouds, rain, water, particles. If the ends don't match, crossfade the last second into the first in your editor before exporting.",
      },
      { type: "h2", text: "Set your video as the wallpaper in MacWall" },
      {
        type: "ol",
        items: [
          "[Download MacWall](/download), install it and start the trial or activate Pro. See [license and activation](/docs/license-and-activation).",
          "Click **Add Wallpaper** in the toolbar, or press Command-O.",
          "Choose **Private**. Videos added here stay on your Mac and only you see them.",
          "Drop up to 10 videos onto the page, or click **Choose Videos**.",
          "Check the name and category MacWall suggests for each file, then click **Add to Library**.",
          "Open the video in Library and click **Set Wallpaper**.",
        ],
      },
      {
        type: "p",
        text: `It then plays like any catalog wallpaper: on one display or all of them, pausing behind full-screen apps, and on ${macwallLockScreenMacOSVersion} or later on the Lock Screen too. A new wallpaper starts muted; the speaker in the player bar or the menu bar turns its sound on. The task-only version of these steps is in [import your own videos](/docs/import-your-own-videos).`,
      },
      { type: "h2", text: "Where to get clips you can use" },
      {
        type: "p",
        text: "Use clips you filmed, created or have the rights to use, for example royalty-free stock under a license that allows it. Your own footage works well: a timelapse, a slow pan over a landscape, rain on a window. An export from any video editor works as long as the codec inside is H.264 or HEVC. A wallpaper you download from someone else stays under their terms, even on your own desktop.",
      },
      {
        type: "p",
        text: "To submit your own work to the catalog from the app, activate Pro and choose **Public**. The rules and the review process are on [upload a wallpaper](/upload).",
      },
      { type: "h2", text: "If the video doesn't play" },
      {
        type: "ul",
        items: [
          "**Black wallpaper right after setting it**: the clip is probably ProRes, AV1 or VP9 and is still being converted. Wait, or re-export it as H.264 or HEVC.",
          "**\"MacWall can't open this video\"**: the container isn't one macOS reads (MKV, AVI, WMV). Re-export as MP4 or MOV.",
          "**A jump at the loop point**: trim or crossfade the ends; see above.",
          "If the image looks soft, compare the source resolution with the display. Check the [video formats and codecs guide](/blog/video-formats-and-codecs) before exporting again.",
        ],
      },
      ...sourcesBlocks([
        blogSources.appleWallpaperSettings,
        {
          name: "Using HEIF or HEVC media on Apple devices",
          url: "https://support.apple.com/en-us/116944",
          publisher: "Apple Support",
          accessed: "2026-12-15",
        },
        {
          name: "MacWall release notes",
          url: "https://macwall.app/changelog",
          publisher: "MacWall",
          accessed: "2026-12-15",
        },
      ]),
    ],
    faq: [
      {
        question: "Can I set a video as my wallpaper on Mac?",
        answer: `Not with System Settings, which takes still images, Dynamic Wallpapers and Apple's aerials. During the MacWall trial or with Pro you can add ${macwallImportFormatsLabel} videos and set them as live wallpapers.`,
      },
      {
        question: "How do I make a GIF my wallpaper on Mac?",
        answer:
          "Convert it to an H.264 MP4 first with the [GIF to video converter](/tools/gif-to-video-wallpaper), then add the MP4 to MacWall under Add Wallpaper → Private. MacWall doesn't play GIF files directly.",
      },
      {
        question: "What video format is best for a Mac wallpaper?",
        answer:
          "An MP4 or MOV with HEVC or H.264 inside, at your display's resolution and 24 to 30 fps. Both codecs decode in hardware on Apple silicon.",
      },
      {
        question: "Are my imported videos uploaded anywhere?",
        answer:
          "No. Videos added under Private stay on your Mac. Only what you submit under Public is uploaded, for review before it appears in the catalog.",
      },
      {
        question: "Do I need MacWall Pro to use my own video?",
        answer: macwallTrial.imports,
      },
    ],
  },
  {
    slug: "animated-desktop-background-mac-free",
    pathname: "/blog/animated-desktop-background-mac-free",
    title: "Free Live and Animated Wallpaper for Mac: Options",
    headline: "Free Live and Animated Wallpapers for Mac",
    description:
      "Free live wallpaper on a Mac: what macOS includes, which apps are free, and which add a watermark or limits. MacWall is paid after a 24-hour trial.",
    excerpt:
      "Apple's aerials and Dynamic Wallpapers, free live wallpaper apps and their catches, and an honest note on MacWall, which is paid after a trial.",
    category: "guides",
    publishedAt: "2026-07-13",
    updatedAt: "2026-12-26",
    keywords: [
      "free animated wallpaper mac",
      "animated wallpaper mac",
      "free live wallpaper mac",
      "live wallpaper for mac free",
      "animated desktop background mac free",
    ],
    sections: [
      {
        type: "p",
        text: "**Yes, you can get an animated wallpaper on a Mac for free.** macOS includes aerials that animate as you lock or unlock and Dynamic Wallpapers that change with the time of day. For video that keeps playing on the desktop, the free options are apps such as Wallnetic and Wallspace's free plan. Backdrop and iWallpaper are free to try with a watermark, and Plash shows a web page as your wallpaper. MacWall, which publishes this blog, is not free: it has a free 24-hour trial, then Pro is a one-time purchase.",
      },
      {
        type: "p",
        text: "App prices and plans below are as each developer's site or Mac App Store listing showed them on 26 December 2026; they change, so check the source before you install. Apple's options are from Apple's help pages for macOS 26 and 27.",
      },
      { type: "h2", text: "Free options built into macOS" },
      {
        type: "ul",
        items: [
          "**Aerials** (Landscape, Cityscape, Underwater, Earth): on macOS 26 and 27, Apple says they animate as you lock or unlock your Mac, and the aerial you choose is also your screen saver by default. They don't move while you work.",
          "**Dynamic Wallpapers**: one scene that brightens and darkens with the time of day where you are. No motion, but it changes through the day with nothing to install.",
          "**Shuffle Aerials**: still aerial images that change at an interval you set.",
          '**Mac** (macOS 27): Apple describes it as animated gradient pill shapes that spell "Mac", in a color you choose.',
        ],
      },
      {
        type: "p",
        text: "All of them are in System Settings > Wallpaper. The step-by-step guide is [how to change wallpaper on Mac](/blog/how-to-set-live-wallpaper-mac#change-wallpaper), and the difference between dynamic and live wallpapers is explained in [dynamic wallpaper on Mac](/blog/dynamic-wallpaper-vs-live-wallpaper-mac).",
      },
      { type: "h2", text: "Free live wallpaper apps" },
      {
        type: "table",
        columns: ["App", "What's free", "Watermark?", "Needs"],
        rows: [
          [
            "Wallnetic: Live Wallpaper 4K",
            "Free; no in-app purchases listed",
            "Not mentioned",
            "macOS 13+",
          ],
          [
            "Wallspace",
            "The curated library, with no download limit; the Lock Screen and your own videos need Pro, a one-time purchase",
            "Not mentioned",
            "macOS 15+ (Lock Screen needs macOS 26)",
          ],
          [
            "Backdrop (Cindori)",
            "Free to try with a limited number of wallpapers; the rest is a subscription or lifetime purchase",
            "Yes, until you buy",
            "macOS 15+, Apple silicon",
          ],
          [
            "iWallpaper",
            "Free download; one $4.99 in-app purchase",
            "Yes, until you buy",
            "macOS 10.15+",
          ],
          [
            "Plash (Sindre Sorhus)",
            "Free; shows a website, not a video",
            "Not mentioned",
            "macOS 26.4+ (App Store version)",
          ],
          [
            "Dynamic Wallpaper Club",
            "Free website for making and sharing dynamic (time-of-day) wallpapers",
            "Not mentioned",
            "A web browser; macOS plays the result",
          ],
        ],
        caption:
          "From each developer's site or US Mac App Store listing, read 26 December 2026. \"Not mentioned\" means the page doesn't say. Full details and links are on the comparison hub.",
      },
      {
        type: "p",
        text: "Free usually has a catch, and it is worth knowing which one before you set up a desktop around an app: a watermark, a small free set, ads on a website, or a newer macOS than you run. Two things are worth checking in any free app: whether it pauses behind full-screen apps, so a hidden wallpaper isn't decoding video, and what it asks permission for. Setting a wallpaper needs no Screen Recording or Accessibility permission. Every app here, free and paid, is listed with its price and source on the [comparison hub](/compare).",
      },
      { type: "h2", text: "Where MacWall fits" },
      {
        type: "p",
        text: `MacWall is a paid app with a free trial. Every Mac gets one ${macwallTrial.name} of ${macwallTrial.includesLabel}, with no card. After that, Pro is one license, paid once, for ${MACS_PER_KEY} Macs or any number up to ${MACS_PER_KEY + maxExtraSeats(1)}, with no subscription; the current price is on the [pricing page](/pricing). Pro covers the whole app, synced lyrics and Notch Hub included. It gives you a native app with ${macwallCatalog.liveCountLabel} live wallpapers, most in 4K, your own ${macwallImportFormatsLabel} videos, Lock Screen and screen saver video on ${macwallLockScreenMacOSVersion} or later, and pause rules for battery and full-screen apps.`,
      },
      { type: "h2", text: "How to choose" },
      {
        type: "ul",
        items: [
          "**Motion only when you lock or unlock**: Apple's aerials. Free, built in, nothing to install.",
          "**A desktop that changes through the day**: a Dynamic Wallpaper, or make your own with Dynamic Wallpaper Club.",
          "**A web page or dashboard as the wallpaper**: Plash.",
          "**Video on the desktop at no cost**: try a free app and check its limits against the list above.",
          "**A large 4K catalog, your own clips and a moving Lock Screen**: try MacWall free for 24 hours and decide.",
        ],
      },
      { type: "h2", text: "Sources" },
      {
        type: "ul",
        items: [
          "[Customize the wallpaper on your Mac (macOS 27)](https://support.apple.com/guide/mac-help/mchlp3013/mac), Apple Support, accessed 6 November 2026",
          "[Wallpaper settings on Mac (macOS 27)](https://support.apple.com/guide/mac-help/mchlp1103/mac), Apple Support, accessed 6 November 2026",
          "[Wallnetic: Live Wallpaper 4K](https://apps.apple.com/us/app/wallnetic-live-wallpaper-4k/id6760347328?mt=12), Mac App Store, accessed 26 December 2026",
          "[Wallspace pricing](https://wallspace.app/pricing), wallspace.app, accessed 26 December 2026",
          "[Backdrop](https://cindori.com/backdrop), Cindori, accessed 26 December 2026",
          "[Backdrop store](https://cindori.com/store/backdrop), Cindori, accessed 26 December 2026",
          "[iWallpaper](https://apps.apple.com/us/app/iwallpaper-live-wallpaper/id1552826194?mt=12), Mac App Store, accessed 26 December 2026",
          "[Plash](https://apps.apple.com/us/app/plash/id1494023538), Mac App Store, accessed 26 December 2026",
          "[Dynamic Wallpaper Club](https://dynamicwallpaper.club/), dynamicwallpaper.club, accessed 26 December 2026",
        ],
      },
    ],
    faq: [
      {
        question: "Is MacWall free?",
        answer: `Setting live wallpapers is free during the 24-hour trial. Afterward the whole app, synced lyrics and Notch Hub included, requires a one-time Pro purchase. You can browse every wallpaper on this website for free.`,
      },
      {
        question: "Can I get a live wallpaper on Mac for free?",
        answer:
          "Yes. Apple's aerials animate as you lock or unlock, and free apps such as Wallnetic and Wallspace's free plan play video on the desktop. Backdrop and iWallpaper are free to try, with a watermark until you pay.",
      },
      {
        question: "Does macOS have animated wallpapers?",
        answer:
          "Partly. On macOS 26 and 27 the aerial wallpapers animate as you lock or unlock, and Dynamic Wallpapers change their light through the day. A video that plays on the desktop while you work needs an app.",
      },
      {
        question: "Are free live wallpaper apps safe?",
        answer:
          "Install them from the Mac App Store or the developer's own site, and be wary of any wallpaper app that asks for Screen Recording or Accessibility permission, which setting a wallpaper doesn't need.",
      },
    ],
  },
  {
    slug: "macbook-wallpaper-size",
    pathname: "/blog/macbook-wallpaper-size",
    title: "MacBook Wallpaper Size by Model (Air, Pro, Neo)",
    headline: "MacBook Wallpaper Size by Model",
    description:
      "Use 2560 × 1664 pixels for a 13-inch M4 or M5 MacBook Air and 2560 × 1600 for the M1 Air. Find your MacBook Pro or Neo size and see how a 4K image crops.",
    excerpt:
      "Find the pixel dimensions for your Mac and see how much of a 4K photo will fit on screen.",
    category: "guides",
    publishedAt: "2026-09-28",
    updatedAt: "2026-12-26",
    keywords: [
      "macbook wallpaper size",
      "mac wallpaper size",
      "macbook wallpaper dimensions",
      "what size is a macbook wallpaper",
      "macbook pro wallpaper dimensions",
      "macbook air wallpaper size",
      "imac wallpaper size",
      "studio display wallpaper",
      "5k wallpaper",
      "wallpaper resolution mac",
      "retina wallpaper size",
      "ultrawide wallpaper resolution",
    ],
    sections: [
      {
        type: "p",
        text: "**Open the Apple menu → About This Mac** and check the model, chip and year. Three laptops sold as 13-inch Macs take different wallpaper sizes. The M2, M3, M4 and M5 Air use 2560 × 1664, the M1 and M2 MacBook Pro use 2560 × 1600 and the Neo uses 2408 × 1506.",
      },
      {
        type: "p",
        text: "**Already have a picture?** Open the free [wallpaper resizer](/tools/wallpaper-resizer), pick your Mac and download the picture cropped to that exact size. To find out whether a file is sharp enough first, use the [wallpaper checker](/tools/wallpaper-checker). If the [screen resolution checker](/tools/screen-resolution) shows a smaller desktop, macOS may be scaling the interface. Use the panel dimensions below for your image.",
      },
      { type: "h2", text: "Wallpaper size for every Apple silicon Mac screen" },
      {
        type: "table",
        columns: [
          "Model",
          "Screen (diagonal)",
          "Native resolution",
          "Pixel density",
          "Aspect ratio",
        ],
        rows: [
          [
            "MacBook Air 13-inch (M2, M3, M4, M5)",
            "13.6-inch",
            "2560 × 1664",
            "224 ppi",
            "20:13",
          ],
          [
            "MacBook Air 15-inch (M2, M3, M4, M5)",
            "15.3-inch",
            "2880 × 1864",
            "224 ppi",
            "about 1.55:1",
          ],
          [
            "MacBook Air 13-inch (M1, 2020)",
            "13.3-inch",
            "2560 × 1600",
            "227 ppi",
            "16:10",
          ],
          [
            "MacBook Pro 14-inch (2021 and later, M1 Pro to M6)",
            "14.2-inch",
            "3024 × 1964",
            "254 ppi",
            "about 1.54:1",
          ],
          [
            "MacBook Pro 16-inch (2021 and later, M1 Pro to M5 Max)",
            "16.2-inch",
            "3456 × 2234",
            "254 ppi",
            "about 1.55:1",
          ],
          [
            "MacBook Pro 13-inch (M1, 2020 and M2, 2022)",
            "13.3-inch",
            "2560 × 1600",
            "227 ppi",
            "16:10",
          ],
          [
            "MacBook Neo 13-inch (A18 Pro)",
            "13.0-inch",
            "2408 × 1506",
            "219 ppi",
            "about 1.6:1",
          ],
          [
            "iMac 24-inch (M1, M3, M4)",
            "23.5-inch actual",
            "4480 × 2520",
            "218 ppi",
            "16:9",
          ],
          ["Studio Display", "27-inch", "5120 × 2880", "218 ppi", "16:9"],
          ["Studio Display XDR", "27-inch", "5120 × 2880", "218 ppi", "16:9"],
          [
            "Pro Display XDR",
            "32-inch",
            "6016 × 3384",
            "218 ppi",
            "16:9 (stated by Apple)",
          ],
        ],
        caption:
          "Screen dimensions and pixel density come from Apple. Aspect ratios are calculated from native pixel counts unless marked.",
      },
      { type: "h2", text: "MacBook Air wallpaper size" },
      {
        type: "p",
        text: "The 13-inch MacBook Air has had the same 2560 × 1664 display, at 224 pixels per inch, since the M2 model: a wallpaper made for one fits the M2, M3, M4 and M5. The 15-inch Air, also M2 to M5, has 2880 × 1864 at the same density. The MacBook Air (M1, 2020) uses 2560 × 1600 at 227 ppi, a plain 16:10 shape. Apple notes that both of the newer sizes have rounded top corners, so the viewable area is a little smaller than the measured rectangle. Keep faces and text away from the very top of the image, where the corners and the menu bar sit.",
      },
      { type: "h2", text: "MacBook Pro wallpaper size" },
      {
        type: "p",
        text: "Every 14-inch MacBook Pro from 2021 to the M6 has a 3024 × 1964 panel at 254 ppi. Every 16-inch model since 2021 has 3456 × 2234, also at 254 ppi, the largest laptop panel in the table above. The 13-inch MacBook Pro with M1 or M2 has 2560 × 1600, the same as the M1 MacBook Air, and so does the Intel 13-inch Retina model from late 2013.",
      },
      { type: "h2", text: "MacBook Neo wallpaper size" },
      {
        type: "p",
        text: "The MacBook Neo (13-inch, A18 Pro) has a 13.0-inch display at 2408 × 1506 and 219 ppi. Its shape works out to about 1.6:1, a touch wider than the current MacBook Air and MacBook Pro, so an image made for a MacBook Pro will lose a sliver at the top and bottom when it fills the screen. The [MacBook Neo wallpapers](/wallpapers/display/macbook-neo) page lists loops for this screen.",
      },
      { type: "h2", text: "iMac, Studio Display, and Pro Display XDR" },
      {
        type: "ul",
        items: [
          "**iMac 24-inch (M4)**: 4480 × 2520 at 218 ppi. Apple calls it a 24-inch 4.5K Retina display and gives the actual diagonal as 23.5 inches.",
          "**Studio Display and Studio Display XDR**: both 5120 × 2880 at 218 ppi, so a 5K image (5120 × 2880) is the right size. Apple lists an Apple silicon Mac on macOS Tahoe 26.3.1 or later as a requirement for both.",
          "**Pro Display XDR**: 6016 × 3384 at 218 ppi, and the only display in the table where Apple states the 16:9 ratio itself.",
        ],
      },
      { type: "h2", text: "How much of a 4K photo gets cropped on a MacBook?" },
      {
        type: "p",
        text: "Start with a 3840 × 2160 photo. A centered crop that fills a 13-inch Air (M2 or later) keeps about 3323 pixels across the middle. You lose about 258 pixels from each side. A face 200 pixels from the left edge will be cut off, even though the file has more than enough resolution.",
      },
      {
        type: "table",
        columns: [
          "MacBook",
          "Visible width in the original photo",
          "Lost at each edge",
        ],
        rows: [
          ["13-inch Air (M2 to M5)", "3323 px", "258 px"],
          ["M1 Air or 13-inch Pro", "3456 px", "192 px"],
          ["14-inch Pro", "3326 px", "257 px"],
          ["13-inch Neo", "3454 px", "193 px"],
        ],
        caption:
          "For a centered fill, multiply 2160 by the screen width and divide by the screen height. Subtract that result from 3840 and halve the difference for each side. Values are rounded independently.",
      },
      {
        type: "p",
        text: "If the subject falls outside that area, drag the image to reframe it or choose Fit in the resizer to keep the entire photo. For one photo shared between an Air and an external 4K monitor, keep the original for the monitor and export a second crop for the Air.",
      },
      { type: "h2", text: "How to pick the right image size" },
      {
        type: "ul",
        items: [
          "**Match or exceed the native resolution.** An image smaller than the panel gets scaled up and looks soft. A larger one is scaled down and stays sharp.",
          "**One image for several Macs**: a 5120 × 2880 image is at least as wide and as tall as every Mac in the table except Pro Display XDR, so it covers a mixed household or office.",
          "**Mind the shape.** MacBooks sit between about 1.54:1 and 1.6:1, while the iMac and Apple's external displays are 16:9. A 16:9 image on a MacBook screen loses some width at the left and right when it fills the screen, so keep the subject near the center.",
          "**Leave the top edge quiet.** The menu bar sits there, and the MacBook Air has rounded top corners.",
          "**Resize instead of stretching.** The [wallpaper resizer](/tools/wallpaper-resizer) fits an image to a target size, and the [screen resolution checker](/tools/screen-resolution) helps you confirm which screen you are designing for.",
        ],
      },
      {
        type: "h2",
        text: "Resolution, Retina scaling and multiple displays",
        id: "resolution-and-displays",
      },
      {
        type: "p",
        text: 'The resolution choices in Displays settings are scaled sizes that change how large text and windows look. They are not the panel\'s pixel count. A 14-inch MacBook Pro may report a desktop that "looks like 1512 × 982" while the panel has 3024 × 1964 physical pixels: macOS renders at the higher resolution and scales down, which is what makes text crisp. Size the wallpaper for the physical pixels, the figures in the table above, and it stays sharp at any scaling choice.',
      },
      {
        type: "p",
        text: "For screens Apple doesn't make, these targets cover most setups:",
      },
      {
        type: "ul",
        items: [
          "**4K external display**: 3840 × 2160.",
          "**5K display** (Studio Display, or the older 27-inch 5K iMac): 5120 × 2880.",
          "**34-inch ultrawide**: 3440 × 1440.",
          "**A vertical, rotated panel**: swap the axes, for example 2160 × 3840, and give it a portrait image or loop rather than cropping a landscape one.",
          "**Mixed resolutions on one desk**: size for the largest panel and let macOS scale down for the rest. Scaling down looks better than scaling up.",
        ],
      },
      {
        type: "p",
        text: "Aspect ratio matters more than pixel count. A resolution mismatch is only scaling; a shape mismatch means cropping, so a 16:9 image on a 21:9 ultrawide loses its top and bottom, or gets stretched. Prefer images in your display's shape, and keep the subject away from the edges so a crop does no harm. For legibility, keep the right-hand edge, where macOS lines up desktop icons by default, and the area under the translucent menu bar free of bright detail; low-contrast images are the practical choice for a desktop you work in front of all day.",
      },
      { type: "h2", text: "External displays" },
      {
        type: "p",
        text: "For a third-party monitor, use the native resolution from its maker's spec sheet. Apple's specs also say how many external displays each Mac can drive: the MacBook Air with M5 supports two at up to 6K 60Hz or 4K 144Hz, or one at up to 8K 60Hz, 5K 120Hz, or 4K 240Hz, while the MacBook Air (M1, 2020) and the 13-inch MacBook Pro (M2, 2022) support one at up to 6K 60Hz. Setting a different wallpaper on each screen is covered in [multi-monitor wallpaper on Mac](/blog/multi-monitor-wallpaper-mac).",
      },
      { type: "h2", text: "Live wallpaper sizes" },
      {
        type: "p",
        text: `Video wallpapers follow the same rule, but a bigger file is not free: it costs more to decode. MacWall's [import guide](/docs/import-your-own-videos) recommends matching your display, or 3840 × 2160 for a 4K panel, and 24 to 30 fps for ambient motion, because encoding above the panel's resolution adds decode work with no visible gain: an 8K file on a 5K display costs far more to decode and shows no extra detail. On several displays, one loop shown on all of them is the cheapest setup, while a different loop per display is decoded once per unique video, so three different 4K loops need three decoders. The MacWall catalog holds ${macwallCatalog.liveCountLabel} live wallpapers, most in 4K, with filters for ultrawide screens and for what fits your displays. For a laptop, start with [MacBook live wallpapers](/wallpapers/macbook). Browse them all in the [wallpaper gallery](/wallpapers), [download MacWall](/download), or see [set a live wallpaper](/docs/set-a-live-wallpaper).`,
      },
      { type: "h2", text: "Sources" },
      {
        type: "ul",
        items: [
          "[MacBook Air (13-inch and 15-inch, M5) tech specs](https://www.apple.com/macbook-air/specs/), Apple, accessed 27 October 2026",
          "[MacBook Air (13-inch, M4, 2025) tech specs](https://support.apple.com/en-us/122209), Apple Support, accessed 27 October 2026",
          "[MacBook Air (M1, 2020) tech specs](https://support.apple.com/en-us/111883), Apple Support, accessed 27 October 2026",
          "[MacBook Pro (14-inch and 16-inch, M5 family) tech specs](https://www.apple.com/macbook-pro/specs/), Apple, accessed 27 October 2026",
          "[MacBook Pro (14-inch, M4 Pro or M4 Max, 2024) tech specs](https://support.apple.com/en-us/121553), Apple Support, accessed 27 October 2026",
          "[MacBook Pro (13-inch, M2, 2022) tech specs](https://support.apple.com/en-us/111869), Apple Support, accessed 27 October 2026",
          "[MacBook Neo tech specs](https://www.apple.com/macbook-neo/specs/), Apple, accessed 27 October 2026",
          "[iMac tech specs](https://www.apple.com/imac/specs/), Apple, accessed 27 October 2026",
          "[Studio Display tech specs](https://www.apple.com/studio-display/specs/), Apple, accessed 27 October 2026",
          "[Studio Display XDR tech specs](https://www.apple.com/studio-display-xdr/specs/), Apple, accessed 27 October 2026",
          "[MacBook Air (13-inch, M2, 2022) tech specs](https://support.apple.com/en-us/111867), Apple Support, accessed 26 December 2026",
          "[MacBook Air (15-inch, M2, 2023) tech specs](https://support.apple.com/en-us/111346), Apple Support, accessed 26 December 2026",
          "[MacBook Air (13-inch, M3, 2024) tech specs](https://support.apple.com/en-us/118551), Apple Support, accessed 26 December 2026",
          "[MacBook Air (15-inch, M3, 2024) tech specs](https://support.apple.com/en-us/118552), Apple Support, accessed 26 December 2026",
          "[MacBook Air (15-inch, M4, 2025) tech specs](https://support.apple.com/en-us/122210), Apple Support, accessed 26 December 2026",
          "[MacBook Pro (14-inch, 2021) tech specs](https://support.apple.com/en-us/111902), Apple Support, accessed 26 December 2026",
          "[MacBook Pro (16-inch, 2021) tech specs](https://support.apple.com/en-us/111901), Apple Support, accessed 26 December 2026",
          "[MacBook Pro (14-inch, 2023) tech specs](https://support.apple.com/en-us/111340), Apple Support, accessed 26 December 2026",
          "[MacBook Pro (16-inch, 2023) tech specs](https://support.apple.com/en-us/111838), Apple Support, accessed 26 December 2026",
          "[MacBook Pro (14-inch, M3, Nov 2023) tech specs](https://support.apple.com/en-us/117735), Apple Support, accessed 26 December 2026",
          "[MacBook Pro (16-inch, Nov 2023) tech specs](https://support.apple.com/en-us/117737), Apple Support, accessed 26 December 2026",
          "[MacBook Pro (14-inch, M4, 2024) tech specs](https://support.apple.com/en-us/121552), Apple Support, accessed 26 December 2026",
          "[MacBook Pro (16-inch, 2024) tech specs](https://support.apple.com/en-us/121554), Apple Support, accessed 26 December 2026",
          "[MacBook Pro (14-inch, M6) tech specs](https://support.apple.com/en-us/148300), Apple Support, accessed 26 December 2026",
          "[MacBook Pro (13-inch, M1, 2020) tech specs](https://support.apple.com/en-us/111893), Apple Support, accessed 26 December 2026",
          "[MacBook Pro (Retina, 13-inch, Late 2013) tech specs](https://support.apple.com/en-us/111946), Apple Support, accessed 26 December 2026",
          "[iMac (24-inch, M1, 2021) tech specs](https://support.apple.com/en-us/111895), Apple Support, accessed 26 December 2026",
          "[iMac (24-inch, M3, 2023) tech specs](https://support.apple.com/en-us/117733), Apple Support, accessed 26 December 2026",
          "[Pro Display XDR tech specs](https://support.apple.com/en-us/111892), Apple Support, accessed 27 October 2026",
        ],
      },
    ],
    faq: [
      {
        question: "How many pixels is a MacBook Air background?",
        answer:
          "2560 × 1664 pixels for the 13-inch MacBook Air with M2, M3, M4 or M5, 2880 × 1864 for every 15-inch model, and 2560 × 1600 for the MacBook Air (M1, 2020).",
      },
      {
        question: "What size should a MacBook Pro wallpaper be?",
        answer:
          "3024 × 1964 pixels for any 14-inch MacBook Pro and 3456 × 2234 for any 16-inch model from 2021 on. The 13-inch MacBook Pro with M1 or M2 uses 2560 × 1600.",
      },
      {
        question: "What size wallpaper fits a 13-inch Retina MacBook Pro?",
        answer:
          "Use 2560 × 1600 pixels. Apple lists that size for the late 2013 Intel model and for the M1 (2020) and M2 (2022) models. A 16:10 photo fits edge to edge.",
      },
      {
        question: "What wallpaper size fits the Studio Display?",
        answer:
          "5120 × 2880 pixels. Apple lists that resolution at 218 ppi for both the Studio Display and the Studio Display XDR, a 16:9 shape.",
      },
      {
        question: "Is a 5K wallpaper good for a MacBook?",
        answer:
          "Yes. A 5120 × 2880 image is larger than every MacBook panel in Apple's specs, so macOS scales it down cleanly. It is 16:9, so a little of the left and right edges is cropped on a MacBook screen.",
      },
      {
        question: "What aspect ratio are Mac wallpapers?",
        answer:
          "Working from Apple's pixel counts, current MacBooks are about 1.54:1 to 1.6:1, the M1 MacBook Air and M2 13-inch MacBook Pro are 16:10, and the iMac and Apple's external displays are 16:9.",
      },
      {
        question: "What size should a live wallpaper be on a Mac?",
        answer:
          "The same as a still: match the display. MacWall's import guide suggests 3840 × 2160 for a 4K panel and 24 to 30 fps, since going above the panel's resolution only adds decode work.",
      },
      {
        question: "Should I match the scaled resolution in System Settings?",
        answer:
          "No. The Displays choices are scaled sizes. Match the panel's physical pixels from Apple's tech specs, for example 3024 × 1964 on a 14-inch MacBook Pro rather than the 1512 × 982 it may look like.",
      },
      {
        question: "Can different displays show different live wallpapers?",
        answer:
          "Yes, in MacWall each display holds its own wallpaper. Every unique loop is decoded separately, so one loop on all displays costs the least.",
      },
    ],
  },
  {
    slug: "how-to-change-lock-screen-on-mac",
    pathname: "/blog/how-to-change-lock-screen-on-mac",
    title: "Change Your Mac Lock Screen and Screen Saver",
    headline: "How to Change the Lock Screen and Screen Saver on a Mac",
    description:
      "Change your Mac Lock Screen wallpaper, clock, login photo and message. Set a screen saver or play a video when you lock your Mac on macOS 26 or later.",
    excerpt:
      "The Lock Screen picture, clock, login picture and message, the screen saver and its timer, from Apple's help pages, plus a moving Lock Screen and how it works.",
    category: "guides",
    publishedAt: "2026-11-06",
    updatedAt: "2026-12-26",
    keywords: [
      "how to change lock screen on mac",
      "how to change lock screen wallpaper on mac",
      "mac lock screen wallpaper",
      "change login screen mac",
      "mac lock screen message",
      "mac lock screen clock",
      "live lock screen mac",
      "how to change screensaver on mac",
      "how to change screen saver mac",
      "mac screensaver",
      "aerial screensaver mac",
      "how to turn off screensaver mac",
      "macos tahoe lock screen video",
      "mac lock screen black after unlock",
    ],
    sections: [
      {
        type: "p",
        text: "**To change the Lock Screen wallpaper on a Mac, change your wallpaper in System Settings > Wallpaper: Apple's settings use one picture for the desktop and the Lock Screen. For a [different picture on each](#different-lock-screen-wallpaper), use an app such as MacWall on macOS 26 or later and choose Lock Screen Only.** The clock is under Clock Appearance in the same pane, and the screen saver is under Wallpaper > Screen Saver on macOS 26 and 27. Your login picture is in Users & Groups, and the message, password and login window options are in System Settings > Lock Screen.",
      },
      {
        type: "p",
        text: `The steps below follow Apple's help pages for macOS 27 Golden Gate and macOS Tahoe 26, read on 6 November 2026, with notes where macOS Sequoia 15 differs. To see which version you have, choose Apple menu > About This Mac. A Lock Screen or screen saver that plays your own video is not something System Settings offers; the last part of this guide covers it with [MacWall](/download), which needs ${macwallLockScreenMacOSVersion} or later for that.`,
      },
      { type: "h2", text: "What you can change on the Mac Lock Screen" },
      {
        type: "table",
        columns: ["What you see", "Where to change it", "Notes"],
        rows: [
          [
            "Background picture",
            "System Settings > Wallpaper",
            "The same picture as your desktop",
          ],
          [
            "Large clock",
            "System Settings > Wallpaper > Clock Appearance",
            "macOS 26 and 27: whether it shows, where, font and weight",
          ],
          [
            "Login picture",
            "System Settings > Users & Groups",
            "Also your Apple Account picture and your My Card in Contacts",
          ],
          [
            "Message",
            "System Settings > Lock Screen > Show message when locked",
            "Shown in the login window, for example contact details for a lost Mac",
          ],
          [
            "When a password is needed",
            "System Settings > Lock Screen",
            "Require password after screen saver begins or display is turned off",
          ],
          [
            "Screen saver",
            "System Settings > Wallpaper > Screen Saver",
            "Starts after the idle time you choose",
          ],
          [
            "Login window layout",
            "System Settings > Lock Screen > Login window shows",
            "A list of users, or name and password fields",
          ],
          [
            "A moving video",
            "Not in System Settings",
            `MacWall Pro on ${macwallLockScreenMacOSVersion} or later`,
          ],
        ],
        caption:
          "From Apple Support's Mac User Guide for macOS 27 and macOS Tahoe 26, read 6 November 2026. The last row is MacWall.",
      },
      { type: "h2", text: "Change the Lock Screen wallpaper" },
      {
        type: "ol",
        items: [
          "Choose Apple menu > **System Settings**, then click **Wallpaper** in the sidebar. Apple notes you may need to scroll down to see it.",
          "Pick a wallpaper from one of Apple's categories: Dynamic Wallpapers, the Landscape, Cityscape, Underwater and Earth aerials, Shuffle Aerials, Pictures or Colors. macOS 27 also has a Mac category.",
          "For your own picture, scroll to **Your Photos**, click **Add Photo**, then choose **Choose from Photos**, **Choose File** or **Choose Folder**.",
          "Lock your Mac to check it: press **Control-Command-Q**, or choose Apple menu > **Lock Screen**.",
        ],
      },
      {
        type: "p",
        text: "Apple describes the aerials as images that animate as you lock or unlock your Mac, and by default the aerial you choose is also your screen saver. That is the closest System Settings comes to a moving Lock Screen. Every other way to set a wallpaper, from Photos, Finder or Safari, changes the Lock Screen too, because it is the same picture; [how to change wallpaper on Mac](/blog/how-to-set-live-wallpaper-mac#change-wallpaper) covers all of them.",
      },
      {
        type: "h2",
        text: "Use a different Lock Screen and desktop wallpaper",
        id: "different-lock-screen-wallpaper",
      },
      {
        type: "p",
        text: "Apple’s Wallpaper settings use one picture for both. MacWall can set a separate one on macOS 26 or later, with Pro or the 24-hour trial. Set your desktop first. Open a second wallpaper, click the arrow beside **Set Wallpaper** and choose **Lock Screen Only**. This works in both playback modes on Apple silicon; an Intel Mac needs System Wallpaper. With System Wallpaper, skipping the first step can put the same clip on both screens.",
      },
      { type: "h2", text: "Change the clock on the Lock Screen" },
      {
        type: "p",
        text: "On macOS 26 and 27, Wallpaper settings has a **Clock Appearance** section. Apple says it lets you choose whether the large clock appears and where it appears: on the Lock Screen only, or on both the screen saver and the Lock Screen. You can also choose the clock's font and its weight, meaning how light or heavy the numbers look. A thin clock suits a busy picture; a heavy one stays readable over a bright one.",
      },
      { type: "h2", text: "Change your login picture" },
      {
        type: "ol",
        items: [
          "Choose Apple menu > **System Settings**, then click **Users & Groups** in the sidebar.",
          "Click the picture next to your login name.",
          "Choose a source: **Memoji**, **Emoji**, **Monogram** (a background color and your initials), **Camera**, **Photos** or **Suggestions**. You can also drag an image from the Finder onto the current picture.",
          "Drag the picture inside the circle to position it, use the slider to zoom, then click **Save**.",
        ],
      },
      {
        type: "p",
        text: "Apple notes that the login picture is also your Apple Account picture and your My Card in Contacts, and that you can't change the picture of another user who is logged in at the time.",
      },
      { type: "h2", text: "Show a message on the Lock Screen" },
      {
        type: "p",
        text: "In System Settings > **Lock Screen**, turn on **Show message when locked** and enter a short message. Apple says it appears in the login window to anyone who tries to log in while your Mac is locked, and suggests using it for contact details in case the Mac is lost. Keep it to a line, such as an email address, rather than anything private.",
      },
      { type: "h2", text: "Change the screen saver", id: "screen-saver" },
      {
        type: "p",
        text: "The screen saver plays before the Lock Screen when you step away, so it is part of the same look. On macOS 26 and 27:",
      },
      {
        type: "ol",
        items: [
          "Choose Apple menu > **System Settings**, then click **Wallpaper** in the sidebar. You may need to scroll down.",
          "Click **Screen Saver**.",
          "Under **Use Screen Saver**, choose **Custom**.",
          "Choose a screen saver from one of the categories below, then click **Options** at the top of the window to set color, speed and more, where the screen saver has them.",
          "Move the pointer over the thumbnail at the top and click **Preview** to see it full screen. Move the pointer to stop.",
        ],
      },
      {
        type: "table",
        columns: ["Category", "What it is", "macOS 26", "macOS 27"],
        rows: [
          ["macOS", "Slow-motion images", "Yes", "Yes"],
          [
            "Landscape, Cityscape, Underwater, Earth",
            "Slow-motion aerials; some download the first time you pick them",
            "Yes",
            "Yes",
          ],
          [
            "Mac",
            'Gradient pill shapes that spell "Mac" in shifting colors',
            "No",
            "Yes",
          ],
          [
            "Shuffle Aerials",
            "Rotates through several aerials at an interval you set",
            "Yes",
            "Yes",
          ],
          [
            "Other",
            "Your photos and screen savers such as Message and Word of the Day; Random shuffles them",
            "Yes",
            "Yes",
          ],
        ],
        caption:
          "Screen saver categories from Apple Support, read 6 November 2026.",
      },
      {
        type: "p",
        text: "On macOS 26 and 27 the wallpaper and the screen saver are linked: Apple says the aerial you choose as your wallpaper is also used as your screen saver by default. Choose a different screen saver here to break that link.",
      },
      { type: "h3", text: "The best built-in screen savers" },
      {
        type: "ul",
        items: [
          "**Apple's aerials**: Landscape, Cityscape, Underwater and Earth, in slow motion. The best built-in choice on a large display; pick one and it downloads the first time.",
          "**Shuffle Aerials**: the same footage, changing at an interval you choose from the pop-up menu next to Shuffle.",
          '**Mac** (macOS 27): colored pill shapes spelling "Mac". Quiet, and it suits a desk Mac.',
          "**Photos**: your own albums; the Options let you pick a style.",
          "**Message** and **Word of the Day**: minimal, readable, and useful on a shared Mac.",
          "**Your own video**: not possible in System Settings; MacWall does it, as described below.",
        ],
      },
      {
        type: "h2",
        text: "Set when your Mac locks, starts the screen saver and asks for a password",
      },
      {
        type: "p",
        text: "Three settings decide how quickly the screen saver and the Lock Screen appear. Two of them are in System Settings > Lock Screen, and the screen saver's own timer is in Wallpaper settings:",
      },
      {
        type: "ul",
        items: [
          "**Start Screen Saver** (Wallpaper > Screen Saver): how long the Mac can be inactive before the screen saver starts. To turn the screen saver off, set it to **Never**.",
          "**Turn display off on battery when inactive** and **Turn display off on power adapter when inactive**: how long the Mac can sit idle before the display turns off, set separately for battery and power. Apple notes the screen saver doesn't start if the display is already off, so set these longer than the screen saver timer.",
          "**Require password after screen saver begins or display is turned off**: how long after the screen saver starts, or the Mac sleeps, before your password is needed.",
        ],
      },
      {
        type: "p",
        text: "To lock right away, press Control-Command-Q or choose Apple menu > Lock Screen, which Apple says also starts the screen saver. To start the screen saver by moving the pointer into a corner, go to System Settings > Desktop & Dock, click **Hot Corners** and pick Start Screen Saver for a corner. Pressing a key, moving the mouse or touching the trackpad stops the screen saver.",
      },
      { type: "h2", text: "Change the login window" },
      {
        type: "ul",
        items: [
          "**Login window shows**: **List of users** lets people pick their name; **Name and password** makes them type both, which reveals less about who uses the Mac.",
          "**Show the Sleep, Restart, and Shut Down buttons**: shows or hides those buttons in the login window.",
          "**Show password hints**: Apple says the hint appears if someone clicks the question mark in the password field or enters a wrong password three times in a row.",
          "**Accessibility Options**: settings that make it easier to log in to your Mac.",
        ],
      },
      {
        type: "h2",
        text: "Put a video on the Lock Screen and screen saver with MacWall",
        id: "live-lock-screen",
      },
      {
        type: "p",
        text: `Apple's aerials move only as you lock or unlock, and System Settings only offers Apple's own footage as a moving screen saver. To have your own ${macwallImportFormatsLabel} video, or one of MacWall's ${macwallCatalog.liveCountLabel} catalog loops, play on the Lock Screen and as the screen saver, you need [MacWall](/download) on ${macwallLockScreenMacOSVersion} or later, macOS 27 included, with Pro or the ${macwallTrial.name}. On macOS 15 MacWall plays the desktop only, and the Lock Screen shows a still from your wallpaper. How it works depends on the playback mode in **${macwallPlaybackModes.settingsPath}**:`,
      },
      {
        type: "ul",
        items: [
          `**${macwallPlaybackModes.systemWallpaper.setting}** is the default for new installations on macOS 26 and later. In **Settings → Lock Screen → Wallpaper moves**, select **Everywhere** to animate both screens, **Only when locked** for a still desktop or **Desktop only** for a still Lock Screen.`,
          `**${macwallPlaybackModes.app.setting}**: in Settings → Lock Screen, turn on **Show on Lock Screen and screen saver**. Then the menu next to **Set Wallpaper** picks Desktop & Lock Screen, Desktop Only or Lock Screen Only.`,
        ],
      },
      {
        type: "p",
        text: "Lock with Control-Command-Q to see it. If you later choose another screen saver in System Settings, macOS shows that one instead. Slow, dark loops make the best screen savers: try [moon](/wallpapers/collections/moon), [rain](/wallpapers/collections/rain) or [galaxy](/wallpapers/collections/galaxy). Setup details are in [live Lock Screen and Screen Saver](/docs/live-lock-screen-and-screen-saver) and [live video screen savers for Mac](/screen-saver-mac), and what changed in macOS 27, including fixes for a video that stopped after an update, is in [MacWall on macOS 27](/blog/macos-27-lock-screen-live-wallpaper).",
      },
      {
        type: "h2",
        text: "How Lock Screen video works on macOS 26 and later",
        id: "how-lock-screen-video-works",
      },
      {
        type: "p",
        text: "macOS handles the Lock Screen background. It shows the wallpaper chosen in System Settings > Wallpaper, and macOS plays it rather than the app that installed it. (MacWall's [song and lyrics on the Lock Screen](/blog/mac-lock-screen-music-player) are separate from the wallpaper.) That is why a desktop video on its own never reaches the Lock Screen: a window behind your icons works while you are signed in, but the video has to be handed to the system. An app does that in one of two ways:",
      },
      {
        type: "ol",
        items: [
          `**A wallpaper extension.** macOS loads the app's extension and gives it the desktop, Lock Screen and screen saver to draw on. By default they share one video, which can keep playing after you quit the app. The Lock Screen can also use a separate clip. This is MacWall's **${macwallPlaybackModes.systemWallpaper.setting}** mode.`,
          `**A custom aerial.** The app converts the video into the format Apple's aerials use, 10-bit HEVC with no audio, and adds it to the system's list of aerials, so Apple's own player shows it on the Lock Screen and as the screen saver. The app can still play something else on the desktop in its own window. This is MacWall's **${macwallPlaybackModes.app.setting}** mode, so its Lock Screen is silent.`,
        ],
      },
      {
        type: "p",
        text: `Either way, the Lock Screen video keeps playing after you quit MacWall, because macOS plays it. With ${macwallPlaybackModes.systemWallpaper.setting} the desktop keeps moving too; with ${macwallPlaybackModes.app.setting} the desktop holds a still until MacWall opens again. Putting a video on the desktop or Lock Screen needs no ${neverAskedPermissions} permission. Apple's compatibility list for macOS Tahoe 26 still includes some Intel Macs; macOS 27 needs Apple silicon. On an Intel Mac, Lock Screen video needs ${macwallPlaybackModes.systemWallpaper.setting} playback.`,
      },
      {
        type: "p",
        text: `With ${macwallPlaybackModes.app.setting}, the first time takes a moment: converting a 4K video takes several seconds, and the wallpaper's page shows "Preparing the Lock Screen…" with a percentage. Setting the same wallpaper again uses the saved conversion.`,
      },
      {
        type: "h3",
        text: "Why the Lock Screen can go black after you unlock",
      },
      {
        type: "p",
        text: "Apple's aerial player speeds the video up and slows it down as your Mac locks and unlocks. To do that it reads each frame's HEVC temporal level, a label Apple's Core Media framework attaches to say where a frame sits in the video's hierarchy of frame dependencies. A movie whose frames lack those labels plays on the first lock, fails at unlock, and the next lock is black.",
      },
      {
        type: "p",
        text: `In MacWall's testing, the encoder labelled every frame only when its base layer frame rate was exactly half the video's frame rate. Rounding that value, 12 instead of 11.988 for a 23.976 fps clip, left every frame unlabelled. Current MacWall builds encode at a standard constant frame rate with the base layer at exactly half, check the converted movie, convert again at 30 fps if the labels are missing, report an error rather than install a movie that would go black, and re-check the installed Lock Screen video at launch. With ${macwallPlaybackModes.systemWallpaper.setting} playback there is no aerial conversion at all.`,
      },
      { type: "h2", text: "On macOS Sequoia 15" },
      {
        type: "p",
        text: "Sequoia arranges a few of these settings differently. Screen Saver is its own item in the System Settings sidebar, and its aerials and macOS images have a **Show as wallpaper** switch that uses a still version as the desktop picture; **Show on all Spaces** uses the same screen saver on every Space and display. The clock and the screen saver timer are in System Settings > Lock Screen rather than Wallpaper: **Start Screen Saver when inactive** (set it to Never to turn the screen saver off), **Show large clock** (with the screen saver and the Lock Screen, just the Lock Screen, or neither), **Show 24-hour time** and **Show user name and photo**. Screen Saver settings shows a **Lock Screen Settings** button when the display is set to sleep before the screen saver starts. The message, password and login window options are the same as above.",
      },
      {
        type: "h2",
        text: "If the Lock Screen or screen saver doesn't change",
      },
      {
        type: "ul",
        items: [
          "**Still the old picture**: set the wallpaper again in System Settings > Wallpaper, then lock with Control-Command-Q.",
          "**A different screen saver than you expect**: on macOS 26 and 27, the aerial you pick as wallpaper is also the screen saver by default; choosing another one under Screen Saver replaces it, including one MacWall set.",
          "**The screen saver never starts**: check Start Screen Saver isn't set to Never, and that the display isn't set to turn off sooner in Lock Screen settings. Apps that play video or keep the display awake, such as a call, also hold it off while they run.",
          "**An aerial shows black**: aerials marked for download need a network connection the first time; pick it again once you're online.",
          "**The screen goes dark too soon**: lengthen the two Turn display off settings in System Settings > Lock Screen. With MacWall, you can also turn on **With the wallpaper** under **Keep the screen on** in its Settings → Lock Screen, which uses more battery.",
          `**A still frame where you expected motion**: with ${macwallPlaybackModes.systemWallpaper.setting}, choosing **Desktop only** under **Wallpaper moves**, or **${macwallBatteryPolicy.pauseOnBattery.label}** while the Mac is unplugged, holds the frame on the Lock Screen too.`,
        ],
      },
      {
        type: "p",
        text: "**A MacWall video is black or frozen on the Lock Screen**: work down this list.",
      },
      {
        type: "ol",
        items: [
          "**Update MacWall** in Settings → Help & About → Check Now, then open it once. It re-checks the Lock Screen video and converts it again if an earlier build made it.",
          "**Set the wallpaper again.**",
          "**Quit other live wallpaper apps.** Two apps that each keep their own video on the Lock Screen compete for the same system wallpaper choice.",
          "**Check System Settings > Wallpaper > Screen Saver.** If you picked another screen saver after setting a video, macOS shows that one.",
          `**Choose ${macwallPlaybackModes.systemWallpaper.setting} in ${macwallPlaybackModes.settingsPath}**, which skips the aerial conversion entirely.`,
          "**Log out and back in**, then lock your Mac with Control-Command-Q.",
        ],
      },
      {
        type: "p",
        text: "Desktop problems are covered in [troubleshooting](/docs/troubleshooting), and the layers underneath in [how macOS wallpapers work](/blog/how-macos-wallpapers-work).",
      },
      ...sourcesBlocks([
        blogSources.appleLockScreenSettings,
        blogSources.appleLockScreenSettings26,
        blogSources.appleLockScreenSettings15,
        blogSources.appleCustomizeWallpaper,
        blogSources.appleWallpaperSettings,
        blogSources.appleWallpaperSettings26,
        blogSources.appleWallpaperSettings15,
        blogSources.appleLoginPicture,
        blogSources.appleUseScreenSaver,
        blogSources.appleScreenSaverSettings,
        blogSources.appleScreenSaverSettings15,
        blogSources.appleMacOSVersions,
        lockScreenVideoSources.tahoeCompatibility,
        blogSources.appleMacOS27Compatibility,
        lockScreenVideoSources.hevcTemporalLevel,
        lockScreenVideoSources.baseLayerFrameRate,
      ]),
    ],
    faq: [
      {
        question: "How do I change my Lock Screen wallpaper on a Mac?",
        answer:
          "Change your desktop wallpaper in System Settings > Wallpaper. Apple's settings use the same picture for the Lock Screen, so there is no separate one to set there.",
      },
      {
        question:
          "Can I have a different Lock Screen and desktop wallpaper on a Mac?",
        answer:
          "Not with Apple's settings, but MacWall can do it on macOS 26 or later, in either playback mode on Apple silicon and with System Wallpaper on Intel. Set the desktop wallpaper first. Open a second wallpaper and choose Lock Screen Only from the menu beside Set Wallpaper.",
      },
      {
        question: "How do I change the clock on the Mac Lock Screen?",
        answer:
          "On macOS 26 and 27, open System Settings > Wallpaper and use Clock Appearance to choose whether the large clock shows, where it shows, and its font and weight.",
      },
      {
        question: "How do I put a message on my Mac's Lock Screen?",
        answer:
          "In System Settings > Lock Screen, turn on Show message when locked and type the message. Apple suggests contact details in case the Mac is lost.",
      },
      {
        question: "How do I change my login picture on a Mac?",
        answer:
          "Open System Settings > Users & Groups, click the picture next to your login name, choose a Memoji, emoji, monogram, camera shot or photo, then click Save.",
      },
      {
        question: "Where is the screen saver setting on a Mac?",
        answer:
          "On macOS 26 and 27, in System Settings > Wallpaper > Screen Saver. On macOS Sequoia 15, Screen Saver is its own item in the System Settings sidebar.",
      },
      {
        question: "How do I turn off the screen saver on a Mac?",
        answer:
          "On macOS 26 and 27, set Start Screen Saver to Never in System Settings > Wallpaper > Screen Saver. On Sequoia, set Start Screen Saver when inactive to Never in Lock Screen settings.",
      },
      {
        question: "How do I start the screen saver right away?",
        answer:
          "Choose Apple menu > Lock Screen, or set up a hot corner in System Settings > Desktop & Dock > Hot Corners and move the pointer into it.",
      },
      {
        question: "What are the best screen savers on a Mac?",
        answer:
          "Apple's slow-motion aerials (Landscape, Cityscape, Underwater, Earth) and Shuffle Aerials are the best built in; Message and Word of the Day are the quietest. For your own footage you need an app such as MacWall.",
      },
      {
        question: "Can a Mac Lock Screen or screen saver play a video?",
        answer: `Apple's aerials animate as you lock or unlock. For your own video or a looping wallpaper on the Lock Screen and as the screen saver, use MacWall Pro (or its free 24-hour trial) on ${macwallLockScreenMacOSVersion} or later. On macOS 15 Sequoia, MacWall's Lock Screen shows a still from your wallpaper while the desktop keeps playing.`,
      },
      {
        question:
          "Why does my Mac's Lock Screen video go black after I unlock?",
        answer:
          "Usually because the video was converted without an HEVC temporal level on every frame. Apple's aerial player needs those levels to slow the video down and speed it up at lock and unlock, so the first lock plays and the next one is black. Updating the app and setting the wallpaper again rebuilds the video.",
      },
      {
        question: "Does the Lock Screen video play sound?",
        answer: `Only with MacWall's ${macwallPlaybackModes.systemWallpaper.setting} playback, when the wallpaper's sound is on and MacWall is open. A custom aerial has no audio track, so with ${macwallPlaybackModes.app.setting} the Lock Screen is silent.`,
      },
    ],
  },
]
