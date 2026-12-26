import type {
  ContentBlock,
  ContentFaq,
  SeoContentPage,
} from "@/lib/content/types"
import { macwall } from "@/lib/macwall-site"
import {
  DISPLAY_PAGES_PATH,
  displayPageDefs,
  displayPagePath,
  MACBOOK_HUB_PATH,
} from "@/lib/seo/display-pages"
import {
  accessedLabel,
  displayResolutionLabel,
  MAC_DISPLAY_SPECS_ACCESSED,
  macDisplayPagePath,
  macDisplaySources,
  macDisplays,
} from "@/lib/seo/mac-displays"
import {
  wallpaperCollectionPath,
  wallpaperCollections,
  type WallpaperCollection,
} from "@/lib/seo/wallpaper-collections"

/**
 * Free browser tools at /tools. Every tool runs on the visitor's Mac in the
 * browser: files are read and drawn to a canvas there, nothing is uploaded. Resolutions come from Apple's tech specs (lib/seo/mac-displays.ts).
 */

export type ToolFact = { label: string; value: string }
export type ToolStep = { title: string; body: string }

export type ToolPage = SeoContentPage & {
  /** Name in lists and the breadcrumb. */
  name: string
  /** Short name for the /tools nav bar. */
  navName: string
  /** Mac screen sizes don't matter to this tool: no table, no Apple sources. */
  hideDisplays?: true
  /** One line under the name in the tools list. */
  summary: string
  /** Sentence under the page title. */
  line: string
  /** Heading of the short-answer section. */
  question: string
  answer: string
  facts: ToolFact[]
  steps: ToolStep[]
  faq: ContentFaq[]
  /** The guide that goes further into the tool's question. */
  guide?: { href: string; label: string }
}

export const TOOLS_HUB_PATH = "/tools"

const appleSources = macDisplaySources().map(
  (source) =>
    `[${source.name}](${source.url}), Apple, accessed ${accessedLabel(source.accessed)}`
)

/** Wallpaper pages per screen, linked from the resizer and resolution tools. */
export const TOOL_DISPLAY_LINKS: readonly { href: string; label: string }[] = [
  { href: MACBOOK_HUB_PATH, label: "Every MacBook" },
  ...displayPageDefs.map((def) => ({
    href: displayPagePath(def.slug),
    label: def.label,
  })),
  { href: DISPLAY_PAGES_PATH, label: "All Mac displays" },
]

export type ColorCollectionLink = {
  href: string
  name: string
  /**
   * Colour words that put an image in this collection: the hues of its
   * palette rule, the light tones for a light collection, or its own name.
   */
  words: string[]
}

const LIGHT_COLOR_WORDS = ["white", "off-white", "light grey"]

function colorWordsFor(entry: WallpaperCollection): string[] {
  // Read defensively: not every collection has a palette rule.
  const rule = (
    entry as { palette?: { kind?: string; hues?: readonly string[] } }
  ).palette
  if (rule?.kind === "hue" && rule.hues?.length) return [...rule.hues]
  if (rule?.kind === "light") return LIGHT_COLOR_WORDS
  return [entry.name.toLowerCase()]
}

/**
 * The colour collections (/wallpapers/collections/{colour}) the palette tool
 * links to: written ones only, so a collection still being drafted never
 * gets a link.
 */
export const TOOL_COLOR_COLLECTIONS: readonly ColorCollectionLink[] =
  wallpaperCollections
    .filter(
      (entry) =>
        entry.group === "colors" &&
        entry.description.trim().length > 0 &&
        entry.intro.trim().length > 0
    )
    .map((entry) => ({
      href: wallpaperCollectionPath(entry.slug),
      name: entry.name,
      words: colorWordsFor(entry),
    }))

const resolutionList = macDisplays
  .filter((d) => d.current)
  .map(
    (d) => `${d.shortName.replace("″", "-inch")} ${displayResolutionLabel(d)}`
  )
  .join(", ")

/** "2560 × 1664 for the MacBook Air 13-inch, …": every current MacBook. */
const macbookSizes = macDisplays
  .filter((d) => d.current && d.family.startsWith("macbook"))
  .map(
    (d) =>
      `${displayResolutionLabel(d)} for ${d.shortName.replace("″", "-inch")}`
  )
  .join(", ")
  .replace(/, ([^,]+)$/, " and $1")

