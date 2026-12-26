import { blogSources } from "@/lib/blog/sources"
import {
  appleSources,
  sourcesBlocks,
  type PageSource,
} from "@/lib/content/sources"
import type { BlogArticleInput } from "@/lib/content/types"
import {
  macwallBatteryPolicy,
  macwallImportFormatsLabel,
  macwallLockScreenMacOSVersion,
  macwallMinimumMacOSVersion,
  macwallTrial,
} from "@/lib/macwall-site"

const updatedAt = "2026-12-15"
const reread = "2026-12-26"
const releaseNotes: PageSource = {
  name: "MacWall changelog and release notes",
  url: "https://macwall.app/changelog",
  publisher: "MacWall",
  accessed: updatedAt,
}
const hevc: PageSource = {
  name: "Using HEIF or HEVC media on Apple devices",
  url: "https://support.apple.com/en-us/116944",
  publisher: "Apple Support",
  accessed: updatedAt,
}
const inspector: PageSource = {
  name: "View information about a media file in QuickTime Player on Mac",
  url: "https://support.apple.com/en-ie/guide/quicktime-player/qtp65619118c/mac",
  publisher: "Apple Support",
  accessed: updatedAt,
}

/** Former /learn pages. Existing redirects point to these three slugs. */
export const explainerArticles: BlogArticleInput[] = [
  {
    slug: "how-macos-wallpapers-work",
    pathname: "/blog/how-macos-wallpapers-work",
    title: "How macOS Wallpapers Work",
    headline: "How macOS Wallpapers Work Across Displays and Spaces",
    description:
      "See how macOS handles pictures, dynamic wallpapers and video across displays and Spaces, and why a moving Lock Screen can leave the desktop still.",
    keywords: [
      "how macos wallpaper works",
      "macos wallpaper layer",
      "macos desktop picture",
      "mac wallpaper across Spaces",
    ],
    category: "macos",
    excerpt:
      "Find out what changes when you switch Spaces, connect a monitor, lock your Mac or quit a live wallpaper app.",
    publishedAt: "2026-08-02",
    updatedAt: "2026-12-26",
    sections: [
      {
        type: "p",
        text: "**Your Mac draws the wallpaper behind your desktop icons and windows.** What looks like the same background can behave differently as you work, lock the Mac or wake the display. A photo stays still, a dynamic picture can change with the hour and a video needs a player to keep supplying frames. Apple's own wallpaper files are in **/System/Library/Desktop Pictures**.",
      },
      {
        type: "h2",
        text: "Where are Mac wallpapers stored?",
        id: "where-wallpapers-are-stored",
      },
      {
        type: "p",
        text: "In the Finder, choose **Go → Go to Folder**, type `/System/Library/Desktop Pictures` and press Return. We opened this folder on a 14-inch MacBook Pro with macOS 27.3 on 26 December 2026. Other versions of macOS may hold different files.",
      },
      {
        type: "table",
        columns: ["What is in the folder", "How many", "What it is"],
        rows: [
          [
            "Files ending in .heic",
            "13",
            "Real pictures: Sonoma, Radial Sky Blue, and the Mac and iMac color sets",
          ],
          [
            "Files ending in .madesktop",
            "63",
            "Pointers of about 500 bytes to a wallpaper that macOS downloads. They hold no picture",
          ],
          ["Solid Colors", "1 folder", "The plain color backgrounds"],
        ],
      },
      {
        type: "ul",
        items: [
          "**Aerials** aren't in that folder. On the same Mac, the list of them was in `~/Library/Application Support/com.apple.wallpaper/aerials`. Its videos folder was empty, so we can't say where a downloaded aerial ends up.",
          "**Your own photo** stays where you saved it. If you can't find the original, look in the Photos app or in the folder you chose under Your Photos.",
          "**MacWall's videos** are listed with their sizes in MacWall → Settings → Storage & Reset → **Downloads**. See [how much space wallpapers use](/blog/mac-wallpaper-storage-space).",
        ],
      },
      {
        type: "p",
        text: "The wallpapers that come with each version are listed in [macOS wallpapers](/blog/macos-wallpapers).",
      },
      {
        type: "h2",
        text: "Which wallpaper settings moved after macOS 15?",
        id: "settings-that-moved",
      },
      {
        type: "p",
        text: "Several settings moved into Wallpaper in macOS 26, and macOS 27 keeps them there. Every path starts in System Settings.",
      },
      {
        type: "table",
        columns: ["Setting", "macOS 15", "macOS 26 and 27"],
        rows: [
          [
            "Choose a screen saver",
            "Screen Saver in the sidebar",
            "Wallpaper → Screen Saver",
          ],
          [
            "When the screen saver starts",
            "Lock Screen → Start Screen Saver when inactive",
            "Wallpaper → Screen Saver",
          ],
          [
            "Large clock",
            "Lock Screen → Show large clock",
            "Wallpaper → Clock Appearance",
          ],
          [
            "Clock font and weight",
            "Not listed",
            "Wallpaper → Clock Appearance",
          ],
          [
            "Add your own picture",
            "Wallpaper → Add Photo, or Add Folder or Album",
            "Wallpaper → Your Photos → Add Photo",
          ],
          [
            "When the display turns off",
            "Lock Screen",
            "Lock Screen (not moved)",
          ],
        ],
        caption:
          "From Apple's Wallpaper, Screen Saver and Lock Screen settings pages for each version, read 26 December 2026.",
      },
      {
        type: "h2",
        text: "Why does my wallpaper stop moving after I sign in?",
      },
      {
        type: "p",
        text: "Watch the same part of the picture as the desktop appears. If a moving landscape slows to a stop, you may be seeing the transition from an Apple aerial screen saver to its desktop picture. A still desktop at the end of that transition is expected.",
      },
      {
        type: "table",
        columns: ["Background", "What changes it"],
        rows: [
          ["Desktop photo", "You choose a new image or set up rotation."],
          [
            "Dynamic wallpaper",
            "Time of day or appearance settings can change the picture.",
          ],
          [
            "Aerial screen saver",
            "The scene moves while the screen saver runs.",
          ],
          [
            "Live desktop video",
            "A player decodes successive frames while playback is active.",
          ],
        ],
      },
      {
        type: "p",
        text: "For a background that changes at breakfast and again after work, [schedule wallpaper changes](/blog/schedule-wallpaper-mac). For waves that keep rolling as you type, [set a live wallpaper](/blog/how-to-set-live-wallpaper-mac).",
      },
      { type: "h2", text: "How displays and Spaces affect the picture" },
      {
        type: "p",
        text: "A display is a physical screen. A Space is a virtual desktop you can switch to on that screen. If the background changes when you swipe between desktops on one MacBook, each Space has its own picture. To use one picture everywhere, turn on **Show on all Spaces** in System Settings → Wallpaper. To keep them different on purpose, follow [different wallpapers for desktop Spaces](/blog/wallpaper-spaces-mac).",
      },
      {
        type: "p",
        text: "For two different video loops, pick the display from the menu beside Set Wallpaper in MacWall. The [dual monitor wallpaper guide](/blog/multi-monitor-wallpaper-mac) also covers how to split a single wide photo across a pair of screens.",
      },
      { type: "h2", text: "What happens when you quit MacWall?" },
      {
        type: "ul",
        items: [
          `**MacWall App** plays desktop video while the app is open on ${macwallMinimumMacOSVersion} or later. Quitting leaves the desktop on a still frame.`,
          `**System Wallpaper** lets macOS keep playing the video after MacWall quits. This mode requires ${macwallLockScreenMacOSVersion} or later. The Mac still does the work of [decoding the video](/blog/hardware-video-decode).`,
        ],
      },
      {
        type: "p",
        text: "With System Wallpaper, open **MacWall → Settings → Lock Screen → Wallpaper moves**. Choose **Only when locked** for a still desktop, **Desktop only** for a still Lock Screen or **Everywhere** for motion in both places. Your [battery settings](/docs/performance-and-battery) can also pause playback.",
      },
      ...sourcesBlocks([
        { ...blogSources.appleWallpaperSettings, accessed: reread },
        { ...blogSources.appleWallpaperSettings26, accessed: reread },
        { ...blogSources.appleWallpaperSettings15, accessed: reread },
        { ...blogSources.appleCustomizeWallpaper26, accessed: reread },
        { ...blogSources.appleScreenSaverSettings, accessed: reread },
        { ...blogSources.appleScreenSaverSettings15, accessed: reread },
        { ...blogSources.appleLockScreenSettings, accessed: reread },
        { ...blogSources.appleLockScreenSettings26, accessed: reread },
        { ...blogSources.appleLockScreenSettings15, accessed: reread },
        blogSources.appleSonomaNewsroom,
        releaseNotes,
      ]),
    ],
    faq: [
      {
        question: "Can I use a live wallpaper on macOS 15?",
        answer:
          "MacWall supports video on the desktop in macOS 15 Sequoia. Its Lock Screen and screen saver video features require macOS 26 or later.",
      },
      {
        question: "Can my Mac Lock Screen show the song that plays?",
        answer:
          "Yes, with MacWall. The song’s cover and its synced lyrics can fill the Lock Screen, behind the clock and the password field. It is off until you turn it on with the lock button on the Music page.",
      },
      {
        question: "What should I check if a wallpaper stops after an update?",
        answer:
          "Check the playback mode and pause settings, then open the video in MacWall and choose Set Wallpaper again. If the desktop moves but the Lock Screen stays still, check the Lock Screen settings separately.",
      },
    ],
  },
  {
    slug: "hardware-video-decode",
    pathname: "/blog/hardware-video-decode",
    title: "Hardware Video Decode on Mac Explained",
    headline: "How Hardware Video Decoding Affects Live Wallpapers",
    description:
      "Learn what hardware video decoding does on a Mac, how to compare wallpaper loops in Activity Monitor and why low CPU use tells only part of the story.",
    keywords: [
      "hardware video decode",
      "videotoolbox",
      "apple media engine",
      "hevc hardware decode mac",
      "software vs hardware decoding",
    ],
    category: "guides",
    excerpt:
      "Compare two video loops on your Mac and learn what CPU and Energy Impact can tell you about playback.",
    publishedAt: "2026-08-02",
    updatedAt,
    sections: [
      {
        type: "p",
        text: "**Hardware video decoding uses dedicated circuitry to turn compressed video into frames.** It can reduce how much work the CPU does while your wallpaper plays. The Mac still has to read the file, prepare frames and draw them on the display. A small CPU reading alone tells you little about battery life.",
      },
      { type: "h2", text: "How does a Mac choose a decoder?" },
      {
        type: "p",
        text: "Apple’s VideoToolbox framework gives software access to hardware video decoders. There are two separate questions. Does this Mac support hardware decoding for the codec? Did the player actually use it for this video? VideoToolbox gives developers a way to check each one.",
      },
      {
        type: "p",
        text: "The answer depends on the Mac, the file and how the player handles it. A player may use a software decoder, convert the video or reject a file it cannot play. An MP4 extension alone won’t identify the codec. See [video formats and codecs](/blog/video-formats-and-codecs) for export options.",
      },
      { type: "h2", text: "Compare two loops in Activity Monitor" },
      {
        type: "p",
        text: "Try two exports of the same scene, one H.264 and one HEVC. Keep the duration, resolution and frame rate the same. For a comparison of resolution instead, keep the codec fixed and export a 1080p copy and a 4K copy.",
      },
      {
        type: "ol",
        items: [
          "Open each file in QuickTime Player and press **Command-I**. Check the compression format, dimensions and frame rate in Movie Inspector.",
          "Keep the same displays connected, hold brightness steady and use the same power source for every run. Let any imports or conversions finish.",
          "Play the first loop with the desktop visible. In Activity Monitor, check **CPU**, then **Energy → Energy Impact**. Watch several readings over two minutes.",
          "Pause the loop and repeat for the same length of time. Record what else is running. Restart playback with the second file and repeat the test.",
          "Reverse the order and try again. If the differences disappear on the second run, there’s little reason to pick a winner on performance alone.",
        ],
      },
      { type: "h2", text: "What the readings mean" },
      {
        type: "p",
        text: "Apple describes Energy Impact as a relative measure of current energy use. Lower values indicate less impact. A reading of 2 doesn’t mean the app draws two watts or drains two percent of your battery per hour.",
      },
      {
        type: "p",
        text: "For a direct look at MacWall’s process, use **MacWall App** playback throughout the comparison. With **System Wallpaper**, macOS can continue playback after MacWall quits. In that case watching only the app’s CPU column misses work elsewhere on the Mac.",
      },
      {
        type: "p",
        text: `If battery life is the priority, try **${macwallBatteryPolicy.settingsPath} → ${macwallBatteryPolicy.pauseOnBattery.label}**. It holds the last frame while unplugged. The [live wallpaper battery guide](/blog/live-wallpaper-cpu-usage-mac) covers other ways to reduce playback time.`,
      },
      ...sourcesBlocks([
        appleSources.videoToolbox,
        {
          name: "Checking whether a video decoder uses hardware acceleration",
          url: "https://developer.apple.com/documentation/videotoolbox/kvtdecompressionpropertykey_usinghardwareacceleratedvideodecoder",
          publisher: "Apple Developer",
          accessed: updatedAt,
        },
        appleSources.activityMonitorEnergy,
        inspector,
        hevc,
        releaseNotes,
      ]),
    ],
    faq: [
      {
        question: "Does low CPU use prove hardware decoding is active?",
        answer:
          "No. Activity Monitor shows resource use. A developer can check the active VideoToolbox decoding session to see whether it selected a hardware decoder.",
      },
      {
        question: "Does HEVC always use less energy than H.264?",
        answer:
          "HEVC can save storage at similar visual quality. The energy required to play the result depends on the decoder and the file. Compare the two exports on the Mac you plan to use.",
      },
      {
        question: "Does a 60 fps wallpaper use twice as much power as 30 fps?",
        answer:
          "A 60 fps clip contains twice as many frames per second. Power use also depends on the codec, the display and other work the Mac is doing. Test a slower export if the scene has little motion.",
      },
    ],
  },
  {
    slug: "video-formats-and-codecs",
    pathname: "/blog/video-formats-and-codecs",
    title: "Video Formats and Codecs for Mac Wallpapers",
    headline: "Which Video Format Should You Use for a Mac Wallpaper?",
    description:
      "Choose MP4 or MOV and H.264 or HEVC for your Mac wallpaper, inspect the codec in QuickTime Player and export a clean loop at the right size.",
    keywords: [
      "video codec wallpaper",
      "mp4 vs mov",
      "h264 vs hevc",
      "best video settings live wallpaper",
      "container vs codec",
    ],
    category: "guides",
    excerpt:
      "Check the codec inside your video, pick an export setting and test the cut where the loop repeats.",
    publishedAt: "2026-08-02",
    updatedAt: "2026-12-26",
    sections: [
      {
        type: "p",
        text: "**Start with H.264 in an MP4 or MOV file for broad compatibility. Try HEVC if storage matters and the clip plays smoothly on your Mac.** For a slow scene, 24 to 30 frames per second is a useful starting point. Preview the result at the size you’ll actually use.",
      },
      { type: "h2", text: "MP4 and MOV tell you how the file is packaged" },
      {
        type: "p",
        text: `A **container** holds the video, any audio and information about the tracks. MacWall’s Private importer accepts **${macwallImportFormatsLabel}** videos. A **codec** describes how the video was compressed. Two files ending in \`.mov\` can contain different codecs and behave differently on the same Mac.`,
      },
      {
        type: "p",
        text: "Open the clip in **QuickTime Player → Window → Show Movie Inspector** or press **Command-I**. Check the video compression format, resolution and frame rate. If the file won’t open in QuickTime, use the editor that created it to check its export settings.",
      },
      {
        type: "p",
        text: "HEVC files can carry one of two labels, **hvc1** or **hev1**. Apple’s player may refuse a file labelled hev1. H.264 has the same split: **avc1** plays, **avc3** may be refused. We tried short samples on a 14-inch MacBook Pro (M5) with macOS 27.3 on 26 December 2026. Apple’s player refused two hev1 files and one avc3 file, and it played both hvc1 files. The [wallpaper checker](/tools/wallpaper-checker) tells you if your file has the hev1 or avc3 label. If it does, export the video again as HEVC with the hvc1 label, or as H.264 with avc1.",
      },
      {
        type: "table",
        columns: ["What you find", "What to try"],
        rows: [
          [
            "H.264 (AVC)",
            "Try the original file first. This is a practical choice across devices.",
          ],
          [
            "HEVC (H.265)",
            "Keep it if it plays well. HEVC can deliver similar quality in a smaller file.",
          ],
          [
            "ProRes",
            "Keep your editing master. Export a smaller H.264 or HEVC copy for the desktop.",
          ],
          [
            "WebM or MKV file",
            "Use an editor that opens the source and export a supported container and codec.",
          ],
        ],
      },
      { type: "h2", text: "Export a wallpaper in QuickTime Player" },
      {
        type: "ol",
        items: [
          "Choose **File → Export As** and pick **1080p** or **4K** if available. QuickTime dims resolutions larger than your original.",
          "In the Format menu, choose **Greater Compatibility** for H.264 or **Smaller File Size** for HEVC.",
          "Save a new copy. QuickTime exports a **MOV** file. You can import that file directly into MacWall.",
          "Open **Add Wallpaper → Private** in MacWall. Select the new copy, add it to your library and choose **Set Wallpaper**.",
        ],
      },
      {
        type: "p",
        text: `${macwallTrial.imports} See [import your own videos](/docs/import-your-own-videos) for the full workflow.`,
      },
      { type: "h2", text: "How to test a loop before keeping it" },
      {
        type: "p",
        text: "Let the clip repeat several times and watch the moment it starts again. If it jumps, [fix the loop point](/blog/wallpaper-video-loop-seam) before you import it. If the picture looks soft, compare the clip’s dimensions with your [Mac’s display resolution](/blog/macbook-wallpaper-size). If motion stutters, compare two exports using the [hardware decoding guide](/blog/hardware-video-decode).",
      },
      ...sourcesBlocks([
        inspector,
        {
          name: "Export movies to other file formats and resolutions using QuickTime Player on Mac",
          url: "https://support.apple.com/en-by/guide/quicktime-player/qtp20e395859/mac",
          publisher: "Apple Support",
          accessed: updatedAt,
        },
        { ...hevc, accessed: reread },
        releaseNotes,
      ]),
    ],
    faq: [
      {
        question: "Will renaming a WebM file to MP4 make it work?",
        answer:
          "No. Renaming leaves the tracks and compression unchanged. Export a new copy in a format MacWall accepts.",
      },
      {
        question: "Should I use a 4K file on a 1080p display?",
        answer:
          "Try a 1080p copy first if that’s your only display. Keep the higher-resolution original if you plan to crop the frame or use it on a larger display later.",
      },
      {
        question: "How do I turn an animated GIF into a wallpaper?",
        answer:
          "Convert it to an MP4 first. The [GIF to video converter](/tools/gif-to-video-wallpaper) does it in your browser. Check that the exported clip includes the animation and that the last frame flows back into the first.",
      },
    ],
  },
]
