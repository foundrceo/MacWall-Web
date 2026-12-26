import { sourcesBlocks, type PageSource } from "@/lib/content/sources"
import type { BlogArticleInput, ContentBlock } from "@/lib/content/types"

const publishedAt = "2026-12-15"
const collections: PageSource = {
  name: "Live wallpaper collections for Mac",
  publisher: "MacWall",
  url: "https://macwall.app/wallpapers/collections",
  accessed: publishedAt,
}
const gallery: PageSource = {
  name: "Live wallpapers for Mac and MacBook",
  publisher: "MacWall",
  url: "https://macwall.app/wallpapers",
  accessed: publishedAt,
}
const bamboo =
  "/wallpaper/nature/zen-bamboo-forest-path-b8b6c772-df82-4cca-bf5e-bbfd557b17d0"
const petals =
  "/wallpaper/nature/rainy-petal-road-61b61ea1-f67d-4c17-9dc0-b80db1b65256"
const highway =
  "/wallpaper/dark/night-city-highway-914f49ea-7e0d-4f4c-8503-4b5b21aadae5"

const p = (text: string): ContentBlock => ({ type: "p", text })
const h2 = (text: string): ContentBlock => ({ type: "h2", text })
const steps = (...items: string[]): ContentBlock => ({ type: "ol", items })
const table = (columns: string[], rows: string[][]): ContentBlock => ({
  type: "table",
  columns,
  rows,
})

