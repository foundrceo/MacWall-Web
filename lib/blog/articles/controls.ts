import { sourcesBlocks, type PageSource } from "@/lib/content/sources"
import type { BlogArticleInput } from "@/lib/content/types"
import {
  macwallLockScreenMacOSVersion,
  macwallMinimumMacOSVersion,
} from "@/lib/macwall-site"

const publishedAt = "2026-12-15"

const releaseNotes: PageSource = {
  name: "MacWall changelog and release notes",
  url: "https://macwall.app/changelog",
  publisher: "MacWall",
  accessed: publishedAt,
}

export const controlsArticles: BlogArticleInput[] = [
  {
    slug: "macbook-notch-external-monitor",
    pathname: "/blog/macbook-notch-external-monitor",
    title: "Use a MacBook Notch App on an External Monitor",
    headline: "How to Use a MacBook Notch App on an External Monitor",
    description:
      "Show MacWall’s Notch Hub on a second screen, choose the monitor it follows and use the Shelf to carry files between apps on your Mac.",
    excerpt:
      "Put music controls and a file shelf on your desk monitor, even when the screen has no camera cutout.",
    category: "guides",
    publishedAt,
    keywords: [
      "MacBook notch app external monitor",
      "Dynamic Island for Mac without a notch",
      "free Mac notch app",
      "Mac notch file shelf",
      "Notch Hub main display",
    ],
    sections: [
      {
        type: "p",
        text: "**To put MacWall’s Notch Hub on an external monitor, open Settings → Notch Hub, turn on Displays without a notch and set Displays to All displays.** Click the floating pill near the top of the monitor. To keep it on that monitor alone, make the monitor your Mac’s main display and choose **Main display** in MacWall.",
      },
      {
        type: "p",
        text: `The floating pill puts music controls, files and timers in a Dynamic Island-style panel on any connected display. It also works on a desktop Mac. [MacWall](/download) requires ${macwallMinimumMacOSVersion} or later. The Notch Hub stays free after the wallpaper trial ends. These steps use MacWall 4.2.1.`,
      },
      { type: "h2", text: "Which display should the hub follow?" },
      {
        type: "p",
        text: "Connect your monitor and open **System Settings → Displays** on the Mac. Select the monitor and check **Use as**. Extend the desktop if you want a separate workspace on each screen. Mirroring repeats the same desktop on both.",
      },
      {
        type: "table",
        columns: ["What you want", "Displays setting in Notch Hub"],
        rows: [
          ["A hub on the laptop and the monitor", "All displays"],
          ["A hub on your main monitor only", "Main display"],
          [
            "The MacBook’s notch when available, otherwise the main screen",
            "Display with the notch",
          ],
        ],
        caption:
          "Keep Displays without a notch on for any monitor without a camera cutout.",
      },
      {
        type: "ol",
        items: [
          "Open **MacWall → Settings → Notch Hub** and check that the top switch is on.",
          "Under **Look**, turn on **Displays without a notch**. Leave **Shape** on **Around the notch** for a hub around the MacBook camera and a pill on the monitor. Choose **Floating pill** for a pill on both.",
          "Under **Behavior**, choose the **Displays** option from the table. For an external monitor alone, select that screen as the main display in macOS first.",
          "Click the pill. If you often cross the top of the screen to reach menus, set **Open with** to **Click** so hovering won’t open the player.",
        ],
      },
      {
        type: "p",
        text: "A common desk setup puts the hub on the large screen and a quiet background on the laptop. You can [set a different wallpaper on each display](/blog/multi-monitor-wallpaper-mac) independently of the hub.",
      },
      {
        type: "h2",
        text: "Use the Shelf to collect files from several folders",
      },
      {
        type: "p",
        text: "Suppose you need a PDF from one Finder folder and two photos from another for a document on your second screen. You can gather all three before opening the document.",
      },
      {
        type: "ol",
        items: [
          "Drag the PDF onto the closed hub. The **Shelf** opens. Drop the photos there too.",
          "Select a file and press **Space** for Quick Look. Command-click the other files you want and drag a selected tile into an app that accepts files.",
          "Right-click a tile and choose **Show in Finder** to locate the original. Choose **Remove from Shelf** to clear the entry. **Command-Z** restores the most recent removal.",
        ],
      },
      {
        type: "p",
        text: "The Shelf keeps up to 50 items across launches. Older items drop off as you add more. A file dragged from Finder stays in its original location. If it lives on a disconnected drive, its tile dims until MacWall can find it again. The Shelf saves its own copies of dropped text and image snippets. Save those elsewhere before clearing the Shelf.",
      },
      { type: "h2", text: "Which features ask for permission?" },
      {
        type: "p",
        text: "Open **MacWall → Settings → Permissions** to review the features you use. Volume popups use Accessibility. Mirror uses the camera. Download alerts need access to the Downloads folder. You can leave these features off while using the Shelf.",
      },
      {
        type: "p",
        text: "If the hub opens but the song is missing, start playback and check **Settings → Music Sources**. The [Spotify and Apple Music lyrics guide](/blog/spotify-apple-music-lyrics-mac) shows how to check the selected player and the current line.",
      },
      ...sourcesBlocks([
        {
          name: "Extend or mirror your Mac desktop across multiple displays",
          url: "https://support.apple.com/guide/mac-help/extend-mirror-mac-desktop-multiple-displays-mchlb5f905a1/mac",
          publisher: "Apple Support",
          accessed: publishedAt,
        },
        {
          name: "Allow accessibility apps to access your Mac",
          url: "https://support.apple.com/en-az/guide/mac-help/mh43185/mac",
          publisher: "Apple Support",
          accessed: publishedAt,
        },
        releaseNotes,
      ]),
    ],
    faq: [
      {
        question: "Why does the pill disappear when I close my MacBook?",
        answer:
          "If the external screen remains active, check Displays without a notch. When the built-in screen is unavailable, Display with the notch falls back to the main screen. The hub can appear there only if you allow screens without a notch.",
      },
      {
        question: "Can I put the hub on just one secondary monitor?",
        answer:
          "MacWall 4.2.1 offers three display choices. To select a single external screen, make it the main display in macOS. If you need to keep the MacBook as the main display, All displays puts a hub on both.",
      },
      {
        question: "Why does the hub vanish during a full-screen video?",
        answer:
          "Check Hide in full-screen apps under Behavior. If the pill is visible but hovering does nothing, try a click. Pause while typing can temporarily stop hover from opening the hub.",
      },
      {
        question: "Where is the Shelf if it’s missing from the bar?",
        answer:
          "Open More at the end of the bar. To keep Shelf in view, go to Settings → Notch Hub → Pinned pages and add Shelf to the bar.",
      },
    ],
  },
  {
    slug: "mac-lock-screen-music-player",
    pathname: "/blog/mac-lock-screen-music-player",
    title: "How to Show Music Controls on the Mac Lock Screen",
    headline: "How to Put Spotify and Apple Music on Your Mac Lock Screen",
    description:
      "Set up MacWall’s Lock Screen player for Spotify or Apple Music. Choose album art or synced lyrics, test the controls and fix a missing queue.",
    excerpt:
      "Show a small player, full-screen album art or lyrics when you lock your Mac. See which controls work with each player.",
    category: "guides",
    publishedAt,
    keywords: [
      "Mac Lock Screen music player",
      "Spotify controls Mac Lock Screen",
      "Apple Music album art Mac Lock Screen",
      "synced lyrics on Mac Lock Screen",
      "Apple Music Playing Next Mac",
    ],
    sections: [
      {
        type: "p",
        text: "**Play a song in Spotify or Apple Music, then open MacWall → Settings → Lock Screen and choose Compact under Lock Screen Player.** If available, enable **Clickable player on the Lock Screen**. Press **Control-Command-Q** to lock your Mac and try pausing the song from the card above the password field.",
      },
      {
        type: "p",
        text: `The clickable player can work on ${macwallMinimumMacOSVersion} with your existing background. A [video wallpaper on the Lock Screen](/docs/live-lock-screen-and-screen-saver) is a separate feature that requires ${macwallLockScreenMacOSVersion} or later. This guide covers [MacWall](/download) 4.2.1.`,
      },
      {
        type: "h2",
        text: "Choose what people can see while your Mac is locked",
      },
      {
        type: "table",
        columns: ["Player style", "What appears"],
        rows: [
          [
            "Compact",
            "A small player above the password field. Your wallpaper stays visible.",
          ],
          [
            "Full Art",
            "The album cover fills the display with the player in front.",
          ],
          [
            "Lyrics",
            "The player and cover on the left, timed lines on the right when available.",
          ],
          [
            "Playing Next",
            "Upcoming songs from Apple Music. Spotify falls back to Full Art.",
          ],
          [
            "Off",
            "MacWall hides its player and leaves your wallpaper settings alone.",
          ],
        ],
      },
      {
        type: "p",
        text: "Anyone at the screen can see the current song and use the available playback buttons when the clickable player is on. In a shared space, set **Lock Screen Player** to **Off** to hide MacWall’s song details. To keep the card visible but disable the buttons, check the System Wallpaper option below.",
      },
      { type: "h2", text: "Check the song and test the player" },
      {
        type: "ol",
        items: [
          "Start a track in the Music or Spotify desktop app. Open **Music Studio → Now Playing** in MacWall and compare the title and artist with your player.",
          "If both apps are playing, open **Settings → Music Sources → When several play** and choose the one you want. Check that the source is enabled.",
          "In **Settings → Lock Screen**, choose your layout. Under **Above the Lock Screen**, review **Clickable player on the Lock Screen**. The switch appears on Macs that support it.",
          "Keep MacWall running and choose **Apple menu → Lock Screen**. Test with the display awake. Starting the screen saver alone won’t bring up the player.",
        ],
      },
      { type: "h2", text: "Why does Playing Next show the cover in Spotify?" },
      {
        type: "p",
        text: "MacWall can read the current Spotify track, but Spotify’s desktop controls don’t give MacWall a list of upcoming songs. **Full Art** is the expected view. To follow the current song, choose **Lyrics**. If the timing drifts, [adjust the lyrics for this recording](/blog/spotify-apple-music-lyrics-mac) in MacWall. The Lock Screen uses the same timing.",
      },
      {
        type: "p",
        text: "To check **Playing Next** with Apple Music, play the first song in a playlist that has several tracks. In **MacWall → Settings → Permissions**, review **Automation for Apple Music**. MacWall needs that access to read the list. A radio station may have no playlist to show.",
      },
      {
        type: "p",
        text: "When you start a track from your library, you may see **From this album**. Those rows show the album order. With the clickable player, you can select a song in a playlist’s **Up Next** list to play it. The album rows are for reference.",
      },
      { type: "h2", text: "What if the player has no buttons?" },
      {
        type: "p",
        text: "On macOS 26 or later, **System Wallpaper** can draw the player directly on the wallpaper when the clickable option is off or unavailable. That view is display-only. If MacWall says **Needs System Wallpaper**, the **Use System Wallpaper** button changes the playback mode for your wallpapers too.",
      },
      {
        type: "p",
        text: "By default, System Wallpaper uses your desktop video on the Lock Screen. Once a desktop video is set, Lock Screen Only lets you choose a second one. Check your [Lock Screen background settings](/blog/how-to-change-lock-screen-on-mac) before switching if you use different videos. On macOS 15 the clickable player is the only way MacWall can show the card.",
      },
      ...sourcesBlocks([
        {
          name: "Lock the screen of your Mac",
          url: "https://support.apple.com/en-ie/guide/mac-help/mchl8e8b6a34/27/mac/27",
          publisher: "Apple Support",
          accessed: publishedAt,
        },
        {
          name: "Mac keyboard shortcuts",
          url: "https://support.apple.com/en-gb/102650",
          publisher: "Apple Support",
          accessed: publishedAt,
        },
        {
          name: "Allow apps to control other apps on Mac",
          url: "https://support.apple.com/en-mt/guide/mac-help/mchl07817563/27/mac/27",
          publisher: "Apple Support",
          accessed: publishedAt,
        },
        releaseNotes,
      ]),
    ],
    faq: [
      {
        question: "Why do I see the song title but no synced lyrics?",
        answer:
          "Open Music Studio → Lyrics while the same recording plays. If no timed words appear there, use Fix Lyrics to look again or add your own timed file. A live version can need different timing from the studio recording.",
      },
      {
        question: "Can someone add a favorite while my Mac is locked?",
        answer:
          "The Apple Music star can change favorites only when Favorite songs from the Lock Screen is enabled under Settings → Lock Screen. It’s off by default. With it off, the star can still show a song’s favorite status.",
      },
      {
        question: "Why did the buttons disappear after a macOS update?",
        answer:
          "Check the message under Clickable player on the Lock Screen. MacWall can pause this feature for a macOS version if compatibility changes. If the message says it’s off until the next update, check for a MacWall update before testing again.",
      },
    ],
  },
]
