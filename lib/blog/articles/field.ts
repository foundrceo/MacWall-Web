import type { BlogArticleInput } from "@/lib/content/types"

export const fieldArticles: BlogArticleInput[] = [
  {
    slug: "wallpaper-engine-files-mac",
    pathname: "/blog/wallpaper-engine-files-mac",
    title: "Can You Use Wallpaper Engine Files on Mac?",
    headline: "Which Wallpaper Engine Files Can You Use on a Mac?",
    description:
      "Identify a Workshop scene, web project or movie before moving to Mac. Learn which files MacWall can play and what an exported video leaves out.",
    excerpt:
      "Check the source file before you move your collection from Windows. A rendered video and a live scene behave differently.",
    category: "guides",
    publishedAt: "2026-12-15",
    keywords: [
      "Wallpaper Engine files Mac",
      "Workshop wallpaper Mac",
      "scene pkg Mac",
      "video wallpaper import",
    ],
    sections: [
      {
        type: "p",
        text: "If you already have an **MP4, MOV or M4V** that you made or have permission to use, you can try it as a private wallpaper in MacWall. A Wallpaper Engine scene package, web project or Steam Workshop link cannot be opened that way. The first thing to identify is what actually makes the picture move.",
      },
      {
        type: "h2",
        text: "Start with the source, even if the preview moves",
      },
      {
        type: "p",
        text: "Imagine a scene of a rainy city with a clock in the sky. The preview shows drops sliding down the window. The creator could have filmed those drops, drawn them with a shader that reacts to a mouse, or built the entire scene in a web page. The preview looks much the same in each case. A Mac video player can reproduce only the frames already saved into a movie.",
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
        text: "What survives the move?",
      },
      {
        type: "p",
        text: "A video can carry the artist’s camera movement, lighting and particles as they appeared during the render. A clock baked into the image will keep returning to the same time. A mouse trail will repeat the same path. If the original changed with the song, choose a background you like on its own and add a [music effect that listens to your Mac](/blog/audio-reactive-wallpaper-mac).",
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
          "[Wallpaper Engine on macOS](https://help.wallpaperengine.io/en/functionality/linuxmacos.html)",
          "[Wallpaper Engine export limitations](https://help.wallpaperengine.io/en/functionality/export.html)",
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
          "[Philips Hue Sync options](https://www.philips-hue.com/en-ca/support/article/philips-hue-sync-guide/000020)",
          "[Hue Entertainment areas](https://www.philips-hue.com/en-ca/explore-hue/blog/sync-with-pc)",
          "[WLED compatible software](https://kno.wled.ge/basics/compatible-software/)",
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
    keywords: [
      "choose live wallpaper app Mac",
      "compare Mac wallpaper apps",
      "live wallpaper test Mac",
    ],
    sections: [
      {
        type: "p",
        text: "The most revealing test of a live wallpaper app is to leave your desk. Apply a clip, close your laptop, come back, reconnect your display and see what returns. Before you do that, pick **one thing the app must do**. A beautiful catalog means little if the scene you need is a private video on your drive.",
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
        text: "Check About This Mac first. MacWall supports desktop video starting on macOS 15. Its live Lock Screen needs macOS 26 or later. If a feature depends on a newer system than yours, record that limit before testing anything else. The [Mac app comparison](/compare) gives you a shortlist by platform and features.",
      },
      {
        type: "h2",
        text: "Take four notes during the trial",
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
        ],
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
        text: "A musician may care more about the time between switching tracks and seeing the right cover. Try two songs with different artwork and one local recording with none. See how [MacWall’s music workspace](/blog/macwall-4-music-desktop) handles that handoff. If you mostly want an image that darkens at sunset, try a built-in [dynamic wallpaper](/blog/dynamic-wallpaper-vs-live-wallpaper-mac) first.",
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
    title: "MacWall 4.2 Music Studio and Notch Hub",
    headline: "A Tour of Music Studio and Notch Hub in MacWall 4.2",
    description:
      "Try MacWall 4.2 with a single song. Set up a record sleeve, time a lyric, choose an Edge Glow effect and use the updated Notch Hub controls.",
    excerpt:
      "A one-song tour through the new Music Studio, Lyrics Editor and Notch Hub in releases 4.2.0 and 4.2.1.",
    category: "features",
    publishedAt: "2026-12-15",
    keywords: [
      "MacWall 4.2",
      "MacWall Music Studio",
      "MacWall Notch Hub",
      "Lyrics Editor Mac",
    ],
    sections: [
      {
        type: "p",
        text: "MacWall 4.2 brings the song, its words and the effects that follow it together in **Music Studio**. Version 4.2.1 updates the Notch Hub, including what you can do when playback stops. To try the changes, pick a track with a quiet opening, a clear first line and a chorus you recognize. Leave your existing wallpaper in place for the first pass.",
      },
      {
        type: "h2",
        text: "Start with the track you can hear",
      },
      {
        type: "p",
        text: "Open Music Studio in the MacWall sidebar. Look at Now Playing before you switch on any effects. Check the artist, the title and the art. If you hear a song from one player and see a different one, [check the music source](/blog/music-sources-mac) first. Every surface will be easier to judge once the same song is driving it.",
      },
      {
        type: "p",
        text: "Open **Settings → Desktop Stage** and try Sleeve. A square cover works particularly well when you want the artwork to anchor one side of a wide display. Switch to Turntable and play the chorus again. The rotating record gives the screen its own motion. If you find yourself watching the record instead of working, keep Sleeve and put the playback controls up by the camera.",
      },
      {
        type: "h2",
        text: "Let one surface do most of the work",
      },
      {
        type: "p",
        text: "The Surfaces view collects the places where the song can appear. Begin with one. The following combinations each solve a different problem.",
      },
      {
        type: "table",
        columns: ["At your desk", "Start with", "Try next"],
        rows: [
          [
            "Reading a long document",
            "Notch Hub player",
            "Open the hub to skip a track",
          ],
          [
            "Practicing your own song",
            "Floating lyrics",
            "Correct a line in the editor",
          ],
          [
            "Playing an album across the room",
            "Desktop artwork",
            "Try one Edge Glow effect",
          ],
        ],
      },
      {
        type: "p",
        text: "In Visualizer, compare Glow, Comet, Spectrum and Aurora against the same passage. Edge Glow picks up colors from the album. If a second display is showing a presentation, keep the effect on your personal screen. For a closer look at how each treatment responds, see [the music visualizer walkthrough](/blog/music-visualizer-mac).",
      },
      {
        type: "h2",
        text: "Correct a line in your own recording",
      },
      {
        type: "p",
        text: "Choose **Music → Edit Lyrics** for a track you made. Type two short phrases, start the recording and mark when each phrase begins. Play back from a few seconds before the second phrase. If the text changes too early, correct that mark before adding more words. The [LRC guide](/blog/create-lrc-file-mac) includes a timed example you can compare against your export.",
      },
      {
        type: "h2",
        text: "Try the controls after the song ends",
      },
      {
        type: "p",
        text: "In 4.2.1 the player stays available when nothing is playing. Right-click the notch for track controls or Keep Mac Awake. The latter can run for a timed interval, useful during rehearsal when your hands are busy. On an external screen, try the [floating pill](/blog/macbook-notch-external-monitor). Change its open width in **Settings → Notch Hub → Size and curves** if longer titles feel cramped.",
      },
      {
        type: "p",
        text: "The full [release history](/changelog) separates the Studio changes in 4.2.0 from the Hub refinements in 4.2.1. Keep the setup that helped you finish the song. You can revisit the rest on the next listen.",
      },
      {
        type: "h2",
        text: "Sources",
      },
      {
        type: "ul",
        items: [
          "[MacWall 4.2.0 and 4.2.1 release notes](https://macwall.app/changelog)",
          "[MacWall menu bar controls](https://macwall.app/docs/menu-bar-controls)",
        ],
      },
    ],
    faq: [
      {
        question: "Where can I check which release I have?",
        answer:
          "Open Settings → About in MacWall. Check Now looks for a newer version.",
      },
      {
        question: "Can I try this without changing my entire desktop?",
        answer:
          "Yes. Begin with the Notch Hub player or a floating lyric window and leave the desktop artwork surface off.",
      },
    ],
  },
]
