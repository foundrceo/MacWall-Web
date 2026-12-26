import type { BlogArticleInput } from "@/lib/content/types"
import { LYRIC_STYLE_COUNT } from "@/lib/macwall-pricing-copy"

export const fieldArticles: BlogArticleInput[] = [
  {
    slug: "wallpaper-engine-files-mac",
    pathname: "/blog/wallpaper-engine-files-mac",
    title: "Can You Use Wallpaper Engine Files on Mac?",
    headline: "Which Wallpaper Engine Files Can You Use on a Mac?",
    description:
      "Identify a Workshop scene, web project or movie before moving to Mac. See which files MacWall can play and how to record a scene as a video.",
    excerpt:
      "Check the source file before you move your collection from Windows. A rendered video and a live scene behave differently.",
    category: "guides",
    publishedAt: "2026-12-15",
    updatedAt: "2026-12-26",
    keywords: [
      "Wallpaper Engine files Mac",
      "Workshop wallpaper Mac",
      "scene pkg Mac",
      "video wallpaper import",
    ],
    sections: [
      {
        type: "p",
        text: "**Only video wallpapers (MP4, MOV or M4V) can move to a Mac as they are. Scene and web wallpapers cannot.** If you made the video or have permission to use it, add it to MacWall as a private wallpaper. A scene package, web project or Steam Workshop link won’t open there, but you can [record a scene as a video](#record-a-scene). For the app itself, see [does Wallpaper Engine work on a Mac](/alternatives/wallpaper-engine).",
      },
      {
        type: "h2",
        text: "Start with the source, even if the preview moves",
      },
      {
        type: "p",
        text: "A video, a scene and a web page can look the same in a preview. A Mac video player can reproduce only the frames already saved into a movie.",
      },
      {
        type: "table",
        columns: ["What you have", "What it represents", "A useful next step"],
        rows: [
          [
            "A playable movie",
            "Recorded frames with a fixed duration",
            "Check the full loop in QuickTime Player",
          ],
          [
            "A scene package",
            "Assets and instructions for a renderer",
            "Look for a movie edition from the artist",
          ],
          [
            "A web project",
            "A page with code, images and other resources",
            "Check whether the creator offers a standalone page",
          ],
          [
            "A Workshop URL",
            "A listing for a project",
            "Read the description and identify its source type",
          ],
        ],
      },
      {
        type: "h2",
        text: "Test one movie before copying your whole library",
      },
      {
        type: "ol",
        items: [
          "Choose a short video with an obvious moving detail. In Finder, open Get Info and check the full filename and file kind.",
          "Open the movie in QuickTime Player. Inspect the start and end. If it lasts just a second or shows a title card, you may have the preview.",
          "In MacWall, use **Add Wallpaper → Private**. Keep a separate copy of the original on your own drive. Pick the imported item and apply it to one display.",
          "Watch the same detail through two repeats. If the image jumps only when the clip restarts, check [the loop boundary](/blog/wallpaper-video-loop-seam). If playback never starts, identify the [codec inside the video](/blog/video-formats-and-codecs).",
        ],
      },
      {
        type: "p",
        text: "A movie named after a project can still be an individual layer. A rain overlay without the city, for instance, will play over a plain background. Look for a complete rendered version before spending time adjusting the crop.",
      },
      {
        type: "h2",
        text: "Can you turn a scene into a video?",
        id: "record-a-scene",
      },
      {
        type: "p",
        text: "Not with an export button. [Wallpaper Engine’s help page](https://help.wallpaperengine.io/en/functionality/export.html) says wallpapers can’t be exported as videos. On your Windows PC, it suggests right-clicking the wallpaper, choosing **Play in Window** and recording that window with a tool such as OBS Studio. Get the creator’s permission first if the wallpaper isn’t yours.",
      },
      {
        type: "p",
        text: "The recording keeps the camera movement, lighting and particles as they looked at the time. A clock baked into the image will keep returning to the same time. A mouse trail will repeat the same path. If the original changed with the song, choose a background you like on its own and add a [music effect that listens to your Mac](/blog/audio-reactive-wallpaper-mac).",
      },
      {
        type: "p",
        text: "For a library of mixed projects, sort it into playable movies, interactive scenes and links to revisit. Test one example from each group. If most of your favorites need live web content or controls, use the [app selection checklist](/blog/choosing-live-wallpaper-app-mac) before committing to a migration.",
      },
      {
        type: "h2",
        text: "Sources",
      },
      {
        type: "ul",
        items: [
          "[Wallpaper Engine on macOS](https://help.wallpaperengine.io/en/functionality/linuxmacos.html), Wallpaper Engine, accessed 26 December 2026",
          "[Wallpaper Engine export limitations](https://help.wallpaperengine.io/en/functionality/export.html), Wallpaper Engine, accessed 26 December 2026",
          "[MacWall private imports](https://macwall.app/docs/import-your-own-videos)",
        ],
      },
    ],
    faq: [
      {
        question: "Can I rename a scene package to MP4?",
        answer:
          "No. The extension cannot turn scene assets and instructions into a stream of video frames.",
      },
      {
        question: "Do I need to publish my own movie?",
        answer:
          "No. Private import keeps the file out of the public gallery. It is included in the 24-hour trial and requires Pro afterward.",
      },
    ],
  },
  {
    slug: "mac-wallpaper-ambient-lighting",
    pathname: "/blog/mac-wallpaper-ambient-lighting",
    title: "Match Your Mac Wallpaper to Desk Lighting",
    headline: "How to Match Mac Wallpapers to Hue or WLED Desk Lights",
    description:
      "Choose a wallpaper that works with ambient desk lights, test screen sampling and find out when a static light scene works better than live sync.",
    excerpt:
      "Test your lights with a sunset, a dark sky and a bright window before you settle on a setup.",
    category: "guides",
    publishedAt: "2026-12-15",
    keywords: [
      "Mac wallpaper ambient lighting",
      "Hue Sync Mac",
      "WLED desktop wallpaper",
      "bias lighting",
    ],
    sections: [
      {
        type: "p",
        text: "For a desk that follows a Mac wallpaper, start with one light behind the display and a scene with a broad band of color along the edge. Set that light manually first. **MacWall draws the wallpaper. Live room lighting requires a separate lighting app or controller.** This distinction matters the moment a white document covers the desktop.",
      },
      {
        type: "h2",
        text: "Decide what the lights should follow",
      },
      {
        type: "p",
        text: "Take a wallpaper with a small orange sun in a blue sky. A person looking at it might choose amber lighting because the sun catches their eye. Software watching the perimeter may see almost entirely blue. Both results make sense. Decide whether you want a room inspired by the art or a room that tracks the pixels you can currently see.",
      },
      {
        type: "table",
        columns: ["Goal", "Approach", "First check"],
        rows: [
          [
            "Keep the desk warm while writing",
            "Save a steady light scene",
            "Open a white document",
          ],
          [
            "Follow a sunset in a video",
            "Use a compatible screen sampler",
            "Watch one full loop",
          ],
          [
            "Match opposite sides of a panorama",
            "Assign lights to distinct display regions",
            "Move a bright window left to right",
          ],
        ],
      },
      {
        type: "h2",
        text: "Try a static palette first",
      },
      {
        type: "p",
        text: "Open a [sunset collection](/wallpapers/collections/sunset) preview. Choose a secondary color in the sky, such as a muted peach. Set one lamp to that shade at a low level. Sit where you normally work and look at the wall behind the screen. A saturated orange patch can overpower a small sunset. Reduce the saturation before changing the wallpaper.",
      },
      {
        type: "p",
        text: "Now switch to a [moonlit background](/wallpapers/collections/moon) and try a quiet blue. Save the two light scenes in your lighting app. If you schedule [wallpapers by time of day](/blog/schedule-wallpaper-mac), you can give the lights a matching schedule independently. Check what happens when the Mac sleeps through a change.",
      },
      {
        type: "h2",
        text: "Test screen sync separately",
      },
      {
        type: "p",
        text: "With Philips Hue, check the Hue Sync desktop requirements for your Mac and lights. Set up an Entertainment area in the Hue app with each light in its physical location. In the desktop software, select the area and try a low intensity setting. Move a bright window across the screen. If the wrong side lights up, check the placement in the Entertainment area.",
      },
      {
        type: "p",
        text: "For WLED, the controller needs a compatible program sending it color data. Check the WLED software list for a sender that supports your Mac and the display you want to capture. Start with a single color before mapping the edges. If the strip shows a solid test color but never changes with a window, inspect the sender and its display selection.",
      },
      {
        type: "h2",
        text: "Run the workday test",
      },
      {
        type: "p",
        text: "Check the desk with the wallpaper visible, then with your usual windows open, and finally during a dark full-screen scene. If the lighting changes constantly while you type, keep a fixed scene for work. The [wallpaper color guide](/blog/find-wallpapers-by-color-mac) helps you choose several backgrounds that work under the same light.",
      },
      {
        type: "h2",
        text: "Sources",
      },
      {
        type: "ul",
        items: [
          "[Philips Hue Sync options](https://www.philips-hue.com/en-ca/support/article/philips-hue-sync-guide/000020), Philips Hue, accessed 26 December 2026",
          "[Hue Entertainment areas](https://www.philips-hue.com/en-ca/explore-hue/blog/sync-with-pc), Philips Hue, accessed 26 December 2026",
          "[WLED compatible software](https://kno.wled.ge/basics/compatible-software/), WLED, accessed 26 December 2026",
          "[MacWall wallpaper controls](https://macwall.app/docs/set-a-live-wallpaper)",
        ],
      },
    ],
    faq: [
      {
        question: "Does MacWall pair directly with a Hue Bridge?",
        answer:
          "MacWall has no Hue Bridge pairing step. Use compatible Hue software for the lights.",
      },
      {
        question: "Will a screen sampler follow a hidden wallpaper?",
        answer:
          "A sampler of the visible desktop sees the windows covering it. Use a saved light scene when the room should keep a consistent color.",
      },
    ],
  },
  {
    slug: "choosing-live-wallpaper-app-mac",
    pathname: "/blog/choosing-live-wallpaper-app-mac",
    title: "How to Test a Live Wallpaper App on Mac",
    headline: "How to Choose a Live Wallpaper App for Your Own Mac",
    description:
      "Try the same short clip in two wallpaper apps. Check battery settings, external monitors, Lock Screen behavior and what remains when you quit.",
    excerpt:
      "Use one video and a short checklist to decide which app fits your daily routine.",
    category: "comparisons",
    publishedAt: "2026-12-15",
    updatedAt: "2026-12-26",
    keywords: [
      "choose live wallpaper app Mac",
      "compare Mac wallpaper apps",
      "live wallpaper test Mac",
    ],
    sections: [
      {
        type: "p",
        text: "The most revealing test of a live wallpaper app is to leave your desk. Apply a clip, close your laptop, come back, reconnect your display and see what returns. Before you do that, pick **one thing the app must do**. A beautiful catalog means little if the scene you need is a private video on your drive. If you have no apps in mind yet, the [Mac app comparison](/compare) gives you a shortlist by platform and features.",
      },
      {
        type: "h2",
        text: "Give each app the same job",
      },
      {
        type: "p",
        text: "Start with a short movie you recorded yourself. Include an obvious moving subject near one edge so you can spot a bad crop, and a few quiet seconds where you can see whether playback stutters. Keep the original file in Finder and use the same display, brightness and power source throughout. Only run one wallpaper app at a time.",
      },
      {
        type: "p",
        text: "Check About This Mac first. MacWall supports desktop video starting on macOS 15. Its live Lock Screen needs macOS 26 or later. If a feature depends on a newer system than yours, record that limit before testing anything else.",
      },
      {
        type: "h2",
        text: "Take five notes during the trial",
      },
      {
        type: "table",
        columns: ["Test", "What to do", "What to record"],
        rows: [
          [
            "Local file",
            "Apply the same clip to the built-in display",
            "Was a conversion or a separate purchase needed?",
          ],
          [
            "Focus",
            "Cover the desktop with a window, then reveal it",
            "Did the clip resume where you expected?",
          ],
          [
            "Travel",
            "Disconnect the monitor and run on battery",
            "Did motion continue, stop or move screens?",
          ],
          [
            "Return",
            "Reconnect the display and lock the Mac",
            "Which image appeared on each screen?",
          ],
          [
            "Quit",
            "Quit the app from its menu, then look at the desktop and Activity Monitor",
            "Does the wallpaper still move, and what is still running?",
          ],
        ],
      },
      {
        type: "p",
        text: "Motion after you quit isn’t a fault by itself. With MacWall’s System Wallpaper playback on macOS 26 or later, macOS keeps playing the video after the app closes. With MacWall App playback, the desktop holds a still frame.",
      },
      {
        type: "p",
        text: "MacWall includes private video imports in the 24-hour trial. That makes a personal movie a useful test even if you have no interest in browsing a library. If your source is a project from Windows, first [check which Wallpaper Engine files can move to Mac](/blog/wallpaper-engine-files-mac). An interactive project changes what you can reasonably ask a video player to do.",
      },
      {
        type: "h2",
        text: "Put the results in context",
      },
      {
        type: "p",
        text: "Imagine a writer who uses an external monitor at home and a laptop on the train. At home, a different scene on each display matters. On the train, the most useful feature may be an automatic pause. An app that keeps the video playing beautifully all the way through the journey could still be the wrong fit. Test [battery behavior](/blog/live-wallpaper-battery-mac) with the charger actually disconnected.",
      },
      {
        type: "p",
        text: "A musician may care more about the time between switching tracks and seeing the right cover. Try two songs with different artwork and one local recording with none. See how [MacWall’s Music page](/blog/macwall-4-music-desktop) handles that handoff. If you mostly want an image that darkens at sunset, try a built-in [dynamic wallpaper](/blog/dynamic-wallpaper-vs-live-wallpaper-mac) first.",
      },
      {
        type: "h2",
        text: "Pick the result you can reproduce",
      },
      {
        type: "p",
        text: "Quit the app, reopen it and repeat the one test that matters most. Save the name of the setting that made it work and the license tier you used. That gives you a better decision record than a row of checkmarks with no context.",
      },
      {
        type: "h2",
        text: "Sources",
      },
      {
        type: "ul",
        items: [
          "[MacWall comparison guide](https://macwall.app/compare)",
          "[Desktop and Lock Screen requirements](https://macwall.app/docs/live-lock-screen-and-screen-saver)",
          "[MacWall trial and licenses](https://macwall.app/pricing)",
        ],
      },
    ],
    faq: [
      {
        question: "Do I have to try every wallpaper app?",
        answer:
          "Start with the built-in option and one candidate that meets your hardest requirement. Test another if that candidate fails the same task twice.",
      },
      {
        question: "What should I compare on a desktop Mac?",
        answer:
          "Replace the unplugged test with a monitor sleep and wake cycle. Check whether each display returns to the intended scene.",
      },
    ],
  },
  {
    slug: "macwall-4-music-desktop",
    pathname: "/blog/macwall-4-music-desktop",
    title: "MacWall 4.3: A Tour of Music and the Notch Hub",
    headline: "A Tour of Music and the Notch Hub in MacWall 4.3",
    description:
      "Try MacWall 4.3 with a single song. Pick a scene and a lyric style, put them on your desktop and Lock Screen, then turn on the rebuilt Notch Hub.",
    excerpt:
      "A one-song tour through the new Music page, the Lock Screen and the Notch Hub in releases 4.3.0 and 4.3.2.",
    category: "features",
    publishedAt: "2026-12-15",
    updatedAt: "2026-12-26",
    keywords: [
      "MacWall 4.3",
      "MacWall Music",
      "MacWall Notch Hub",
      "what’s new in MacWall",
    ],
    sections: [
      {
        type: "p",
        text: "MacWall 4.3 turns five music pages into one. Pick a scene, pick a lyric style, click **Show on Desktop**. Version 4.3.2 rebuilds the Notch Hub and gives it nine new tools. To try it all, pick a track with a quiet opening, a clear first line and a chorus you recognize. Leave your wallpaper in place: it comes back by itself when the music stops.",
      },
      {
        type: "p",
        text: "Coming from 4.2? Music Studio, Desktop Stage, Artwork Ambience and Lyric Stage are gone as separate pages. MacWall carries your choices over to the closest scene and lyric style.",
      },
      { type: "h2", text: "Start with the demo, then your own song" },
      {
        type: "p",
        text: `Open **Music** in MacWall’s toolbar, or press **Command-4**. A big demo plays a built-in song, so you can see every style before you choose. Below it are **All Styles**, with ${LYRIC_STYLE_COUNT} ways to show the words, and **Scenes**, with eight pictures to put them in. A click applies at once.`,
      },
      {
        type: "p",
        text: "Start with **Sleeve**: the record slides out of its cover and spins. Then try **Melt**, where the cover fades into its own colors, and **My Wallpaper**, which keeps your wallpaper and adds only the words. Click **Show on Desktop**, play your track and move the window aside. If a different song shows, [check the music source](/blog/music-sources-mac).",
      },
      { type: "h2", text: "Let one place do most of the work" },
      {
        type: "p",
        text: "The same song can show in several places. Begin with one. These combinations each solve a different problem.",
      },
      {
        type: "table",
        columns: ["At your desk", "Start with", "Try next"],
        rows: [
          [
            "Reading a long document",
            "The Notch Hub player",
            "The lyric line in the menu bar",
          ],
          [
            "Practicing your own song",
            "The floating lyrics window",
            "Correct a line in the editor",
          ],
          [
            "Playing an album across the room",
            "Turntable on the desktop",
            "Edge Glow around the screen",
          ],
          [
            "Stepping away from the Mac",
            "The lock button on the Music page",
            "A larger lyric size",
          ],
        ],
      },
      {
        type: "p",
        text: "With the lock button on, the scene and its lyrics show [on your Lock Screen](/blog/mac-lock-screen-music-player), behind the clock and the password field, and the display stays on while the song plays.",
      },
      { type: "h2", text: "Add light on the beat" },
      {
        type: "p",
        text: "Click **Glow** at the top of the Music page and turn on **Edge Glow**. Light in the cover’s colors runs around your screen and follows the notch. In 4.3.2 it rises as the beat comes and is brightest the moment you hear it. Compare Glow, Comet, Spectrum and Aurora against the same chorus. The [beat walkthrough](/blog/audio-reactive-wallpaper-mac) covers the permission it needs.",
      },
      { type: "h2", text: "Correct a line in your own recording" },
      {
        type: "p",
        text: "Choose **Music → Edit Lyrics…** in the menu bar for a track you made. Type two short phrases, start the recording and mark when each phrase begins. Play back from a few seconds before the second phrase. If the text changes too early, correct that mark before adding more words. The [LRC guide](/blog/create-lrc-file-mac) includes a timed example you can compare against your export.",
      },
      { type: "h2", text: "Turn on the Notch Hub" },
      {
        type: "p",
        text: "New Macs start with the hub off. Turn it on in **Settings → Notch Hub**, then point at the notch. The bar holds **Home** and the **Shelf**, where files you drop on the notch wait. **More** holds the rest, and you can pin any of it.",
      },
      {
        type: "ul",
        items: [
          "**Copy Text**: select an area of the screen and paste its words anywhere.",
          "**Prompter**: read your script right under the camera.",
          "**Clipboard**: search your last 20 copies, with colors and pictures.",
          "**Drives**: eject a disk and see when it is safe to remove.",
          "**To-Do, Launcher, Colors and System**: today’s reminders, the apps you open often, a color picker, and how busy your Mac is.",
        ],
      },
      {
        type: "p",
        text: "On a screen without a camera, choose a [floating pill, a drawn notch or nothing](/blog/macbook-notch-external-monitor). Keep the setup that helped you finish the song. The full [release history](/changelog) lists everything else.",
      },
      { type: "h2", text: "Sources" },
      {
        type: "ul",
        items: [
          "[MacWall 4.3.0 and 4.3.2 release notes](https://macwall.app/changelog)",
          "[MacWall menu bar controls](https://macwall.app/docs/menu-bar-controls)",
        ],
      },
    ],
    faq: [
      {
        question: "Where can I check which release I have?",
        answer:
          "Open Settings → Help & About in MacWall. Check Now looks for a newer version. MacWall also updates itself at a quiet moment.",
      },
      {
        question: "Can I try this without changing my entire desktop?",
        answer:
          "Yes. Begin with the Notch Hub player or the floating lyrics window, and leave Show on Desktop off.",
      },
      {
        question: "Do the music scenes need Pro?",
        answer:
          "Yes, after the free 24-hour trial. Pro covers the whole app: the music scenes, the lyrics, the Notch Hub and the live wallpapers.",
      },
    ],
  },
]