const resizer: ToolPage = {
  slug: "wallpaper-resizer",
  pathname: "/tools/wallpaper-resizer",
  guide: {
    href: "/blog/macbook-wallpaper-size",
    label: "Wallpaper size for every Mac",
  },
  name: "Wallpaper resizer",
  navName: "Resizer",
  summary: "Crop any image to your Mac's exact screen size",
  title: "Mac Wallpaper Resizer: Crop to Any Mac Screen",
  headline: "Mac wallpaper resizer",
  description:
    "Crop any image to the exact screen size of your MacBook Air, MacBook Pro, MacBook Neo, iMac or Studio Display. Free, in your browser, nothing uploaded.",
  line: "Pick your Mac, drop an image, drag to frame it, and download a wallpaper at the screen's native resolution.",
  question: "What size should a Mac wallpaper be?",
  answer: `The sharpest wallpaper matches the screen's native resolution. Apple lists these for current Macs: ${resolutionList} pixels. This tool crops your image to that exact size, so macOS doesn't have to stretch or shrink it.`,
  keywords: [
    "mac wallpaper resizer",
    "resize wallpaper for mac",
    "macbook wallpaper size",
    "crop image to wallpaper",
    "wallpaper maker mac",
  ],
  facts: [
    {
      label: "Sizes",
      value:
        "Native resolutions for every current Mac and Apple display, from Apple's tech specs.",
    },
    {
      label: "Framing",
      value:
        "Fill crops to the screen's shape; Fit keeps the whole image on a dark background.",
    },
    {
      label: "Output",
      value: "JPEG or PNG at the exact pixel size of the screen you pick.",
    },
    {
      label: "Privacy",
      value:
        "Your image is read and cropped in your browser. It's never uploaded.",
    },
    { label: "Cost", value: "Free, with no sign-up and no watermark." },
  ],
  steps: [
    {
      title: "Pick your Mac",
      body: "Choose the screen you're making the wallpaper for. Each size comes from Apple's tech specs.",
    },
    {
      title: "Add an image",
      body: "Drop a photo onto the preview or choose a file. JPEG, PNG and WebP work in every browser; Safari also opens HEIC.",
    },
    {
      title: "Frame it",
      body: "Drag the image to choose what stays in view, or switch to Fit to keep all of it.",
    },
    {
      title: "Download",
      body: "Save it as JPEG or PNG, then set it in System Settings → Wallpaper → Add Photo.",
    },
  ],
  faq: [
    {
      question: "Why does my wallpaper look blurry on my Mac?",
      answer:
        "It's usually smaller than the screen, so macOS scales it up. Use an image at least as large as the native resolution, or crop a larger one here.",
    },
    {
      question: "Is my image uploaded anywhere?",
      answer:
        "No. The tool reads the file in your browser and draws it on a canvas on your Mac. Nothing leaves your computer.",
    },
    {
      question: "What size do I need for two different Macs?",
      answer:
        "Crop once per Mac. Pick the first Mac and download, then pick the second; your framing stays where you left it.",
    },
    {
      question: "What size should I make a MacBook wallpaper in Canva?",
      answer: `Set the design to your screen's native resolution, in pixels: ${macbookSizes}. If the design is already finished at another size, export it as a picture and crop it here.`,
    },
    {
      question: "Can I make a live wallpaper with this?",
      answer: `This tool makes still images. For moving wallpapers, ${macwall.name} plays video loops behind your windows. It is a paid Mac app with a 24-hour trial, and you can import your own clips during the trial or with Pro.`,
    },
  ],
  sections: [],
  updatedAt: "2026-12-26",
}

