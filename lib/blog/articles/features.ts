import type { BlogArticleInput } from "@/lib/content/types"
import { macwallMinimumMacOSVersion } from "@/lib/macwall-site"

export const featureArticles: BlogArticleInput[] = [
  {
    slug: "multi-monitor-wallpaper-mac",
    pathname: "/blog/multi-monitor-wallpaper-mac",
    title: "Dual Monitor Wallpaper on Mac: One per Screen",
    headline: "Dual Monitor Wallpaper on Mac",
    description:
      "Put a different live wallpaper on each monitor on a Mac, split one image across two screens, or use one wallpaper everywhere. Sizes and display limits included.",
    excerpt:
      "What macOS documents for multiple displays, how to span an image, and live wallpapers per display with MacWall.",
    category: "features",
    publishedAt: "2026-07-13",
    updatedAt: "2026-12-26",
    keywords: [
      "dual monitor wallpaper",
      "dual monitor wallpaper mac",
      "multi monitor wallpaper mac",
      "different wallpaper on each monitor mac",
      "ultrawide wallpaper mac",
      "dual monitor live wallpaper macos",
    ],
    sections: [
      {
        type: "p",
        text: "**To put a different live wallpaper on each monitor of a Mac, open a wallpaper in MacWall, click the arrow next to Set Wallpaper and pick the display; to use one wallpaper on every display with Apple's own settings, turn on Show on all Spaces in System Settings > Wallpaper.** Apple's help pages document that second option, but they do not spell out steps for a different still picture on each display.",
      },
      { type: "h2", text: "What Apple documents for multiple displays" },
      {
        type: "p",
        text: "Apple's Wallpaper settings page for macOS Tahoe 26 and macOS 27 says that if you added desktop spaces or connected more than one display, you can turn on **Show on all Spaces** to use the same wallpaper on every space and display. On macOS Sonoma, the Screen Saver settings had a matching **Show on all Spaces** switch for the screen saver.",
      },
      {
        type: "p",
        text: "For a different still picture on each display, open System Settings > Wallpaper with every display connected and look at what your version of macOS offers.",
      },
      {
        type: "h2",
        text: "A different live wallpaper on each display with MacWall",
      },
      {
        type: "p",
        text: `[MacWall](/download) plays video wallpapers on every connected display, either the same loop everywhere or a different one per screen. It runs on Apple silicon and Intel Macs with ${macwallMinimumMacOSVersion} or later, and multi-display playback is listed among the Pro features on the [pricing page](/pricing).`,
      },
      {
        type: "ol",
        items: [
          "[Download MacWall](/download), install it, and start the free 24-hour trial.",
          "Connect your displays.",
          "To use one loop everywhere, open a wallpaper and click **Set Wallpaper**, or choose **All Displays** from the menu beside it.",
          "For a different loop on each screen, open a wallpaper, click the arrow next to **Set Wallpaper** and pick a display by name. Repeat with another wallpaper for the next display.",
        ],
      },
      {
        type: "ul",
        items: [
          "**Assignments stick.** If you disconnect a display, MacWall keeps its wallpaper, and it returns when you reconnect. If a screen stays black after sleep instead, try [these fixes](/blog/wallpaper-black-after-sleep-mac).",
          "**Pausing is per display.** While MacWall is open, when a full-screen app covers one screen, that screen's wallpaper pauses while the others keep playing.",
          "**Ultrawide and portrait screens.** Start with the [ultrawide wallpapers](/wallpapers/display/ultrawide). For a vertical display a dedicated portrait loop looks better than a cropped landscape one.",
          "**Menu bar control.** Pause, resume or switch wallpapers from the menu bar without opening the main window.",
        ],
      },
      {
        type: "p",
        text: "The full walkthrough is in [set a live wallpaper](/docs/set-a-live-wallpaper), and [how to set a live wallpaper on Mac](/blog/how-to-set-live-wallpaper-mac) covers the first-run steps.",
      },
      { type: "h2", text: "Same loop or different loops: what it costs" },
      {
        type: "p",
        text: "On a multi-display desk the main cost of a live wallpaper is decoding video, so the choice between one loop and several matters more than the number of screens.",
      },
      {
        type: "table",
        columns: ["Setup", "Decode work", "Good for"],
        rows: [
          [
            "Same loop on every display",
            "With System Wallpaper playback, decoded once and drawn on each display. With MacWall App, each display has its own player",
            "Laptops driving external screens",
          ],
          [
            "A different loop per display",
            "Decoded once per unique video (three 4K loops means three times the work)",
            "Desk Macs on power",
          ],
          [
            "Mixed resolutions",
            "Encode for the largest panel and let the smaller ones scale down",
            "A MacBook next to a 5K display",
          ],
        ],
        caption: "From MacWall's resolution and display guidance.",
      },
      {
        type: "p",
        text: "MacWall does not publish a fixed CPU or battery figure, because the result depends on the Mac, the video, and the number of displays. [Performance and battery](/docs/performance-and-battery) shows how to check MacWall's CPU use in Activity Monitor, and [wallpaper resolution and displays](/blog/macbook-wallpaper-size#resolution-and-displays) explains the trade-offs in more depth.",
      },
      { type: "h2", text: "Span one still image across two screens" },
      {
        type: "p",
        text: "Apple's pages do not describe an option to stretch one picture across two displays, so the picture has to be cut into one piece per display. The [dual monitor splitter](/tools/dual-monitor-wallpaper) does the cutting in your browser:",
      },
      {
        type: "ol",
        items: [
          "Start with a wide image. Two Studio Displays side by side need 10240 × 2880 pixels to stay sharp.",
          "Pick your displays in the splitter and frame the picture across them. Add a gap if you want it to carry on behind the bezels.",
          "Download one image per display, each at that display's native resolution.",
          "Open System Settings > Wallpaper with both displays connected and look for a way to choose the display each piece goes to. Apple's guide doesn't describe this step, so what you see depends on your version of macOS.",
        ],
      },
      {
        type: "p",
        text: "The two displays don't have to match. The splitter measures each piece in inches, so a horizon stays level from a MacBook Pro (254 ppi) to a Studio Display (218 ppi). If you cut the picture by pixels alone, the same scene shows at two different sizes and jumps at the seam.",
      },
      {
        type: "p",
        text: "For separate backgrounds, leave [automatic wallpaper changes](/blog/schedule-wallpaper-mac) off. They apply to all displays. You can also [put Notch Hub on an external monitor](/blog/macbook-notch-external-monitor).",
      },
      { type: "h2", text: "Wallpaper sizes for common Apple display pairs" },
      {
        type: "table",
        columns: ["Pair", "Each display", "Side-by-side canvas"],
        rows: [
          ["Two Studio Displays", "5120 × 2880", "10240 × 2880"],
          [
            "Studio Display XDR and Studio Display",
            "5120 × 2880",
            "10240 × 2880",
          ],
          ["Two Pro Display XDRs", "6016 × 3384", "12032 × 3384"],
          [
            "MacBook Pro 14-inch and Studio Display",
            "3024 × 1964 (3024 × 1986 with PROLED XDR) and 5120 × 2880",
            "Size each display separately",
          ],
          [
            "MacBook Air 13-inch (M4 or M5) and Studio Display",
            "2560 × 1664 and 5120 × 2880",
            "Size each display separately",
          ],
        ],
        caption:
          "Native resolutions from Apple tech specs; canvas widths are the two widths added together.",
      },
      {
        type: "p",
        text: "Every other Mac is listed in [MacBook wallpaper size](/blog/macbook-wallpaper-size). For a third-party monitor, use the native resolution from its maker's spec sheet, or check it with the [screen resolution checker](/tools/screen-resolution).",
      },
      { type: "h2", text: "How many displays your Mac can drive" },
      {
        type: "p",
        text: "Apple's tech specs list these limits for external displays:",
      },
      {
        type: "table",
        columns: ["Mac", "External displays (Apple specs)"],
        rows: [
          [
            "MacBook Air (M5)",
            "Two at up to 6K 60Hz or 4K 144Hz, or one at up to 8K 60Hz, 5K 120Hz, or 4K 240Hz",
          ],
          ["MacBook Air (13-inch, M4, 2025)", "Up to two at up to 6K 60Hz"],
          ["MacBook Air (M1, 2020)", "One at up to 6K 60Hz"],
          ["MacBook Pro (M6)", "Up to two"],
          ["MacBook Pro (14-inch, M5)", "Up to two"],
          ["MacBook Pro (M5 Pro, including PROLED XDR)", "Up to three"],
          ["MacBook Pro (M5 Max, including PROLED XDR)", "Up to four"],
          ["MacBook Pro (13-inch, M2, 2022)", "One at up to 6K 60Hz"],
        ],
        caption:
          "Source: Apple tech specs and Apple Support, accessed 26 December 2026.",
      },
      { type: "h2", text: "Tips for a calmer multi-display desk" },
      {
        type: "ul",
        items: [
          "Put a slow loop such as [rain](/wallpapers/collections/rain) or [ocean](/wallpapers/collections/ocean) on the screen you work on.",
          "Save bolder motion, such as [cyberpunk](/wallpapers/collections/cyberpunk) or [JDM cars](/wallpapers/collections/jdm), for a secondary screen.",
          "Match each loop's resolution to its display, so you are not decoding pixels you never see.",
          "On battery, use one loop on every display. With System Wallpaper playback it is decoded only once.",
        ],
      },
      {
        type: "p",
        text: "To compare MacWall with other Mac wallpaper apps that offer per-display wallpapers, see the [comparison hub](/compare). The basics of changing a still wallpaper are in [how to change wallpaper on Mac](/blog/how-to-set-live-wallpaper-mac#change-wallpaper).",
      },
      { type: "h2", text: "Sources" },
      {
        type: "ul",
        items: [
          "[Wallpaper settings on Mac (macOS 27)](https://support.apple.com/guide/mac-help/mchlp1103/mac), Apple Support, accessed 26 December 2026",
          "[Wallpaper settings on Mac (macOS Tahoe 26)](https://support.apple.com/guide/mac-help/mchlp1103/26/mac/26), Apple Support, accessed 26 December 2026",
          "[Change Screen Saver settings on Mac (macOS Sonoma 14)](https://support.apple.com/guide/mac-help/mchlp1227/14.0/mac/14.0), Apple Support, accessed 26 December 2026",
          "[MacBook Air (13-inch and 15-inch, M5) tech specs](https://www.apple.com/macbook-air/specs/), Apple, accessed 26 December 2026",
          "[MacBook Air (13-inch, M4, 2025) tech specs](https://support.apple.com/en-us/122209), Apple Support, accessed 26 December 2026",
          "[MacBook Air (M1, 2020) tech specs](https://support.apple.com/en-us/111883), Apple Support, accessed 26 December 2026",
          "[MacBook Pro (Liquid Retina XDR; M6, M5 Pro and M5 Max) tech specs](https://www.apple.com/macbook-pro/liquid-retina-xdr-display/specs/), Apple, accessed 26 December 2026",
          "[MacBook Pro (PROLED XDR; M5 Pro and M5 Max) tech specs](https://www.apple.com/macbook-pro/proled-xdr-display/specs/), Apple, accessed 26 December 2026",
          "[MacBook Pro (14-inch, M5) tech specs](https://support.apple.com/en-us/125405), Apple Support, accessed 26 December 2026",
          "[MacBook Pro (13-inch, M2, 2022) tech specs](https://support.apple.com/en-us/111869), Apple Support, accessed 26 December 2026",
          "[Studio Display tech specs](https://www.apple.com/studio-display/specs/), Apple, accessed 26 December 2026",
          "[Studio Display XDR tech specs](https://www.apple.com/studio-display-xdr/specs/), Apple, accessed 26 December 2026",
          "[Pro Display XDR tech specs](https://support.apple.com/en-us/111892), Apple Support, accessed 26 December 2026",
        ],
      },
    ],
    faq: [
      {
        question: "Can a Mac show a different wallpaper on each monitor?",
        answer:
          "With MacWall, yes: open a wallpaper, click the arrow next to Set Wallpaper and pick a display, and each screen keeps its own loop. Apple's help pages document Show on all Spaces for using one wallpaper everywhere, but they do not give steps for a different picture per display.",
      },
      {
        question: "How do I use the same wallpaper on every display?",
        answer:
          "Turn on Show on all Spaces in System Settings > Wallpaper. Apple says this uses the same wallpaper on every desktop space and every connected display.",
      },
      {
        question:
          "How do I stretch one wallpaper across two monitors on a Mac?",
        answer:
          "Cut a wide image into one piece per display with the [dual monitor splitter](/tools/dual-monitor-wallpaper), then set each piece on its own display if your version of macOS offers that in Wallpaper settings. It matches the pieces by physical size, so a MacBook and an external monitor can share one picture.",
      },
      {
        question:
          "Do live wallpapers on two monitors use double the resources?",
        answer:
          "With two different loops, yes: each one is decoded separately. With the same loop on both, System Wallpaper playback decodes it once, while MacWall App runs a player per display.",
      },
      {
        question: "What happens to the wallpaper when I unplug a display?",
        answer:
          "MacWall keeps that display's assignment, so its wallpaper comes back when you reconnect it.",
      },
    ],
  },
]
