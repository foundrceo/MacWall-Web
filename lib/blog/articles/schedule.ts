import { blogSources } from "@/lib/blog/sources"
import { sourcesBlocks } from "@/lib/content/sources"
import type { BlogArticleInput } from "@/lib/content/types"
import { macwallRotation } from "@/lib/macwall-site"

export const scheduleArticles: BlogArticleInput[] = [
  {
    slug: "schedule-wallpaper-mac",
    pathname: "/blog/schedule-wallpaper-mac",
    title: "How to Schedule Mac Wallpapers by Time of Day",
    headline: "How to Change Your Mac Wallpaper at Specific Times",
    description:
      "Schedule a morning, afternoon and night wallpaper on your Mac. Set exact times for live backgrounds, rotate saved clips or let macOS follow daylight.",
    excerpt:
      "Set a bright morning scene and a darker one for the evening, then check what happens when your Mac sleeps through a change.",
    category: "guides",
    publishedAt: "2026-12-15",
    updatedAt: "2026-12-26",
    keywords: [
      "schedule wallpaper Mac",
      "change Mac wallpaper at specific times",
      "automatic wallpaper changer Mac",
      "rotate live wallpapers",
      "Mac day and night wallpaper",
    ],
    sections: [
      {
        type: "p",
        text: "To switch your Mac wallpaper at an exact time every day, open **Playlists** in MacWall. Click a thumbnail to pick a wallpaper, click its time to set the start, then turn on **Change on schedule**. Each scene stays in place until the next scheduled change. You can set up to eight times, and they repeat every day.",
      },
      {
        type: "h2",
        text: "Which kind of automatic change do you want?",
        id: "options",
      },
      {
        type: "table",
        columns: [
          "What you want",
          "Where to set it",
          "What decides the change",
        ],
        rows: [
          [
            "A landscape that darkens at sunset",
            "System Settings → Wallpaper → Dynamic Wallpapers",
            "The design follows daylight or your appearance settings.",
          ],
          [
            "A rotation of your own photos",
            "System Settings → Wallpaper → Your Photos",
            "Choose the shuffle interval macOS offers for your collection.",
          ],
          [
            "A new video every 30 minutes",
            "MacWall → Settings → Wallpaper → Change wallpaper automatically → Shuffle",
            "Time elapsed since the last wallpaper change.",
          ],
          [
            "A specific clip every day at 6 pm",
            "MacWall → Playlists",
            "The local clock on your Mac.",
          ],
        ],
      },
      {
        type: "p",
        text: "If you want the same view in different light, start with a [dynamic wallpaper](/blog/dynamic-wallpaper-vs-live-wallpaper-mac). A playlist makes sense when the scene itself should change, like switching from a sunny forest to rain on a window when your workday ends.",
      },
      { type: "h2", text: "Build a four-scene day", id: "playlist" },
      {
        type: "ol",
        items: [
          "[Install MacWall](/download) on macOS 15 or later. Setting wallpapers is included in the free 24-hour trial and requires Pro afterward.",
          "Open **Playlists** with Command-6. Start with the four existing times. Click each thumbnail to choose a wallpaper. You can also [add your own clips](/docs/import-your-own-videos) to the Library first.",
          "Click a time to change it and choose **Save**. To add a fifth scene, click **+**, choose a wallpaper, then use **Pick a Time** and **Add Time**.",
          "Check that **Change on schedule** is on. Keep MacWall running so it can make the next change. A video can keep playing in System Wallpaper mode after you quit, but the app runs the schedule.",
        ],
      },
      {
        type: "table",
        caption: "The four default times with example scenes you can choose.",
        columns: ["Start", "Scene", "Why it works"],
        rows: [
          [
            "7 am",
            "[Forest](/wallpapers/collections/forest)",
            "Soft greens behind the first windows you open.",
          ],
          [
            "Noon",
            "[Ocean](/wallpapers/collections/ocean)",
            "A bright horizon that stays clear of the Dock.",
          ],
          [
            "6 pm",
            "[Sunset](/wallpapers/collections/sunset)",
            "A warmer scene at the end of the workday.",
          ],
          [
            "10 pm",
            "[Moon](/wallpapers/collections/moon)",
            "A dark background that lasts until morning.",
          ],
        ],
      },
      {
        type: "h2",
        text: "Test the schedule without waiting until tonight",
        id: "test",
      },
      {
        type: "p",
        text: "Choose two scenes you can tell apart at a glance. Move the next change to a couple of minutes from now, let the wallpaper finish downloading and leave the desktop visible. When the picture changes, put the time back. If you choose another wallpaper by hand at 3 pm, it stays until the next scheduled time, 6 pm in the example above.",
      },
      {
        type: "p",
        text: "If the Mac sleeps from 5 pm to 11 pm, MacWall checks the current time on wake and goes straight to the night scene. A time with no wallpaper assigned is skipped. If a catalog file is missing and the Mac is offline, MacWall retries after five minutes. Before a trip, let each download finish while you are connected.",
      },
      { type: "h2", text: "Rotate saved wallpapers instead", id: "shuffle" },
      {
        type: "p",
        text: `In MacWall’s **Settings → Wallpaper**, set **Change wallpaper automatically** to **Shuffle** and pick an interval of ${macwallRotation.intervals}. Only one of the two runs at a time, so choose **Playlists** again to go back to your set times. The [wallpaper slideshow guide](/blog/wallpaper-slideshow-mac) covers photo folders, favorites and the order.`,
      },
      ...sourcesBlocks([
        blogSources.appleWallpaperSettings,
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
        question: "Why does my Mac wallpaper keep changing by itself?",
        answer:
          "Open System Settings → Wallpaper first. Shuffle Aerials, a photo folder set to shuffle and a Dynamic Wallpaper all change on their own. Pick a single still picture to stop it. If you use MacWall, also check Settings → Wallpaper → Change wallpaper automatically.",
      },
      {
        question: "Can I schedule a different playlist for each monitor?",
        answer:
          "MacWall applies each scheduled change across all displays. Turn automatic changes off before [setting a different wallpaper on each monitor](/blog/multi-monitor-wallpaper-mac).",
      },
      {
        question: "Do I need a midnight entry for my night wallpaper?",
        answer:
          "No. The last assigned wallpaper carries over past midnight until the first assigned time of the next day.",
      },
      {
        question: "Why did the scene change but the video stayed still?",
        answer:
          "Check Settings → Battery. Pause on battery can hold a still frame while unplugged. Also check whether Wallpaper moves is set to Only when locked in Lock Screen settings.",
      },
    ],
  },
]