const screenResolution: ToolPage = {
  slug: "screen-resolution",
  pathname: "/tools/screen-resolution",
  guide: {
    href: "/blog/macbook-wallpaper-size",
    label: "Wallpaper size for every Mac",
  },
  name: "Screen resolution checker",
  navName: "Resolution",
  summary: "See your Mac's screen size and pixel density",
  title: "Mac Screen Resolution Checker: See Your Size",
  headline: "What's my Mac's screen resolution?",
  description:
    "See your Mac's screen resolution and pixel density, then compare it with Apple's native size for every MacBook, iMac and Studio Display. Nothing is stored.",
  line: "Your browser reports the screen this page is open on. Here's what it says, and what it means for wallpapers.",
  question: "How do I find my Mac's screen resolution?",
  answer:
    "Open System Settings → Displays to see the resolution macOS is set to. This page reads the same thing from your browser: the size macOS lays things out at, times the pixel density, gives the pixels it draws. A wallpaper looks sharpest at the screen's native resolution, listed below for every Mac.",
  keywords: [
    "what is my screen resolution",
    "mac screen resolution",
    "macbook resolution",
    "check screen resolution mac",
    "my screen size",
  ],
  facts: [
    {
      label: "Looks like",
      value:
        "The size macOS lays the screen out at, the number shown in System Settings → Displays.",
    },
    {
      label: "Pixel density",
      value: "How many screen pixels make one point. Retina Macs use 2.",
    },
    {
      label: "Rendered pixels",
      value:
        "Looks-like size times the density. This is the size to make a wallpaper for that setting.",
    },
    {
      label: "Native",
      value:
        "The panel's physical pixels. Scaled settings render at a different size and macOS fits it to the panel.",
    },
    {
      label: "Privacy",
      value: "Read by your browser on this page. Nothing is stored or sent.",
    },
  ],
  steps: [
    {
      title: "Open this page on the Mac",
      body: "Use the screen you want to check. On several displays, drag the window there and reload.",
    },
    {
      title: "Read the numbers",
      body: "Looks like, density and rendered pixels update as you move or resize between screens.",
    },
    {
      title: "Compare with native",
      body: "If rendered pixels match a row in the table, the screen is at its default setting, and the tool links the live wallpapers that fit it.",
    },
    {
      title: "Size your wallpaper",
      body: "Open the wallpaper resizer, pick the same Mac and crop your picture to its native resolution. It stays sharp in any setting.",
    },
  ],
  faq: [
    {
      question: "Why doesn't the number match Apple's specs?",
      answer:
        "Mac screens are often set to a scaled resolution. macOS then draws at one size and fits it to the panel, so the browser reports the scaled setting, not the panel.",
    },
    {
      question: "What does 2x or Retina mean?",
      answer:
        "Each point on screen is drawn with two pixels across and two down. A 1512 × 982 looks-like size at 2x renders 3024 × 1964 pixels.",
    },
    {
      question: "Which resolution should I use for a wallpaper?",
      answer:
        "The native resolution of the screen. It stays sharp whichever scaled setting you choose later.",
    },
  ],
  sections: [],
  updatedAt: "2026-12-26",
}

const colorPalette: ToolPage = {
  slug: "color-palette",
  pathname: "/tools/color-palette",
  guide: {
    href: "/blog/find-wallpapers-by-color-mac",
    label: "Find wallpapers by color",
  },
  name: "Color palette extractor",
  navName: "Colors",
  hideDisplays: true,
  summary: "Pull the main colors out of any image",
  title: "Color Palette From Image: Free Hex & RGB Extractor",
  headline: "Color palette from any image",
  description:
    "Get a color palette from any image: drop in a wallpaper or photo and copy its six main colors as hex and RGB. Free, in your browser, nothing uploaded.",
  line: "Drop in any image and get its six main colors, from the most common down, ready to copy as hex or RGB.",
  question: "How do I get a color palette from an image?",
  answer:
    "Add the image here. The tool shrinks a copy, groups similar pixels together and lists the six color groups that cover the most of the picture, with how much of it each one covers, as hex and RGB values you can copy.",
  keywords: [
    "color palette from image",
    "color palette extractor",
    "extract colors from image",
    "hex color from image",
    "wallpaper color palette",
  ],
  facts: [
    {
      label: "Colors",
      value: "Six, ordered by how much of the image each one covers.",
    },
    { label: "Formats", value: "Hex and RGB, each copied with one click." },
    {
      label: "Method",
      value:
        "k-means clustering on a 96-pixel-wide copy, the same way MacWall measures the colours of its own wallpapers.",
    },
    {
      label: "Privacy",
      value: "Worked out in your browser. The image is never uploaded.",
    },
    { label: "Cost", value: "Free, with no sign-up." },
  ],
  steps: [
    {
      title: "Add an image",
      body: "Drop a wallpaper onto the box or choose a file. A sample loads first so you can see how it works.",
    },
    {
      title: "Read the palette",
      body: "Each swatch shows its share of the image, a plain color name and its hex value.",
    },
    { title: "Copy a color", body: "Click a hex or RGB value to copy it." },
    {
      title: "Use it",
      body: "Pick the closest accent color in System Settings → Appearance, use the hex values in your own designs, or open the live wallpapers in the same colors.",
    },
  ],
  faq: [
    {
      question: "Why are there only six colors?",
      answer:
        "Six covers the look of most wallpapers without listing near-identical shades. Smaller details blend into the nearest group.",
    },
    {
      question: "Does it upload my image?",
      answer:
        "No. The colors are worked out by JavaScript in your browser, on your Mac.",
    },
    {
      question: "Can I see palettes for MacWall wallpapers?",
      answer: `Yes. Every wallpaper page on ${macwall.name} lists the colors measured from that wallpaper, and the color collections group live wallpapers by their main color.`,
    },
  ],
  sections: [],
}

