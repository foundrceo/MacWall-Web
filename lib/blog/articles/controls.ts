import { sourcesBlocks, type PageSource } from "@/lib/content/sources"
import type { BlogArticleInput } from "@/lib/content/types"
import { macwallMinimumMacOSVersion } from "@/lib/macwall-site"

const publishedAt = "2026-12-15"
/** Last checked against the app: MacWall 4.5.0. */
const updatedAt = "2026-12-26"
/** The day the release notes were last read for these posts. */
const releaseNotesRead = "2026-12-20"

const releaseNotes: PageSource = {
  name: "MacWall changelog and release notes",
  url: "https://macwall.app/changelog",
  publisher: "MacWall",
  accessed: releaseNotesRead,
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
    updatedAt,
    keywords: [
      "MacBook notch app external monitor",
      "Dynamic Island for Mac without a notch",
      "Mac notch file shelf",
      "Notch Hub main display",
    ],
    sections: [
      {
        type: "p",
        text: "**To put MacWall’s Notch Hub on an external monitor, open Settings → Notch Hub, turn it on, choose Floating pill under Displays without a notch and set Displays to All displays.** Click the pill near the top of the monitor. To keep it on that monitor alone, make the monitor your Mac’s main display and choose **Main display** in MacWall.",
      },
      {
        type: "p",
        text: `The floating pill puts music controls, files and timers in a Dynamic Island-style panel on any connected display. It also works on a desktop Mac, such as a Mac mini. [MacWall](/download) requires ${macwallMinimumMacOSVersion} or later. The Notch Hub works during the free 24-hour trial and with Pro, and new Macs start with it off. Every page and permission is listed in [Set up the Notch Hub](/docs/notch-hub). These steps use MacWall 4.3 or later.`,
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
          "Any monitor without a camera cutout also needs Floating pill or Notch under Displays without a notch.",
      },
      {
        type: "ol",
        items: [
          "Open **MacWall → Settings → Notch Hub** and check that the top switch is on.",
          "Under **Look**, find **Displays without a notch**. **Floating pill** puts a pill in the menu bar, **Notch** draws a notch like a MacBook’s at the top edge, and **Off** shows nothing on those displays. **Shape** is for the MacBook’s own camera.",
          "Under **Opening**, choose the **Displays** option from the table. For an external monitor alone, select that screen as the main display in macOS first.",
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
        text: "The Shelf holds files while you move between windows. Drop them on the hub from different folders, then drag them out together into the app that needs them.",
      },
      {
        type: "ol",
        items: [
          "Drag a file onto the closed hub and the **Shelf** opens. Add files from other folders the same way. Far from the notch? Shake the pointer while you drag, and a small Shelf opens right there.",
          "Select a file and press **Space** for Quick Look. Command-click the other files you want and drag a selected tile into an app that accepts files.",
          "Right-click a tile and choose **Show in Finder** to locate the original. The same menu can AirDrop a file, convert a picture, make a PDF or copy the text in it. Choose **Remove from Shelf** to clear the entry. **Command-Z** restores the most recent removal.",
        ],
      },
      {
        type: "p",
        text: "The Shelf keeps up to 50 items across launches. Older items drop off as you add more, or after a day or a week if you choose that in **Settings → Notch Hub → Shelf**. A file dragged from Finder stays in its original location. If it lives on a disconnected drive, its tile dims until MacWall can find it again. The Shelf saves its own copies of dropped text and image snippets. Save those elsewhere before clearing the Shelf.",
      },
      { type: "h2", text: "What else waits in the hub?" },
      {
        type: "p",
        text: "The bar starts with **Home** and the **Shelf**. Everything else is in **More**, the last icon: Clipboard, Calendar, Weather, a Timer, To-Do, Note, Mirror, System, Drives, Colors, a Launcher and a Prompter that scrolls your script right under the camera. Click **Edit** in More to pin the ones you use. Clipboard history, download alerts and glances are off until you turn them on.",
      },
      { type: "h2", text: "Notch Hub or a dedicated notch app?" },
      {
        type: "p",
        text: "The Notch Hub comes with MacWall, next to live wallpapers, lyrics and Lock Screen video. One license covers all of it. Choose it if you want the notch and a moving desktop in one app. If a notch panel is all you want, a dedicated notch app may suit you better, because you would not be paying for wallpapers you never use. The 24-hour trial includes the hub, so you can try it on your own monitor first.",
      },
      { type: "h2", text: "Which Macs have a notch?" },
      {
        type: "ul",
        items: [
          "**A notch.** Apple describes a [camera housing in the screen](https://support.apple.com/en-us/102125) on the MacBook Air with a Liquid Retina display and the MacBook Pro with a Liquid Retina XDR display.",
          "**A Dynamic Island.** Apple lists it for the 14-inch and 16-inch [MacBook Pro with PROLED XDR Display](https://www.apple.com/macbook-pro/proled-xdr-display/specs/).",
          "**No built-in screen.** A Mac mini or Mac Studio uses the monitor you connect. If it has no camera cutout, **Displays without a notch** decides what you see.",
        ],
      },
      {
        type: "p",
        text: "Apple’s article is older than the MacBook Neo and does not name it. You don’t need to know in advance: MacWall checks each connected screen for a cutout, and uses **Displays without a notch** where it finds none.",
      },
      { type: "h2", text: "Which features ask for permission?" },
      {
        type: "p",
        text: "Open **MacWall → Settings → Privacy & Permissions** to review the features you use. Volume popups need permission to control your Mac. Mirror uses the camera. Download alerts need access to the Downloads folder. To-Do asks for your reminders, and Copy Text asks for Screen Recording to read the words in the area you select. You can leave these features off while using the Shelf.",
      },
      {
        type: "p",
        text: "If the hub opens but the song is missing, start playback and check the music apps in **Settings → Music**. The [Spotify and Apple Music lyrics guide](/blog/spotify-apple-music-lyrics-mac) shows how to check the selected player and the current line.",
      },
      ...sourcesBlocks([
        {
          name: "Extend or mirror your Mac desktop across multiple displays",
          url: "https://support.apple.com/guide/mac-help/extend-mirror-mac-desktop-multiple-displays-mchlb5f905a1/mac",
          publisher: "Apple Support",
          accessed: publishedAt,
        },
        {
          name: "How to adjust an app's settings to appear below the camera area on your MacBook Air or MacBook Pro",
          url: "https://support.apple.com/en-us/102125",
          publisher: "Apple Support",
          accessed: updatedAt,
        },
        {
          name: "MacBook Pro with PROLED XDR Display: tech specs",
          url: "https://www.apple.com/macbook-pro/proled-xdr-display/specs/",
          publisher: "Apple",
          accessed: updatedAt,
        },
        {
          name: "Change Menu Bar settings on Mac",
          url: "https://support.apple.com/guide/mac-help/change-menu-bar-settings-mchlad96d366/mac",
          publisher: "Apple Support",
          accessed: updatedAt,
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
          "If the external screen remains active, check that Displays without a notch isn’t set to Off. When the built-in screen is unavailable, Display with the notch falls back to the main screen, and the hub can appear there only if screens without a notch may show it.",
      },
      {
        question: "Can I put the hub on just one secondary monitor?",
        answer:
          "MacWall offers three display choices. To select a single external screen, make it the main display in macOS. If you need to keep the MacBook as the main display, All displays puts a hub on both.",
      },
      {
        question: "Why does the hub vanish during a full-screen video?",
        answer:
          "Check Hide in full-screen apps under Opening; it starts on. If the pill is visible but hovering does nothing, try a click. Pause while typing can temporarily stop hover from opening the hub.",
      },
      {
        question: "Why does the song show twice at the top of my screen?",
        answer:
          "macOS can show its own Now Playing item in the menu bar, next to the hub. On macOS 26 and 27, open System Settings → Menu Bar and turn off Now Playing.",
      },
      {
        question: "Where is the Shelf if it’s missing from the bar?",
        answer:
          "Open More at the end of the bar. To keep Shelf in view, click Edit in More, or go to Settings → Notch Hub → Pinned pages and add Shelf to the bar.",
      },
    ],
  },
  {
    slug: "mac-lock-screen-music-player",
    pathname: "/blog/mac-lock-screen-music-player",
    title: "Show Songs and Lyrics on the Mac Lock Screen",
    headline: "How to Show Your Song and Its Lyrics on the Mac Lock Screen",
    description:
      "Put the album cover and synced lyrics of your Spotify or Apple Music song on the Mac Lock Screen, keep the display on, and fix a song that does not show.",
    excerpt:
      "The cover, the title and the words as they are sung, behind the clock and the password field.",
    category: "guides",
    publishedAt,
    updatedAt,
    keywords: [
      "Mac Lock Screen music",
      "Spotify on Mac Lock Screen",
      "Apple Music album art Mac Lock Screen",
      "synced lyrics on Mac Lock Screen",
      "Mac Lock Screen lyrics",
    ],
    sections: [
      {
        type: "p",
        text: "**Play a song in Spotify or Apple Music, open Music in MacWall and click the lock button beside Show on Desktop.** Press **Control-Command-Q** to lock your Mac. The song’s cover and its lyrics fill the Lock Screen behind the clock and the password field, and each word lights up as it is sung.",
      },
      {
        type: "p",
        text: "It is for looking, not for controlling: there is nothing to play, pause or skip on the Lock Screen. Use your keyboard’s media keys, or unlock. This needs [MacWall](/download) 4.3 or later, with the app open, and the free 24-hour trial or Pro. A [video wallpaper on the Lock Screen](/docs/live-lock-screen-and-screen-saver) is a separate feature.",
      },
      { type: "h2", text: "Turn it on" },
      {
        type: "ol",
        items: [
          "Start a song in the Spotify or Music app on your Mac. MacWall asks for permission to see it the first time.",
          "In MacWall, open **Music**. Pick a scene and a lyric style. The big demo at the top shows how they look together.",
          "Click the lock button next to **Show on Desktop**. You can also turn on **Music on the Lock Screen** in **Settings → Lock Screen**. It works on its own: the desktop can stay as it is.",
          "Lock your Mac while the song plays. Wait a moment for the scene to fade in.",
        ],
      },
      { type: "h2", text: "Choose what the Lock Screen shows" },
      {
        type: "p",
        text: "The Lock Screen uses the scene, lyric style, font, size and colors you picked on the Music page. There is nothing to set twice. These scenes suit a screen you look at from across a room:",
      },
      {
        type: "table",
        columns: ["Scene", "What you see"],
        rows: [
          ["Sleeve", "The record slides out of its sleeve and spins."],
          ["Cover", "The cover on its own colors, with the words beside it."],
          ["Full Cover", "The cover fills the whole screen, edge to edge."],
          ["Colors", "Only the colors of the cover, drifting slowly."],
          ["My Wallpaper", "Your wallpaper stays. Only the words are added."],
        ],
        caption:
          "Melt, Turntable and Big Record work here too. Choose No Lyrics on the Music page for the picture and the song’s name alone.",
      },
      {
        type: "p",
        text: "With MacWall App playback, the scene runs from edge to edge and MacWall shows the time. To keep the scene between the Mac’s own clock and the password field instead, turn off **Fill the whole screen** in **Settings → Lock Screen**. With System Wallpaper, the scene always fills the screen.",
      },
      {
        type: "p",
        text: "If [Edge Glow](/blog/music-visualizer-mac) is on, it runs around the edges of the Lock Screen too. With two displays, the music shows on the same ones as on the desktop: choose them in **Settings → Music → More options → Show music on**.",
      },
      { type: "h2", text: "Keep the display on while you listen" },
      {
        type: "p",
        text: "Your display stays on while a song plays on the Lock Screen. If you would rather let it turn off as usual, switch off **While music plays** under **Keep the screen on** in **Settings → Lock Screen**. On battery, the display may turn off again once the charge is at 10% or less. Pausing the song ends it too.",
      },
      { type: "h2", text: "If the song doesn’t show" },
      {
        type: "ul",
        items: [
          "**Was it playing when you locked?** A song you paused before locking doesn’t come up. Press play on your keyboard or headphones.",
          "**Does MacWall see the song?** Click the MacWall icon in the menu bar. If the song isn’t there, [check the music apps it follows](/blog/music-sources-mac).",
          "**Is a screen saver running?** The music steps aside for it. Press a key to get back to the Lock Screen.",
          "**Is the switch gray?** Settings then says it isn’t available on this Mac right now. Look for an update in **Settings → Help & About → Check Now**.",
        ],
      },
      { type: "h2", text: "Who can see it?" },
      {
        type: "p",
        text: "Anyone near your Mac can read the title, the artist and the words. Turn it off with the same lock button before you leave a shared desk. The [music privacy checklist](/blog/music-display-privacy-mac) covers the desktop, the menu bar and the notch as well.",
      },
      ...sourcesBlocks([
        {
          name: "Lock the screen of your Mac",
          url: "https://support.apple.com/en-ie/guide/mac-help/mchl8e8b6a34/27/mac/27",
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
        question: "Can I pause or skip a song from the Mac Lock Screen?",
        answer:
          "Not with MacWall. Since version 4.3 it shows the song and its lyrics there and has no buttons. The media keys on your keyboard and the controls on your headphones still work.",
      },
      {
        question: "Why do I see the cover but no lyrics?",
        answer:
          "The song may have no synced lyrics. Open Music, click the … menu and choose Fix Lyrics to look again, pick other lyrics or add your own timed file. Also check that a lyric style is chosen instead of No Lyrics.",
      },
      {
        question: "Where did the small Lock Screen player go?",
        answer:
          "MacWall 4.3 replaced it. The Lock Screen now shows the same scene and lyrics as your desktop, and it stays off until you turn it on.",
      },
    ],
  },
]