export const discoveryArticles: BlogArticleInput[] = [
  {
    slug: "macos-27-wallpaper-ideas",
    pathname: "/blog/macos-27-wallpaper-ideas",
    title: "Six macOS 27 Wallpaper Ideas for a Working Mac",
    headline: "Six Wallpaper Ideas for Your macOS 27 Golden Gate Desktop",
    description:
      "Pick a wallpaper for writing, coding, video calls or a two-screen desk. Try six arrangements on macOS 27 with matching MacWall collections.",
    excerpt:
      "The strip beside your editor matters more than the part of the picture hidden under it. Start with the space you actually see.",
    category: "wallpapers",
    publishedAt,
    updatedAt: "2026-12-26",
    keywords: [
      "macOS 27 wallpaper ideas",
      "Golden Gate desktop backgrounds",
      "wallpapers for coding Mac",
      "Mac desk wallpaper pairings",
    ],
    sections: [
      p(
        "**Open the window you spend the most time in, then choose a wallpaper for the part of the screen you can still see.** On a MacBook with a writing app in the middle, that might be two narrow strips. On a second monitor, you may have room for an entire shoreline. For Apple’s own pictures, see [the wallpapers built into macOS 27](/blog/macos-wallpapers#macos-27). To make the Lock Screen move too, follow [the macOS 27 Lock Screen guide](/blog/macos-27-lock-screen-live-wallpaper)."
      ),
      p(
        "For a built-in reference, open **System Settings → Wallpaper** in macOS 27 Golden Gate and try a Dynamic Wallpaper. Leave your normal windows open. For each of the following ideas, use a MacWall collection to compare a moving background with the built-in one. You can [set a live wallpaper](/blog/how-to-set-live-wallpaper-mac) once you have a favorite."
      ),
      h2("1. Frame a page with a bamboo grove"),
      p(
        "Try a [forest loop](/wallpapers/collections/forest) behind a centered document. Look for trunks running vertically along the sides. They continue the edges of a page even when the path disappears underneath it. If leaves cross a bright patch every few seconds, check whether you keep glancing at the movement while reading."
      ),
      h2("2. Put a night sky above a code editor"),
      p(
        "In the [moon collection](/wallpapers/collections/moon), choose a scene with the moon away from the clock and menu bar items. Stretch your editor across its usual area and open a menu. If a bright disc sits behind a status icon, try a scene with a lower horizon or [adjust the menu bar contrast](/blog/menu-bar-wallpaper-contrast-mac)."
      ),
      h2("3. Leave a clear corner for incoming files"),
      p(
        "Start with [ocean scenes](/wallpapers/collections/ocean) and find an open stretch of water on the side where screenshots land. Put a file with a long name there. Watch the foam pass underneath the label. If the name becomes hard to read at the crest of each wave, choose calm water or move the file."
      ),
      h2("4. Build a pair for two monitors"),
      p(
        "Pair a [mountain skyline](/wallpapers/collections/mountain) on the main display with a [sunset](/wallpapers/collections/sunset) on the side. Match the horizon height by eye from your seat. Two separate images can line up even when one display is taller. Follow the [multi-monitor guide](/blog/multi-monitor-wallpaper-mac) to assign them separately."
      ),
      h2("5. Keep a quiet backdrop ready for calls"),
      p(
        "Look through [rain scenes](/wallpapers/collections/rain) for a window with a steady light level. Minimize the window you intend to share and check the full desktop that appears behind it. Fine rain may feel gentler than a passing train. If you present often, keep this choice in your [wallpaper favorites](/blog/organize-wallpaper-favorites-mac)."
      ),
      h2("6. Match a late shift to the lamp on your desk"),
      p(
        "Browse the [lofi collection](/wallpapers/collections/lofi) for a lamp or window near the side of your real light source. A warm patch there can make the picture feel like an extension of the room. Compare two scenes using [their measured colors](/blog/find-wallpapers-by-color-mac), then try the same setup with the lamp off."
      ),
      p(
        "If one scene loses its detail when it fills your screen, [check the original resolution](/blog/blurry-wallpaper-mac) before replacing it."
      ),
      ...sourcesBlocks([
        collections,
        {
          name: "Customize the wallpaper on your Mac",
          url: "https://support.apple.com/guide/mac-help/choose-your-desktop-picture-mchlp3013/mac",
          publisher: "Apple Support",
          accessed: publishedAt,
        },
      ]),
    ],
    faq: [
      {
        question: "Which idea works with a vertical monitor?",
        answer:
          "Try a forest with tall trees or rainfall. Preview the center of a wide clip carefully. A narrow portrait crop can remove most of the action at the edges.",
      },
      {
        question: "Can the wallpaper change when my workday ends?",
        answer:
          "Yes. Use a MacWall playlist with one time for the work scene and another for the evening. Assign a start time to each scene and enable Change on schedule.",
      },
    ],
  },
  {
    slug: "find-wallpapers-by-color-mac",
    pathname: "/blog/find-wallpapers-by-color-mac",
    title: "How to Find Mac Wallpapers by Color",
    headline: "Find a Mac Wallpaper by Color and Check Its Palette",
    description:
      "Browse wallpaper collections by hue, read the hex values under Tech specs and match a pair of backgrounds using three real MacWall poster palettes.",
    excerpt:
      "Rainy Petal Road has a near-black base and deep blue in the shadows. Learn what a poster palette tells you before you play the loop.",
    category: "wallpapers",
    publishedAt,
    updatedAt: "2026-12-26",
    keywords: [
      "find Mac wallpapers by color",
      "wallpaper hex codes",
      "blue and green Mac desktop",
      "wallpaper color palette",
    ],
    sections: [
      p(
        "**In the [wallpaper gallery](/wallpapers), open [Collections](/wallpapers/collections), choose a color and open a wallpaper. Its swatches are under Tech specs, in the Colours row.** Each swatch shows a name and a six-digit hex value. Click a linked swatch to see more wallpapers in that color."
      ),
      p(
        "If you have a particular shade in mind, start with its broader family. Try [teal](/wallpapers/collections/teal) for blue-green water, [blue](/wallpapers/collections/blue) for a city at dusk or [green](/wallpapers/collections/green) for deep foliage. For a warm desk, browse [orange](/wallpapers/collections/orange) alongside [red](/wallpapers/collections/red)."
      ),
      h2("Three real palettes from the gallery"),
      p(
        "These swatches come from the still posters used in the gallery. Read across each row to see why three dark backgrounds can feel quite different on the same desk."
      ),
      table(
        ["Wallpaper", "Dark base", "Color to compare", "Pairing idea"],
        [
          [
            "Zen Bamboo Forest Path",
            "#051308",
            "#38693E green",
            "A second forest with lighter leaves",
          ],
          [
            "Rainy Petal Road",
            "#010507",
            "#101D27 deep blue",
            "A blue evening sky or moonlit water",
          ],
          [
            "Night City Highway",
            "#080502",
            "#2B1A0B brown",
            "A room lit by a warm desk lamp",
          ],
        ]
      ),
      p(
        `Open [Zen Bamboo Forest Path](${bamboo}) and [Rainy Petal Road](${petals}) side by side. The first swatch in each is close to black. The later swatches explain why the first feels leafy and the second cooler. Now open [Night City Highway](${highway}). Its dark brown gives you a warmer alternative without a large jump in brightness.`
      ),
      h2("What does the hex value tell you?"),
      p(
        "It is the exact color, ready to paste into a color picker and compare with a desk accessory or another image. Starting from your own photo? The [color palette tool](/tools/color-palette) reads its hex values in your browser."
      ),
      p(
        "A swatch describes a color in the poster. It doesn’t say where the color sits or how much of the picture it fills, so look at the poster too. MacWall groups repeated color names in the visible list, so some wallpapers show fewer than five swatches."
      ),
      h2("Make a short list for your setup"),
      steps(
        "Choose a pair with similar dark bases or a shared accent. The collections use names and tags as well as measured colors, so keep the actual swatches handy.",
        "Watch a complete [gallery preview](/blog/wallpaper-gallery-previews-mac). Check the brightest moment and the part behind your files. A passing light can change the mood even when the poster is dark.",
        "Try the pair at the hour you normally use the desk. Compare the screens with your [ambient lighting](/blog/mac-wallpaper-ambient-lighting) on and off. Save the pair that still looks intentional in both conditions."
      ),
      p(
        "For specific pairings with a code editor, an incoming file or a desk lamp, try these [wallpaper ideas for a working Mac](/blog/macos-27-wallpaper-ideas)."
      ),
      ...sourcesBlocks([
        collections,
        ...[
          ["Zen Bamboo Forest Path", bamboo],
          ["Rainy Petal Road", petals],
          ["Night City Highway", highway],
        ].map(([name, path]) => ({
          name,
          publisher: "MacWall",
          url: "https://macwall.app" + path,
          accessed: publishedAt,
        })),
      ]),
    ],
    faq: [
      {
        question: "Can I search by an exact hex code?",
        answer:
          "Use the broad color collections to narrow the gallery. The hex codes on the wallpaper page let you compare individual results. A pasted hex value is not a dedicated gallery filter.",
      },
      {
        question: "Why does a new wallpaper have no swatches?",
        answer:
          "The site adds measured colors after processing the poster. New uploads can appear before a palette is available. You can still open a preview and browse related themes.",
      },
    ],
  },
  {
    slug: "blurry-wallpaper-mac",
    pathname: "/blog/blurry-wallpaper-mac",
    title: "Why Is My Mac Wallpaper Blurry?",
    headline: "How to Fix a Blurry Wallpaper on a Mac or MacBook",
    description:
      "A blurry or low-quality Mac wallpaper is usually smaller than your screen. Find the size you need, crop a sharper copy, and rule out scaling or battery limits.",
    excerpt:
      "If the menu bar looks sharp but the scene behind it looks soft, check one edge in the original file before changing your display.",
    category: "guides",
    publishedAt,
    updatedAt: "2026-12-26",
    keywords: [
      "blurry wallpaper Mac",
      "why is my macbook wallpaper low quality",
      "wallpaper pixelated MacBook",
      "4K wallpaper looks blurry Mac",
      "MacWall playback resolution",
    ],
    sections: [
      p(
        "**A Mac wallpaper usually looks blurry or low quality because the image is smaller than your screen, so your Mac enlarges it.** Use a picture at least as large as the display: 2560 × 1664 pixels for a 13-inch M4 or M5 MacBook Air, for example. The [wallpaper checker](/tools/wallpaper-checker) tells you whether a file is sharp enough for your Mac. If it isn’t, crop the largest original you have with the [wallpaper resizer](/tools/wallpaper-resizer); every Mac’s size is in the [size guide](/blog/macbook-wallpaper-size). Enlarging a small copy adds no detail."
      ),
      h2("Find the first place the image goes soft"),
      table(
        ["Where you see the blur", "First check"],
        [
          [
            "Only in a browser preview",
            "Open Tech specs and check the listed video resolution.",
          ],
          [
            "In the original photo as well",
            "Look for the original export or camera file.",
          ],
          [
            "Only during camera movement",
            "Pause on a frame with less movement and compare the same edge.",
          ],
          [
            "Only on a larger monitor",
            "Calculate how much the file needs to grow on that display.",
          ],
          [
            "Only after unplugging the Mac",
            "Review Lower quality on battery in MacWall.",
          ],
          [
            "Everywhere, including text and icons",
            "Check the resolution in System Settings → Displays. Apple says a display’s native resolution [might be sharper than a scaled one](https://support.apple.com/en-us/102501).",
          ],
        ]
      ),
      h2("Calculate how far the image stretches"),
      p(
        "Suppose you have a 1920 × 1080 photo and a MacBook Air with a 2560 × 1664 display. To fill the width, the photo needs to grow by 2560 ÷ 1920, about 1.33 times. To fill the height, it needs to grow by 1664 ÷ 1080, about 1.54 times."
      ),
      p(
        "**Fill uses the larger factor.** Your Mac enlarges the entire image by about 54% and trims the excess width. That explains why a photo that looks crisp in a smaller window can lose detail as a background. A 3840 × 2160 original of the same shot can cover this display while shrinking in both directions."
      ),
      p(
        "Run the same calculation with the size of your own display. For catalog videos, the **Fits these Macs** table on a wallpaper page shows when enlargement is needed. A [gallery preview](/blog/wallpaper-gallery-previews-mac) can use a smaller stream to load quickly."
      ),
      h2("Check the two playback limits in MacWall"),
      steps(
        "Open **Settings → Wallpaper → Screen fit**. Compare **Fit** with **Fill**. Fit keeps all the edges and can add bars. Fill removes the bars by cropping. Look at the same roofline or tree in both views.",
        "On macOS 15, open **More options** on the same page and note your current **Quality** and **Resolution** choices. For a quick comparison, choose **High Quality** with **Native (Match Display)**. On macOS 26 and later these two are not shown.",
        "Try the same clip with the Mac plugged in. If the change follows the power cable, check **Settings → Battery → Lower quality on battery**. Restore the setting you prefer after testing."
      ),
      p(
        "On macOS 15, a specific resolution cap takes priority over the quality preset. For example, the 1080p limit can still apply after you select High Quality. When Resolution is Native, Balanced limits the longest edge to 1920 pixels and Performance Mode to 1280 pixels."
      ),
      p(
        "If one homemade video still looks soft, compare it with the camera original. Export again from that file using the [video import guide](/docs/import-your-own-videos). Resizing an already compressed copy cannot restore missing texture."
      ),
      ...sourcesBlocks([
        {
          name: "MacBook Air technical specifications",
          url: "https://www.apple.com/macbook-air/specs/",
          publisher: "Apple",
          accessed: publishedAt,
        },
        {
          name: "If your external display is dark or low resolution",
          url: "https://support.apple.com/en-us/102501",
          publisher: "Apple Support",
          accessed: "2026-12-26",
        },
        {
          name: "MacWall updates and release history",
          url: "https://macwall.app/changelog",
          publisher: "MacWall",
          accessed: publishedAt,
        },
        gallery,
      ]),
    ],
    faq: [
      {
        question: "Why does the picture look blurred only while music plays?",
        answer:
          "Then you are looking at a music scene, not at your wallpaper. Its background is made from the album cover’s colors, or from a color set you chose. Turn off Show on Desktop on MacWall’s Music page, or choose the My Wallpaper scene, and compare again.",
      },
      {
        question: "Can I crop a picture without stretching it?",
        answer:
          "Yes. Use the [wallpaper resizer](/tools/wallpaper-resizer) to choose a screen and position the crop. Start with a file large enough to cover that screen.",
      },
    ],
  },
  {
    slug: "wallpaper-gallery-previews-mac",
    pathname: "/blog/wallpaper-gallery-previews-mac",
    title: "Mac Wallpaper Previews That Won’t Play",
    headline: "Why a MacWall Gallery Preview Shows a Still Picture",
    description:
      "Check a wallpaper preview in your browser and the Mac app. Find out why a poster can load while the loop stays still and how to report a single broken clip.",
    excerpt:
      "Compare one gallery card, its full page and a second clip to narrow down a playback problem.",
    category: "guides",
    publishedAt,
    updatedAt: "2026-12-26",
    keywords: [
      "Mac wallpaper preview not playing",
      "MacWall gallery thumbnails",
      "live wallpaper static preview",
      "Mac video preview troubleshooting",
    ],
    sections: [
      p(
        "**Open the wallpaper’s own page and choose Play preview if the button appears.** The [MacWall gallery](/wallpapers) shows a poster first, then starts a muted preview when the card comes into view."
      ),
      h2("Why do the thumbnails stay still?"),
      p(
        "If you scroll quickly, the gallery skips cards that pass through the screen. Stop on a row for a moment to let the previews load. Cards stop playing when they leave the screen."
      ),
      p(
        "Reduced motion, data saving and browser autoplay settings can keep the posters still. You can leave those preferences in place. Open a wallpaper and start its preview manually when you want to see movement."
      ),
      h2("Find out what is wrong"),
      p(
        "Open the page of a wallpaper with clear motion, such as a passing car, and click **Play preview** if it is offered. Then try a second wallpaper from a different collection. A very dark scene can hide its movement, so make one of them [a brighter one](/wallpapers/collections/sunset)."
      ),
      table(
        ["What you see", "What it suggests"],
        [
          [
            "Both wallpaper pages play, but gallery cards stay still",
            "Your browser limits autoplay, or reduced motion or data saving is on.",
          ],
          [
            "One wallpaper fails and the other plays",
            "That preview has a problem of its own. [Report it](#report-a-preview).",
          ],
          [
            "Pictures load, but neither video starts",
            "The problem affects video in general. Check your connection, then try another browser.",
          ],
          [
            "The video plays but looks soft",
            "Check the [source resolution](/blog/blurry-wallpaper-mac) under Tech specs.",
          ],
        ]
      ),
      p(
        "If a preview fails, its card keeps the poster while other previews can still play. If your connection has recovered, reload the page once and test that card again."
      ),
      h2("Check the Mac app separately"),
      p(
        "In MacWall, open **Settings → Wallpaper → Play previews while browsing**. With this switch off, the app shows a still until you open a wallpaper. That can be useful on a limited connection. The browser has its own playback rules, so changing this app preference won’t change a website tab."
      ),
      p(
        "When browsing a large collection, compare [the colors on the posters](/blog/find-wallpapers-by-color-mac) first. Open two candidates and watch each through its loop point. If the preview works and applying the wallpaper stalls, use the [download troubleshooting guide](/blog/mac-wallpaper-download-stuck)."
      ),
      {
        type: "h2",
        text: "Report a preview that won’t play",
        id: "report-a-preview",
      },
      p(
        "On the website, choose **Report wallpaper** on the wallpaper’s page, then **Doesn’t play well**. If the preview shows a different scene, choose **Wrong video or preview**. In the Mac app, open the wallpaper, click the flag and choose **Doesn’t play well** or **Wrong video**."
      ),
      p(
        "If every preview fails, [contact MacWall](/contact) instead. Include your browser and its version, and say whether the pictures load."
      ),
      ...sourcesBlocks([
        gallery,
        {
          name: "Change Motion settings for accessibility on Mac",
          url: "https://support.apple.com/en-asia/guide/mac-help/mchla3c4f1da/mac",
          publisher: "Apple Support",
          accessed: publishedAt,
        },
      ]),
    ],
    faq: [
      {
        question: "Does a still poster mean the wallpaper itself is a photo?",
        answer:
          "No. Posters and videos load independently. Check the loop duration under Tech specs and try the player on the wallpaper page.",
      },
      {
        question: "Why can I see movement on a phone only after tapping?",
        answer:
          "Some phones limit automatic playback to save power or data. Tap a card to open its wallpaper page and use the preview controls.",
      },
    ],
  },
]