const TOOLS_ADDED = "2026-12-26"

const gifToVideo: ToolPage = {
  slug: "gif-to-video-wallpaper",
  pathname: "/tools/gif-to-video-wallpaper",
  guide: {
    href: "/blog/how-to-use-video-as-wallpaper-mac",
    label: "How to use a video as wallpaper",
  },
  name: "GIF to video converter",
  navName: "GIF to video",
  hideDisplays: true,
  summary: "Turn an animated GIF into an MP4 your Mac can loop",
  title: "GIF Wallpaper on Mac: Free GIF to MP4 Converter",
  headline: "Turn a GIF into a Mac wallpaper",
  description:
    "macOS shows a GIF wallpaper as a still picture. Convert the GIF to a looping MP4 in your browser, then set it as a live wallpaper. Free, nothing uploaded.",
  line: "Drop in an animated GIF and get an MP4 that loops cleanly, ready to import as a live wallpaper.",
  question: "Can you use a GIF as a wallpaper on a Mac?",
  answer: `Not directly. macOS shows a GIF as a still picture, so it won't move. Convert the GIF to an MP4 here, then add the MP4 to an app that plays video wallpapers, such as ${macwall.name}. The tool repeats the GIF in whole loops, so the video ends where it began.`,
  keywords: [
    "gif wallpaper mac",
    "gif to mp4 wallpaper",
    "how to set a gif as wallpaper on mac",
    "animated gif wallpaper macbook",
  ],
  facts: [
    {
      label: "Output",
      value: "MP4 with H.264 video, at the GIF's own size and speed.",
    },
    {
      label: "Loops",
      value:
        "The GIF repeats in whole loops until the video is at least 5, 10 or 20 seconds long.",
    },
    {
      label: "Limits",
      value: "GIFs up to 60 MB, 4K and one minute a loop.",
    },
    {
      label: "Browsers",
      value:
        "Needs one that can record MP4, such as Safari or a current version of Chrome.",
    },
    {
      label: "Privacy",
      value: "Converted in your browser. The GIF is never uploaded.",
    },
  ],
  steps: [
    {
      title: "Add a GIF",
      body: "Drop it onto the box or choose a file. The largest version you can find looks best full screen.",
    },
    {
      title: "Pick a length",
      body: "Short GIFs repeat until they reach it. The loop is never cut in the middle.",
    },
    {
      title: "Convert",
      body: "The GIF plays through once in real time while it's recorded. Keep the tab in front until it's done.",
    },
    {
      title: "Set it",
      body: `Download the MP4. In ${macwall.name}, choose Add Wallpaper → Private, add the file, then click Set Wallpaper.`,
    },
  ],
  faq: [
    {
      question: "Why doesn't my GIF move when I set it as wallpaper?",
      answer:
        "The Wallpaper settings in macOS take still pictures, so a GIF stays on one frame. A video wallpaper app is what plays motion behind your windows, and those apps want a video file.",
    },
    {
      question: "Why does my GIF look blurry full screen?",
      answer:
        "Most GIFs are a few hundred pixels wide and hold at most 256 colors a frame. Stretched over a Mac screen that shows. If you can find the video the GIF was made from, use that instead.",
    },
    {
      question: `Is importing a video into ${macwall.name} free?`,
      answer: `This converter is free. ${macwall.name} is a paid app with a 24-hour trial, and you can import your own clips during the trial or with Pro.`,
    },
    {
      question: "Can I use the MP4 in another app?",
      answer:
        "Yes. It's an ordinary H.264 MP4, so it opens in QuickTime Player and in other wallpaper apps that take video.",
    },
  ],
  sections: [],
  updatedAt: TOOLS_ADDED,
}

