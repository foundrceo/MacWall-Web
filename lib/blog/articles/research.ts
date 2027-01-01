import { sourcesBlocks } from "@/lib/content/sources"
import type { BlogArticleInput } from "@/lib/content/types"

/**
 * Our own measurements. The figures are fixed to the day they were taken
 * (26 December 2026, 1,441 public wallpapers), so they are typed here and
 * must not follow the live catalog count. Never add wallpaper names or file
 * addresses: most of the catalog is still waiting for a rights review.
 */
const MEASURED = "2026-12-26"

export const researchArticles: BlogArticleInput[] = [
  {
    slug: "live-wallpaper-data",
    pathname: "/blog/live-wallpaper-data",
    title: "What 1,441 Mac Live Wallpapers Are Made Of",
    headline: "What 1,441 Live Wallpapers for Mac Are Made Of",
    description:
      "Size, length, codec and color for the 1,441 public wallpapers in MacWall. The typical one is recorded as 4K and runs 19 seconds, at about 30 MB.",
    excerpt:
      "Nearly three in four are recorded as 4K, half run under 19 seconds, and a 4K file is still not tall enough for a 16-inch MacBook Pro.",
    category: "wallpapers",
    publishedAt: MEASURED,
    keywords: [
      "live wallpaper resolution statistics",
      "live wallpaper file size",
      "how long should a live wallpaper be",
      "live wallpaper codec",
      "live wallpaper frame rate",
      "4K live wallpaper data",
    ],
    sections: [
      {
        type: "p",
        text: "**The typical live wallpaper in MacWall's catalog is recorded as a 3840 × 2160 video that loops every 18.8 seconds and takes 29.6 MB.** We counted all 1,441 public wallpapers on 26 December 2026. We also read the technical details of 145 files picked at random to learn their codec, frame rate and sound.",
      },
      { type: "h2", text: "The main numbers", id: "main-numbers" },
      {
        type: "table",
        columns: ["What we counted", "Result", "Counted from"],
        rows: [
          [
            "Recorded at 3840 × 2160 or larger",
            "1,057 files (73.4%)",
            "All 1,441",
          ],
          ["Middle loop length", "18.8 seconds", "All 1,441"],
          ["Middle file size", "29.6 MB", "All 1,441"],
          ["Middle bitrate", "12.0 Mbps", "All 1,441"],
          ["H.264 video", "72.4%", "Sample of 145"],
          ["HEVC video", "26.9%", "Sample of 145"],
          ["No sound track", "55.9%", "Sample of 145"],
        ],
        caption:
          "MacWall catalog, 26 December 2026. “Middle” is the median: half the files are above it and half below.",
      },
      {
        type: "h2",
        text: "A 4K video is 74 lines short of a 16-inch MacBook Pro",
        id: "screens",
      },
      {
        type: "p",
        text: "The 16-inch MacBook Pro with a Liquid Retina XDR display has a 3456 × 2234 screen. A 4K video is wide enough but only 2,160 lines tall, so it has to grow by 3.4% to fill the height. Just 48 of the 1,441 wallpapers fill that screen with no enlargement. If you accept up to 5%, the count jumps to 1,073. The PROLED XDR model is taller still, at 2,266 lines.",
      },
      {
        type: "table",
        columns: [
          "Screen",
          "Pixels",
          "Fills it, no enlargement",
          "Fills it, up to 5%",
        ],
        rows: [
          [
            "MacBook Neo 13-inch",
            "2408 × 1506",
            "1,094 (75.9%)",
            "1,191 (82.7%)",
          ],
          [
            "MacBook Air 13-inch",
            "2560 × 1664",
            "1,085 (75.3%)",
            "1,090 (75.6%)",
          ],
          [
            "MacBook Air 15-inch",
            "2880 × 1864",
            "1,078 (74.8%)",
            "1,079 (74.9%)",
          ],
          [
            "MacBook Pro 14-inch, Liquid Retina XDR",
            "3024 × 1964",
            "1,076 (74.7%)",
            "1,078 (74.8%)",
          ],
          [
            "MacBook Pro 16-inch, Liquid Retina XDR",
            "3456 × 2234",
            "48 (3.3%)",
            "1,073 (74.5%)",
          ],
          [
            "MacBook Pro 16-inch, PROLED XDR",
            "3472 × 2266",
            "48 (3.3%)",
            "1,066 (74.0%)",
          ],
          ["4K monitor", "3840 × 2160", "1,057 (73.4%)", "1,073 (74.5%)"],
          ["iMac 24-inch", "4480 × 2520", "5 (0.3%)", "5 (0.3%)"],
          ["Studio Display", "5120 × 2880", "5 (0.3%)", "5 (0.3%)"],
        ],
        caption:
          "Counted from recorded sizes. A file fills a screen when its size is at least as large both ways. The edges can still be cropped when the shapes differ.",
      },
      {
        type: "p",
        text: "On an iMac or Studio Display, nearly every live wallpaper here is enlarged. These numbers don't say how visible that is. Look up your own screen in the [MacBook wallpaper size guide](/blog/macbook-wallpaper-size), or test a file with the [wallpaper checker](/tools/wallpaper-checker).",
      },
      {
        type: "h2",
        text: "Length, file size and bitrate",
        id: "length-and-size",
      },
      {
        type: "table",
        columns: ["", "Low end", "Middle", "High end"],
        rows: [
          ["Loop length", "7.3 seconds", "18.8 seconds", "59.9 seconds"],
          ["File size", "5.6 MB", "29.6 MB", "121.2 MB"],
          ["Bitrate", "2.4 Mbps", "12.0 Mbps", "40.4 Mbps"],
        ],
        caption:
          "Nine files in ten fall between the low end (5th percentile) and the high end (95th percentile).",
      },
      {
        type: "ul",
        items: [
          "72 loops (5.0%) last a minute or more. The longest runs for 10 minutes 40 seconds.",
          "119 files (8.3%) are 100 MB or larger. The largest is 421.8 MB.",
          "The middle file recorded as 4K is 30.7 MB, against 17.4 MB for 1920 × 1080.",
          "Played once each, all 1,441 would last about 10 hours. Together they take 62.3 GB.",
        ],
      },
      {
        type: "p",
        text: "For your own loop, 10 to 30 seconds puts you with the majority: 1,060 of the 1,441 (73.6%) fall in that range. If your library is filling up your Mac, see [how to free wallpaper storage](/blog/mac-wallpaper-storage-space).",
      },
      {
        type: "h2",
        text: "Codec, frame rate and sound",
        id: "codec-and-sound",
      },
      {
        type: "p",
        text: "These come from the sample of 145 files, so each has a range. If we could read every file, the true figure would probably land inside it.",
      },
      {
        type: "table",
        columns: ["Property", "Files", "Share", "Likely range"],
        rows: [
          ["H.264", "105", "72.4%", "64.6% to 79.0%"],
          ["HEVC", "39", "26.9%", "20.3% to 34.6%"],
          ["30 fps", "67", "46.2%", "38.3% to 54.3%"],
          ["60 fps", "63", "43.4%", "35.7% to 51.6%"],
          ["24 fps", "8", "5.5%", "2.8% to 10.5%"],
          ["10-bit color", "27", "18.6%", "13.1% to 25.7%"],
          ["No sound track", "81", "55.9%", "47.7% to 63.7%"],
          ["Sound track that is silent", "14", "9.7%", "5.8% to 15.6%"],
        ],
        caption:
          "Random sample of 145 files. The range is a 95% interval. 29.97 fps is counted as 30, 59.94 as 60 and 23.976 as 24. Bit depth couldn't be read for 7 files.",
      },
      {
        type: "p",
        text: "About two in three files make no sound: they have no sound track, or one that carries only silence. We found one AV1 file and none marked as HDR, though 32 files didn't say either way. If you're choosing export settings, start with [which video format to use](/blog/video-formats-and-codecs).",
      },
      { type: "h2", text: "Most wallpapers are dark", id: "color" },
      {
        type: "p",
        text: "For 1,123 wallpapers, we have the five main colors of the still poster. Black or charcoal led in 485 of them (43.2%). Among real colors, blue turned up most often, in 353 palettes (31.4%), followed by red (290), indigo (244) and orange (241). Space was the darkest category, with black or charcoal leading in 32 of 47. To browse the other way, [find a wallpaper by color](/blog/find-wallpapers-by-color-mac).",
      },
      { type: "h2", text: "How we counted", id: "method" },
      {
        type: "ol",
        items: [
          "**The whole catalog.** Size, length and file size come from the MacWall catalog for every public wallpaper on 26 December 2026. They are the values recorded at upload; we didn’t measure every file again. Bitrate is file size divided by length, so it includes any sound.",
          "**The sample.** We drew 145 wallpapers at random, using a fixed seed so the draw can be repeated. We read each file's header with ffprobe, a free video tool. We didn't watch the videos.",
          "**The screens.** Pixel sizes come from Apple's specifications for each Mac and display.",
          "**The ranges.** They use the Wilson method, a standard way to show the uncertainty in a sample.",
          "**Silence.** A compressed sound track averaging under 8 kbps counts as silent.",
          "**Color.** Fixed rules for hue and brightness give each measured color its name.",
        ],
      },
      {
        type: "h2",
        text: "What this data can't tell you",
        id: "limits",
      },
      {
        type: "ul",
        items: [
          "It describes one catalog, ours, on one day. It isn't a survey of every live wallpaper.",
          "Color covers 1,123 wallpapers. The 318 without a measured palette are newer, and 116 of them are gaming wallpapers, so both groups are under-counted.",
          "A poster is a single frame. Colors that appear later in the loop aren't counted.",
          "The H.264 and HEVC files are different videos, so their sizes don't show which codec is more efficient.",
          "Nothing here measures battery use, processor load or how good a wallpaper looks.",
        ],
      },
      {
        type: "p",
        text: "You're welcome to quote these figures. Please link to this page and keep the date, because the catalog keeps growing. You can [browse the wallpapers](/wallpapers) themselves, and see [open-source live wallpaper apps](/blog/open-source-live-wallpaper-mac) if you want to play files of your own.",
      },
      ...sourcesBlocks([
        {
          name: "Live wallpapers for Mac",
          publisher: "MacWall catalog",
          url: "https://macwall.app/wallpapers",
          accessed: MEASURED,
        },
        {
          name: "MacBook Pro tech specs",
          publisher: "Apple",
          url: "https://www.apple.com/macbook-pro/specs/",
          accessed: MEASURED,
        },
        {
          name: "MacBook Air tech specs",
          publisher: "Apple",
          url: "https://www.apple.com/macbook-air/specs/",
          accessed: MEASURED,
        },
        {
          name: "MacBook Neo tech specs",
          publisher: "Apple",
          url: "https://www.apple.com/macbook-neo/specs/",
          accessed: MEASURED,
        },
        {
          name: "iMac tech specs",
          publisher: "Apple",
          url: "https://www.apple.com/imac/specs/",
          accessed: MEASURED,
        },
        {
          name: "Studio Display tech specs",
          publisher: "Apple",
          url: "https://www.apple.com/studio-display/specs/",
          accessed: MEASURED,
        },
        {
          name: "MacBook Pro 16-inch with PROLED XDR Display tech specs",
          publisher: "Apple Support",
          url: "https://support.apple.com/en-us/148302",
          accessed: MEASURED,
        },
      ]),
    ],
    faq: [
      {
        question: "How long is a typical live wallpaper?",
        answer:
          "In this catalog, the middle loop length is 18.8 seconds. Nine in ten run between 7.3 and 59.9 seconds.",
      },
      {
        question: "How big is a 4K live wallpaper file?",
        answer:
          "The middle file recorded at 3840 × 2160 here is 30.7 MB. Size depends on length and bitrate, so files range far on both sides of that.",
      },
      {
        question: "Are most live wallpapers 60 fps?",
        answer:
          "No clear majority in our sample: 43.4% were 60 fps and 46.2% were 30 fps, too close to call with 145 files.",
      },
    ],
  },
]
