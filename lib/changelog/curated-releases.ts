import type { ChangelogRelease } from "@/lib/changelog/types"

/**
 * The Mac releases before 3.0, written for people using MacWall: what changed
 * in the app, in plain words. 3.0 and later come from the app's own release
 * notes (R2 `releases/changelog.json`, the same file the app shows). Never
 * add website changes, prices, offers, checkout or how anything works inside
 * (`scripts/generate-changelog.mjs` fails the build on those words).
 */
export const curatedChangelogReleases: readonly ChangelogRelease[] = [
  {
    id: "v2.9",
    version: "2.9",
    build: 1,
    date: "2026-07-24T09:35:56.000Z",
    sections: [
      {
        kind: "highlights",
        items: [
          "A major stability update with fixes across the board.",
          "MacWall Assist: live support chat inside the app.",
        ],
      },
      {
        kind: "features",
        items: [
          "Open wallpapers from macwall.app links directly in MacWall.",
          "Settings redesigned with a native sidebar.",
          "Release notes show in the app when an update is available.",
          "A command palette to jump anywhere (⌘K).",
        ],
      },
      {
        kind: "improvements",
        items: [
          "A refreshed app icon.",
          "Simpler Settings rows and window layout.",
          "Live Support can share images in conversations.",
        ],
      },
      {
        kind: "fixes",
        items: [
          "Live Support hands a chat to a person more smoothly.",
        ],
      },
    ],
  },
  {
    id: "v2.8",
    version: "2.8",
    date: "2026-07-20T17:18:40.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Faster wallpaper browsing.",
          "Smoother video wallpaper playback.",
        ],
      },
    ],
  },
  {
    id: "v2.7",
    version: "2.7",
    date: "2026-07-13T14:49:39.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "Three plans: Free, Pro and Pro+.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "Faster wallpaper management and catalog.",
          "Every paid plan is a one-time purchase, with no subscription.",
        ],
      },
    ],
  },
  {
    id: "v2.6",
    version: "2.6",
    date: "2026-07-04T15:14:32.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "Pro covers one Mac; Pro+ covers several.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "Setup picks up where you left off after a relaunch.",
          "Smoother setup video playback.",
          "Pro Max is now called Pro+.",
        ],
      },
    ],
  },
  {
    id: "v2.5",
    version: "2.5",
    date: "2026-06-28T18:09:23.000Z",
    sections: [
      {
        kind: "highlights",
        items: [
          "Support chat inside the app, with image attachments.",
        ],
      },
      {
        kind: "features",
        items: [
          "Send feedback and report a wallpaper problem from inside MacWall.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "Clearer first-launch setup, and clearer progress while a wallpaper is set.",
          "Wallpapers keep playing reliably after sleep and wake.",
          "The menu bar preview stays in sync with your wallpaper.",
          "App updates show in the title bar.",
          "License keys arrive faster after you buy.",
        ],
      },
      {
        kind: "fixes",
        items: [
          "More reliable wallpapers when setting them and after a restart.",
        ],
      },
    ],
  },
  {
    id: "v2.4",
    version: "2.4",
    date: "2026-06-26T05:56:20.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "Smoother wallpaper setting and caching.",
          "Submit your own wallpapers to the MacWall catalog.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "A richer browse grid and type.",
          "Faster caching for wallpapers and thumbnails.",
          "Wallpaper videos load faster.",
          "Ready for macOS 26 Tahoe.",
        ],
      },
      {
        kind: "fixes",
        items: [
          "Live wallpapers no longer freeze or leave a black desktop after sleep.",
          "Wallpapers stay in sync with System Settings.",
          "Fewer black flashes when switching wallpapers.",
        ],
      },
    ],
  },
  {
    id: "v2.3",
    version: "2.3",
    date: "2026-06-14T18:58:51.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Better Lock Screen wallpaper support on the latest macOS.",
        ],
      },
    ],
  },
  {
    id: "v2.2",
    version: "2.2",
    date: "2026-06-13T12:24:30.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Better playback sync and pausing.",
          "Clearer video controls and tooltips.",
        ],
      },
    ],
  },
  {
    id: "v2.1",
    version: "2.1",
    date: "2026-06-12T19:06:44.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "More reliable trial and license storage.",
          "Previews load faster with sharper thumbnails.",
        ],
      },
    ],
  },
  {
    id: "v2.0",
    version: "2.0",
    date: "2026-06-10T17:37:53.000Z",
    sections: [
      {
        kind: "highlights",
        items: [
          "Buy and activate Pro right inside MacWall.",
        ],
      },
    ],
  },
  {
    id: "v1.9",
    version: "1.9",
    date: "2026-06-08T15:42:38.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "A free tier with curated wallpapers.",
          "A 24-hour Pro trial to explore the full catalog.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "A redesigned first-launch setup.",
        ],
      },
    ],
  },
  {
    id: "v1.6",
    version: "1.6",
    date: "2026-06-07T04:20:50.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "A menu bar popover to preview and control wallpapers.",
          "Lock Screen wallpapers.",
          "Wallpaper sound works with several displays.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "Wallpapers pause on low battery.",
          "Better playback sync across displays.",
          "Pick which screen gets the wallpaper.",
        ],
      },
    ],
  },
  {
    id: "v1.4",
    version: "1.4",
    date: "2026-06-05T06:55:29.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "Community wallpaper uploads.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "Smoother video playback and lower memory use.",
          "A custom window and cleaner layout.",
          "Optional 120 FPS playback on supported displays.",
          "A factory reset option in Settings.",
        ],
      },
    ],
  },
  {
    id: "v1.3",
    version: "1.3",
    date: "2026-06-04T23:31:35.000Z",
    sections: [
      {
        kind: "highlights",
        items: [
          "MacWall launches on macOS with live 4K wallpapers.",
        ],
      },
      {
        kind: "features",
        items: [
          "A first-launch walkthrough.",
          "A built-in updater for one-click updates.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "Video quality and frame rate controls in Settings.",
          "Wallpapers are kept on your Mac for faster replay.",
          "Transitions when switching wallpapers.",
        ],
      },
    ],
  },
] as const

export const CHANGELOG_TOTAL_PUBLIC_ENTRIES = curatedChangelogReleases.reduce(
  (sum, release) =>
    sum +
    release.sections.reduce(
      (sectionSum, section) => sectionSum + section.items.length,
      0
    ),
  0
)