const monitorSplitter: ToolPage = {
  slug: "dual-monitor-wallpaper",
  pathname: "/tools/dual-monitor-wallpaper",
  guide: {
    href: "/blog/multi-monitor-wallpaper-mac",
    label: "Wallpapers on several displays",
  },
  name: "Dual monitor wallpaper splitter",
  navName: "Dual monitor",
  summary: "Span one picture across two or three displays",
  title: "Dual Monitor Wallpaper Splitter for Mac",
  headline: "One wallpaper across two monitors",
  description:
    "Split one image across two or three displays on a Mac. Lines up a MacBook with an external monitor by real size, not pixels. Free, nothing uploaded.",
  line: "Pick your displays, frame the picture across them, and download one wallpaper for each.",
  question: "How do I span one wallpaper across two monitors on a Mac?",
  answer:
    "macOS sets a picture for each display and has no setting that stretches one across both. The way around it is to cut the picture into one piece per display and set each piece on its own screen. This tool cuts them so the picture is the same physical size on every display, even when one is a Retina MacBook and the other a 1440p monitor.",
  keywords: [
    "span wallpaper across two monitors mac",
    "triple monitor wallpaper mac",
    "split wallpaper for two monitors",
  ],
  facts: [
    {
      label: "Displays",
      value:
        "Two or three side by side: any Mac or Apple display, plus common 24, 27, 32 and 34-inch monitors.",
    },
    {
      label: "Matched by size",
      value:
        "Pieces are measured in inches, so a horizon stays level from a 254 ppi MacBook to a 109 ppi monitor.",
    },
    {
      label: "Bezels",
      value:
        "Leave a gap and the picture carries on behind the frames instead of jumping.",
    },
    {
      label: "Output",
      value: "One JPEG per display at its native resolution.",
    },
    {
      label: "Privacy",
      value: "Cut in your browser. The image is never uploaded.",
    },
  ],
  steps: [
    {
      title: "Pick your displays",
      body: "Choose them left to right, in the order they stand on your desk.",
    },
    {
      title: "Line them up",
      body: "Set whether the tops, middles or bottoms are level, and how wide the gap between the pictures is.",
    },
    {
      title: "Frame the picture",
      body: "Drag it in the preview. If the image is too small to stay sharp, the tool says what size to look for.",
    },
    {
      title: "Set each piece",
      body: "Download them, then open System Settings → Wallpaper with every display connected and set each piece on its own display. The options depend on your version of macOS.",
    },
  ],
  faq: [
    {
      question: "What size should a dual monitor wallpaper be?",
      answer:
        "Two matching displays need their widths added together: 5120 × 1440 for two 1440p monitors, 10240 × 2880 for two Studio Displays. Mixed displays need more, because the picture has to be sharp on the densest one. The tool shows the size for yours.",
    },
    {
      question: "Why don't the halves line up on my two screens?",
      answer:
        "Usually the displays have different pixel densities, so a cut made in pixels shows at two sizes. Pick the actual displays here and the pieces are matched by physical size. If they're still off, check that the alignment matches how the screens stand.",
    },
    {
      question: "Can I do this with a live wallpaper?",
      answer: `This tool splits still pictures only. ${macwall.name} can play a live wallpaper on each display.`,
    },
    {
      question: "Can it do a MacBook below a monitor?",
      answer: "Not yet. It places displays side by side.",
    },
    {
      question: "My monitor isn't in the list. What do I pick?",
      answer:
        "The one with the same diagonal and resolution. macOS scales a picture to the screen it's set on, so a close match still lines up well.",
    },
  ],
  sections: [],
  updatedAt: TOOLS_ADDED,
}

