import type { BlogArticleInput } from "@/lib/content/types"
import {
  macwall,
  macwallLockScreenMacOSVersion,
  macwallMinimumMacOSVersion,
} from "@/lib/macwall-site"

/**
 * The "how does it work" explainers: how macOS draws the wallpaper, hardware
 * video decode, and video formats. They lived under /learn until the Learn
 * section folded into the blog on 2026-12-09; the old URLs redirect here.
 */
export const explainerArticles: BlogArticleInput[] = [
  {
    slug: "how-macos-wallpapers-work",
    pathname: "/blog/how-macos-wallpapers-work",
    title: "How macOS Wallpapers Work",
    headline: "How macOS wallpapers actually work",
    description:
      "The wallpaper layer, per-display and per-Space assignment, dynamic desktop pictures, and why Lock Screen video needs a recent macOS version.",
    keywords: [
      "how macos wallpaper works",
      "macos wallpaper layer",
      "macos desktop picture",
      "macos lock screen wallpaper api",
    ],
    category: "macos",
    excerpt:
      "macOS composites the wallpaper as its own layer below icons and windows, and only recent versions let third-party apps supply Lock Screen video.",
    publishedAt: "2026-08-02",
    updatedAt: "2026-08-02",
    sections: [
      {
        type: "p",
        text: "The macOS desktop is a stack of composited layers. The wallpaper is the bottom one, below desktop icons, below every window, below the Dock and menu bar. The window server draws it once and reuses it, which is why a static picture costs essentially nothing.",
      },
      { type: "h2", text: "The layer stack, bottom to top" },
      {
        type: "ol",
        items: [
          "**Wallpaper layer**: your desktop picture or, with a live wallpaper app, a decoded video surface.",
          "**Desktop icons**: Finder draws these in their own layer above the wallpaper.",
          "**Application windows**: everything you actually work in.",
          "**System UI**: menu bar, Dock, Notification Center, Control Center.",
        ],
      },
      {
        type: "p",
        text: "Because a live wallpaper only replaces the bottom layer, nothing above it is affected: click-through, window management, screenshots of windows, and Mission Control all behave identically.",
      },
      { type: "h2", text: "Per-display and per-Space" },
      {
        type: "ul",
        items: [
          "Each connected display holds its own wallpaper assignment, so different monitors can show different content.",
          "Spaces can each carry a wallpaper too, a legacy of macOS letting you theme individual desktops.",
          "Assignments are remembered per display identity. Unplug a monitor, plug it back in, and its wallpaper returns.",
        ],
      },
      { type: "h2", text: "Dynamic desktop pictures" },
      {
        type: "p",
        text: "Apple's built-in dynamic wallpapers are HEIC files containing several images plus metadata describing which to show for a given sun position or appearance mode. They are still images on a schedule, genuinely useful, but not motion. Video wallpaper is a different mechanism entirely.",
      },
      { type: "h2", text: "The Lock Screen is a separate surface" },
      {
        type: "p",
        text: `The Lock Screen and Screen Saver are rendered by the system before your session is unlocked, so an app cannot simply draw into them. Apple added APIs that let apps register a video as a system wallpaper asset in ${macwallLockScreenMacOSVersion}; below that version no third-party app can put motion on the Lock Screen, regardless of what it claims. Once registered, macOS plays the loop rather than the app, which is why applying one takes a moment while the system indexes the asset.`,
      },
      { type: "h2", text: "What this means when you pick an app" },
      {
        type: "ul",
        items: [
          "Apps that use the real wallpaper layer behave like a native wallpaper. Apps that float a borderless window behind your icons only imitate one, and break with Mission Control, screenshots, and Spaces.",
          "A native app needs no Screen Recording, Accessibility, or Full Disk Access permission to set a wallpaper. Being asked for those is a signal something unusual is happening.",
          `${macwall.name} uses the system wallpaper APIs on both surfaces. See [Live Lock Screen and Screen Saver](/docs/live-lock-screen-and-screen-saver).`,
        ],
      },
    ],
    faq: [
      {
        question: "Can an app change the Lock Screen wallpaper on older macOS?",
        answer: `Not with video. The API for registering a video wallpaper asset arrived in ${macwallLockScreenMacOSVersion}. Desktop live wallpapers work on ${macwallMinimumMacOSVersion} and later.`,
      },
      {
        question:
          "Why does the wallpaper sometimes need a re-apply after a macOS update?",
        answer:
          "Updates can invalidate cached wallpaper assets. Re-applying rewrites the asset, and logging out forces macOS to reload the whole set.",
      },
      {
        question: "Do live wallpapers appear in screenshots?",
        answer:
          "A full-screen capture includes whatever frame is on screen, exactly like a static wallpaper. Window captures are unaffected.",
      },
    ],
  },

  {
    slug: "hardware-video-decode",
    pathname: "/blog/hardware-video-decode",
    title: "Hardware Video Decode Explained",
    headline: "Hardware video decode, and why it matters for wallpapers",
    description:
      "How VideoToolbox and Apple's media engine decode video without the CPU, why that makes 4K live wallpapers cheap, and when software decode kicks in.",
    keywords: [
      "hardware video decode",
      "videotoolbox",
      "apple media engine",
      "hevc hardware decode mac",
      "software vs hardware decoding",
    ],
    category: "guides",
    excerpt:
      "Apple's media engine can decode supported H.264 and HEVC video in dedicated hardware, reducing the CPU work required for a 4K wallpaper loop.",
    publishedAt: "2026-08-02",
    updatedAt: "2026-08-02",
    sections: [
      {
        type: "p",
        text: "Decoding video means turning compressed data into displayable frames. It can happen in two places: on the general-purpose CPU, or in a fixed-function block of silicon built for exactly this job. Which one your Mac uses is the single biggest factor in what a live wallpaper costs you.",
      },
      { type: "h2", text: "Hardware decode" },
      {
        type: "p",
        text: "Every modern Mac includes a dedicated media engine. Apple exposes it through the **VideoToolbox** framework. Frames are decoded in that block, handed to the GPU as texture surfaces, and composited. The CPU only supervises. This path is dramatically more power-efficient than doing the same math in general-purpose cores, which is why your Mac can play 4K video for hours on battery.",
      },
      { type: "h2", text: "Software decode" },
      {
        type: "p",
        text: "When a codec is not supported in hardware, the decoder falls back to the CPU. Every frame becomes real arithmetic across multiple cores. CPU use climbs, fans may spin up, and battery life drops. Same video, same picture, very different cost.",
      },
      { type: "h2", text: "What decodes in hardware on Mac" },
      {
        type: "ul",
        items: [
          "**H.264 (AVC)**: hardware decoded everywhere. The safest choice.",
          "**HEVC (H.265)**: hardware decoded on modern Macs; smaller files at equal quality.",
          "**ProRes**: hardware decoded on Apple silicon with a media engine. Editing-grade and very large; overkill for a wallpaper.",
          "**AV1**: hardware decode only on the newest Apple silicon. Falls back to software elsewhere.",
          "**VP9 / WebM**: commonly software decoded on macOS. Avoid for wallpapers.",
        ],
      },
      { type: "h2", text: "Why this decides the wallpaper question" },
      {
        type: "p",
        text: "A wallpaper is the one video that plays all day. On the hardware path a 4K loop typically costs a fraction of a percent of CPU, the wallpaper is not what warms your Mac. On the software path the same loop can hold a meaningful slice of several cores indefinitely. This is also why a browser-tab or Electron-based wallpaper tends to cost far more than a native one: extra layers between the file and the media engine, plus a full rendering stack kept alive to display it.",
      },
      { type: "h2", text: "Beyond decoding: not decoding at all" },
      {
        type: "p",
        text: "The cheapest frame is the one never decoded. A well-behaved wallpaper app stops when nothing is visible: display asleep, screen locked, full-screen app in front, or the battery running low. Hardware decode plus aggressive pausing is what makes a live wallpaper genuinely free in practice; the rules are listed in [performance and battery](/docs/performance-and-battery).",
      },
      { type: "h2", text: "Check it on your own Mac" },
      {
        type: "ol",
        items: [
          "Open **Activity Monitor** → **CPU** and watch the wallpaper app while a loop plays.",
          "Switch to **Energy** and read **Energy Impact** over a couple of minutes.",
          "Pause playback and confirm both drop to effectively zero.",
          "Compare against a browser tab playing the same clip, the difference is the point.",
        ],
      },
    ],
    faq: [
      {
        question: "How do I know if my video is hardware decoded?",
        answer:
          "Watch CPU and Energy Impact in Activity Monitor while the loop plays, then compare supported H.264 or HEVC media with an unsupported source. Hardware decoding should reduce sustained CPU work, but the exact reading depends on the Mac, video, displays, and settings.",
      },
      {
        question: "Is HEVC better than H.264 for a wallpaper?",
        answer:
          "Usually yes, roughly half the file size at similar quality, and hardware decoded on modern Macs. Choose H.264 if you need compatibility with very old machines.",
      },
      {
        question: "Does higher frame rate cost more?",
        answer:
          "Yes, proportionally: 60 fps is twice the decode work of 30 fps. For ambient motion, 24–30 fps looks the same and costs half.",
      },
    ],
  },

  {
    slug: "video-formats-and-codecs",
    pathname: "/blog/video-formats-and-codecs",
    title: "Video Formats & Codecs for Wallpapers",
    headline: "Video formats and codecs, explained for wallpapers",
    description:
      "Containers versus codecs, which combinations macOS decodes in hardware, and the exact export settings that make a great live wallpaper loop.",
    keywords: [
      "video codec wallpaper",
      "mp4 vs mov",
      "h264 vs hevc",
      "best video settings live wallpaper",
      "container vs codec",
    ],
    category: "guides",
    excerpt:
      "Encode wallpapers as H.264 or HEVC in an MP4 container, at display resolution, 24–30 fps, with no audio track.",
    publishedAt: "2026-08-02",
    updatedAt: "2026-08-02",
    sections: [
      {
        type: "p",
        text: "Two things get conflated constantly. The **container** is the file wrapper: `.mp4`, `.mov`, `.mkv`, `.webm`. The **codec** is how the picture inside is compressed: H.264, HEVC, ProRes, AV1, VP9. The extension tells you the container; it does not tell you the codec, and the codec is what determines whether your Mac decodes efficiently.",
      },
      { type: "h2", text: "Containers you will meet" },
      {
        type: "ul",
        items: [
          "**MP4**: the universal choice. Broad support, small overhead, works everywhere.",
          "**MOV**: Apple's container. Functionally similar to MP4 and the default from Final Cut and QuickTime.",
          "**M4V**: an MP4 variant from the Apple ecosystem.",
          "**MKV**: flexible and popular for archiving, but the least predictable for native macOS playback.",
          "**WebM**: a web container, usually carrying VP9 or AV1. Poor fit for macOS wallpapers.",
        ],
      },
      { type: "h2", text: "Codecs, ranked for this job" },
      {
        type: "ol",
        items: [
          "**HEVC (H.265)**: best size-to-quality ratio, hardware decoded on modern Macs. First choice.",
          "**H.264 (AVC)**: slightly larger at equal quality, hardware decoded on everything. Safest choice.",
          "**ProRes**: beautiful and enormous. Fine as a master, wasteful as a wallpaper.",
          "**AV1**: excellent compression, but hardware decode only on the newest Apple silicon.",
          "**VP9**: typically software decoded on macOS. Avoid.",
        ],
      },
      { type: "h2", text: "Export recipe for a wallpaper" },
      {
        type: "ul",
        items: [
          "**Container**: MP4.",
          "**Codec**: HEVC, or H.264 if you want maximum compatibility.",
          "**Resolution**: match your display, 3840×2160 for a 4K panel. Never encode above it.",
          "**Frame rate**: 24–30 fps. Ambient motion gains nothing from 60.",
          "**Bitrate**: 8–15 Mbps at 4K is plenty for the slow footage that makes good wallpaper.",
          "**Colour**: Rec. 709, SDR. HDR wallpapers can look washed out or oddly bright next to standard UI.",
          "**Audio**: remove the track entirely.",
          "**Duration**: 5–30 seconds, looping cleanly.",
        ],
      },
      { type: "h2", text: "Making the loop seamless" },
      {
        type: "ol",
        items: [
          "Pick footage with no strong directional change: drifting fog, rain, gentle particle motion, slow pans.",
          "Trim so the first and last frames are visually close.",
          "Crossfade the final half-second into the opening half-second, or mirror the clip for a ping-pong loop.",
          "Preview it looping for a full minute before you commit. Loop points you barely notice once become obvious after ten repeats.",
        ],
      },
      {
        type: "p",
        text: "Ready to use your own file? [Import your own videos](/docs/import-your-own-videos) walks through the drag-and-drop flow.",
      },
    ],
    faq: [
      {
        question: "Is MP4 or MOV better for a live wallpaper?",
        answer:
          "They perform the same on macOS. What matters is the codec inside. MP4 is the more portable wrapper, so prefer it unless you have a reason not to.",
      },
      {
        question: "Should I use a 4K file on a 1080p display?",
        answer:
          "No. You pay extra decode cost for detail the panel cannot show. Encode at the resolution you will actually display.",
      },
      {
        question: "Can I use a GIF as a live wallpaper?",
        answer:
          "You can, but GIF is a terrible video codec, huge files, 256 colours, no hardware decode. Converting to an MP4 loop looks better and costs less.",
      },
    ],
  },
]