const notchHider: ToolPage = {
  slug: "macbook-notch-wallpaper",
  pathname: "/tools/macbook-notch-wallpaper",
  name: "MacBook notch hider",
  navName: "Notch hider",
  summary: "Make a wallpaper that hides the MacBook notch",
  title: "Hide the MacBook Notch: Free Wallpaper Maker",
  headline: "Hide the MacBook notch",
  description:
    "Add a black strip behind the menu bar so the notch blends in. Works with any picture, sized for MacBook Air and MacBook Pro. No app to install.",
  line: "Add any picture and get a wallpaper with a black strip behind the menu bar, so the notch blends in.",
  question: "How do I hide the notch on a MacBook?",
  answer:
    "Use a wallpaper that's black along the top. The notch sits in the menu bar, so with black behind the bar the notch blends in. This tool adds a strip tall enough to cover the notch on your MacBook and fits your picture below it.",
  keywords: [
    "how to hide notch macbook",
    "macbook notch wallpaper",
    "macbook notch hiding wallpaper",
    "macbook air notch wallpaper",
    "macbook pro notch wallpaper",
  ],
  facts: [
    {
      label: "Strip height",
      value:
        "64 pixels on MacBook Air and 74 on MacBook Pro with a notch: the part of the screen above a 16:10 picture.",
    },
    {
      label: "Your picture",
      value: "Fitted under the strip, so none of it is lost behind the bar.",
    },
    {
      label: "Corners",
      value: "Rounded, like the top of the screen, or square.",
    },
    {
      label: "Output",
      value:
        "PNG at the MacBook's native resolution, so the black stays black.",
    },
    {
      label: "Privacy",
      value: "Made in your browser. The image is never uploaded.",
    },
  ],
  steps: [
    {
      title: "Pick your MacBook",
      body: "Models with the same screen size share the same strip.",
    },
    {
      title: "Add a picture",
      body: "Drop one onto the preview, or choose a file, and drag to frame it.",
    },
    {
      title: "Choose the corners",
      body: "Rounded corners make the picture look like a screen without a notch.",
    },
    {
      title: "Download and set it",
      body: "In System Settings → Wallpaper, choose Add Photo and pick Fill Screen.",
    },
  ],
  faq: [
    {
      question: "Which MacBooks have a notch?",
      answer:
        "MacBook Pro 14-inch and 16-inch with a Liquid Retina XDR display, MacBook Air 13-inch with a 2560 × 1664 screen, and MacBook Air 15-inch. The MacBook Air with M1, the 13-inch MacBook Pro and MacBook Neo don't have one. The MacBook Pro models with a PROLED XDR display have a Dynamic Island instead.",
    },
    {
      question: "Does it work on a MacBook Pro with a Dynamic Island?",
      answer:
        "Those models aren't in the list. The strip is made for the notch and hasn't been checked against the Dynamic Island on the 14-inch and 16-inch MacBook Pro with PROLED XDR display.",
    },
    {
      question: "Does this remove the notch?",
      answer:
        "No. The notch holds the camera, so it's always there. A black strip behind the menu bar just stops it standing out.",
    },
    {
      question: "Does it work with a live wallpaper?",
      answer: "No. This makes a still picture.",
    },
    {
      question: "Can I use the notch instead of hiding it?",
      answer: `Yes. ${macwall.name} has a Notch Hub that puts music controls and small tools there. It's part of the paid app, with a 24-hour trial.`,
    },
  ],
  sections: [],
  updatedAt: TOOLS_ADDED,
}

const collageMaker: ToolPage = {
  slug: "wallpaper-collage-maker",
  pathname: "/tools/wallpaper-collage-maker",
  guide: {
    href: "/blog/macbook-wallpaper-size",
    label: "Wallpaper size for every Mac",
  },
  name: "Wallpaper collage maker",
  navName: "Collage",
  summary: "Put two to nine photos on one Mac wallpaper",
  title: "MacBook Wallpaper Collage Maker: Free, No Upload",
  headline: "Make a wallpaper collage for your Mac",
  description:
    "Arrange two to nine photos into one wallpaper at your Mac's exact screen size. Pick a layout, frame each photo and download. Free, nothing uploaded.",
  line: "Add two to nine photos, pick a layout, and download one wallpaper that fits your screen exactly.",
  question: "How do I make a photo collage wallpaper for a MacBook?",
  answer:
    "Pick your Mac, add two to nine photos and choose a layout. Drag each photo to frame it, then download one picture at your screen's native resolution and set it in System Settings → Wallpaper. On a MacBook with a notch, the photos start below the menu bar.",
  keywords: [
    "macbook wallpaper collage maker",
    "mac wallpaper collage maker",
    "macbook wallpaper collage",
    "macbook wallpaper vision board",
  ],
  facts: [
    { label: "Photos", value: "Two to nine in one wallpaper." },
    {
      label: "Layouts",
      value: "An even grid, or one large photo with the rest beside it.",
    },
    {
      label: "Menu bar",
      value:
        "On MacBooks with a notch, photos start below the menu bar. On the PROLED XDR models, the top 96 pixels stay clear.",
    },
    { label: "Output", value: "One JPEG at your Mac's native resolution." },
    {
      label: "Privacy",
      value: "Made in your browser. Your photos are never uploaded.",
    },
  ],
  steps: [
    {
      title: "Pick your Mac",
      body: "The collage is made at its native resolution.",
    },
    {
      title: "Add photos",
      body: "Drop in two to nine, then put them in the order you want.",
    },
    {
      title: "Choose a layout",
      body: "Set the grid, the space between photos and the background. Drag a photo to frame it.",
    },
    {
      title: "Download and set it",
      body: "In System Settings → Wallpaper, choose Add Photo and pick Fill Screen.",
    },
  ],
  faq: [
    {
      question: "Can I use this for a vision board?",
      answer:
        "Yes, with pictures. Save each image you want on the board, add them here and arrange them. The tool doesn't add text.",
    },
    {
      question: "What size should the photos be?",
      answer:
        "Each photo fills only part of the screen, so it can be smaller than a full wallpaper. In a grid of four on a 2560 × 1664 MacBook Air, about 1280 × 800 each is enough. The tool warns you when a photo has to be enlarged.",
    },
    {
      question: "Will my desktop icons cover the photos?",
      answer:
        "They can. macOS places new icons on the right by default, so keep important photos on the left.",
    },
    {
      question: "Can I make a moving collage?",
      answer: `No, this makes a still picture. ${macwall.name} plays live wallpapers. It's a paid app with a 24-hour trial.`,
    },
  ],
  sections: [],
  updatedAt: TOOLS_ADDED,
}

const fileChecker: ToolPage = {
  slug: "wallpaper-checker",
  pathname: "/tools/wallpaper-checker",
  guide: {
    href: "/blog/video-formats-and-codecs",
    label: "Video formats and codecs",
  },
  name: "Wallpaper file checker",
  navName: "File checker",
  summary: "Check a picture or video before you set it",
  title: "Wallpaper Checker: Will This File Work on a Mac?",
  headline: "Will this file work as a wallpaper?",
  description:
    "Drop in a picture or video to see its real type, size, codec and frame rate, and whether it's sharp enough for your Mac's screen. Read in your browser.",
  line: "Drop in a picture or video. See what it really is, and whether it suits your Mac's screen.",
  question: "Which files work as a wallpaper on a Mac?",
  answer: `Pictures such as JPEG, PNG and HEIC work in System Settings. Video needs an app: ${macwall.name} imports MP4, MOV and M4V, and H.264 or HEVC inside plays best. For a sharp result the file should be at least as large as the screen. This checker reads the file and tells you which of those it meets.`,
  keywords: [
    "mp4 wallpaper mac",
    "wallpaper resolution checker",
    "mac wallpaper blurry",
    "video wallpaper format mac",
  ],
  facts: [
    {
      label: "Real file type",
      value:
        "Read from the file's own bytes, so a wrong extension can't fool it.",
    },
    {
      label: "Video details",
      value:
        "Codec, size, length, frame rate and sound from the MP4 or MOV header.",
    },
    {
      label: "Fit",
      value:
        "Compares the size with the native resolution of the Mac you pick.",
    },
    {
      label: "Large files",
      value: "Only a video's header is read, so a file of several GB is quick.",
    },
    {
      label: "Privacy",
      value: "Read in your browser. The file is never uploaded.",
    },
  ],
  steps: [
    {
      title: "Pick your Mac",
      body: "The size check uses its native resolution.",
    },
    {
      title: "Add a file",
      body: "Drop in a picture or video, or choose one from your Mac.",
    },
    {
      title: "Read the result",
      body: "A tick means it's ready. An exclamation mark says what to fix first.",
    },
    {
      title: "Fix it",
      body: "Crop pictures in the wallpaper resizer, or turn a GIF into a video with the GIF converter.",
    },
  ],
  faq: [
    {
      question: "Why is my wallpaper blurry on my Mac?",
      answer:
        "Usually the file has fewer pixels than the screen, so macOS enlarges it. A 1920 × 1080 picture on a 2560 × 1664 MacBook Air is enlarged about 1.5 times. Pictures saved from Pinterest or a chat are often smaller copies, so look for the original.",
    },
    {
      question: "Why won't my video play as a wallpaper?",
      answer:
        "Most often it's the format. WebM and MKV files need converting to MP4 first, and some HEVC files carry a label Apple's player doesn't accept. This checker shows which one you have.",
    },
    {
      question: "What frame rate should a video wallpaper have?",
      answer:
        "24 to 30 frames a second is enough for slow movement, and takes less power to play than 60.",
    },
  ],
  sections: [],
  updatedAt: TOOLS_ADDED,
}

export const tools: readonly ToolPage[] = [
  resizer,
  gifToVideo,
  fileChecker,
  notchHider,
  monitorSplitter,
  collageMaker,
  screenResolution,
  colorPalette,
]

export function getTool(slug: string): ToolPage | undefined {
  return tools.find((tool) => tool.slug === slug)
}

export const toolsHubPage: SeoContentPage = {
  slug: "tools",
  pathname: TOOLS_HUB_PATH,
  title: "Free Wallpaper Tools for Mac",
  headline: "Wallpaper tools for your Mac",
  description:
    "Free tools that run in your browser: resize a wallpaper to any Mac screen, turn a GIF into a video, hide the notch, or span one picture across two monitors.",
  keywords: [
    "mac wallpaper tools",
    "wallpaper resizer",
    "screen resolution checker",
    "color palette extractor",
  ],
  sections: [],
  updatedAt: TOOLS_ADDED,
}

export const TOOLS_SHARED_FACTS: ToolFact[] = [
  {
    label: "Where it runs",
    value: "In your browser, on your Mac. Files are never uploaded.",
  },
  {
    label: "Screen sizes",
    value: `From Apple's tech specs, read ${accessedLabel(MAC_DISPLAY_SPECS_ACCESSED)}.`,
  },
  {
    label: "Cost",
    value: "Free, with no account, no sign-up and no watermark.",
  },
  {
    label: "Live wallpapers",
    value: `${macwall.name} plays video wallpapers behind your windows. These tools get your files ready.`,
  },
]

export const TOOLS_HUB_FAQ: ContentFaq[] = [
  {
    question: "Are these tools free?",
    answer:
      "Yes. They run in your browser with no account and add no watermark.",
  },
  {
    question: "Do the tools upload my files?",
    answer:
      "No. Every tool reads the file in your browser and works on it there.",
  },
  {
    question: "Where do the Mac screen sizes come from?",
    answer:
      "From Apple's tech specs pages for each Mac and display, linked in the sources on each tool.",
  },
]

function linkList(links: readonly { href: string; label: string }[]): string {
  return links.map((link) => `[${link.label}](${link.href})`).join(" · ")
}

/** Markdown/SEO body for a tool page: answer, facts, steps, sources. */
export function toolSeoPage(tool: ToolPage): SeoContentPage {
  const tail: ContentBlock[] =
    tool.slug === "color-palette"
      ? TOOL_COLOR_COLLECTIONS.length > 0
        ? [
            { type: "h2", text: "Live wallpapers by color" },
            {
              type: "p",
              text: linkList(
                TOOL_COLOR_COLLECTIONS.map((entry) => ({
                  href: entry.href,
                  label: `${entry.name} live wallpapers`,
                }))
              ),
            },
          ]
        : []
      : tool.hideDisplays
        ? []
        : [
            { type: "h2", text: "Native resolution of every Mac" },
            {
              type: "table",
              columns: [
                "Display",
                "Screen",
                "Native resolution",
                "Pixels per inch",
              ],
              rows: macDisplays.map((d) => [
                `[${d.name}](${macDisplayPagePath(d)})`,
                `${d.sizeInches}-inch`,
                displayResolutionLabel(d),
                String(d.ppi),
              ]),
            },
            { type: "h2", text: "Live wallpapers for each screen" },
            { type: "p", text: linkList(TOOL_DISPLAY_LINKS) },
            { type: "h2", text: "Sources" },
            { type: "ul", items: appleSources },
          ]
  return {
    ...tool,
    sections: [
      { type: "p", text: `**${tool.answer}**` },
      ...(tool.guide
        ? [
            {
              type: "p" as const,
              text: `Guide: [${tool.guide.label}](${tool.guide.href}).`,
            },
          ]
        : []),
      { type: "h2", text: `What the ${tool.name.toLowerCase()} does` },
      {
        type: "ul",
        items: tool.facts.map((fact) => `**${fact.label}**: ${fact.value}`),
      },
      { type: "h2", text: "How to use it" },
      {
        type: "ol",
        items: tool.steps.map((step) => `**${step.title}.** ${step.body}`),
      },
      ...tail,
    ],
  }
}

export { appleSources as TOOL_APPLE_SOURCES }
