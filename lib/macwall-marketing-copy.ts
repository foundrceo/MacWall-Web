import { LICENSE_MAX_MACS, LICENSE_MIN_MACS } from "@/lib/ai/price-facts"
import {
  macwall,
  macwallBatteryPolicy,
  macwallLockScreenMacOSVersion,
  macwallMinimumMacOSVersion,
  macwallCatalog,
  macwallPlaybackModes,
} from "@/lib/macwall-site"

const systemPlayback = macwallPlaybackModes.systemWallpaper
const appPlayback = macwallPlaybackModes.app

/** User-visible strings for marketing pages (`macwall-marketing/*`). */
export const macwallMarketingCopy = {
  header: {
    navOverview: "Overview",
    navGallery: "Wallpapers",
    navBlog: "Blog",
    navLearn: "Learn",
    navSocials: "Community",
    navSupport: "Help",
    navPricing: "Pricing",
    navFeatures: "Features",
    navChangelog: "What's new",
    navAffiliate: "Affiliate",
    downloadCta: "Download free",
    logoAlt: `${macwall.name} logo`,
  },
  hover: {
    exploreTitle: "Community & news",
    supportEmailTitle: "Get help",
    links: {
      discord: {
        label: "Discord server",
        title: "Chat with other MacWall users",
      },
      supportMail: {
        label: macwall.supportEmail,
        title: "Email us for help",
      },
    },
  },
  interact: {
    /** The H1 names the product ("app") and keeps 4K; the caption under the CTAs is fixed. */
    title: "The live wallpaper app for Mac,",
    titleMuted: "in cinematic 4K.",
    /** The hero poster (the LCP image), also the home page's primaryImageOfPage. */
    heroPosterAlt: `${macwall.name} app playing a 4K live wallpaper on a MacBook desktop`,
    heroLead: `A catalog of ${macwallCatalog.liveCountLabel} live wallpaper entries for your desktop, Lock Screen and screen saver, plus synced lyrics, the Notch Hub and your own videos. A native app that decodes video in hardware and, while it's open, pauses behind full-screen apps.`,
  },
  pricing: {
    buyCta: "Get Pro",
    /** No price here: prices come from lib/pricing/sale-aware-price.ts where they render. */
    priceLine: "Pay once, no subscription.",
  },
  underFooter: {
    title: "Your desktop is a minute away from moving.",
    lead: "Install the app, pick a wallpaper, set it. No account needed.",
  },
  landing: {
    catalogEyebrow: "Browse by genre",
    browseTitle: `Catalog of ${macwallCatalog.liveCountLabel} live wallpaper entries`,
    browseLead:
      "Anime, nature, cars, gaming, space. Preview here. Set in the app.",
    browseLink: "Open the gallery",
    categoriesLabel: `Browse the catalog of ${macwallCatalog.liveCountLabel} entries by category`,
    howEyebrow: "No account. No setup. About a minute.",
    howTitle: "Install, pick, and set",
    bend: {
      eyebrow: "Introducing Bend",
      title: "Close the lid. Watch the desktop frost.",
      lead: "Bend reads your MacBook lid angle: as you close it, the top of the screen frosts and dims, degree for degree. Open it again and everything clears.",
      points: [
        {
          title: "Lid sensor",
          body: "Follows the hinge angle on Apple silicon MacBooks.",
        },
        {
          title: "Drawn live",
          body: "Drawn live over the desktop. Nothing is captured or recorded.",
        },
        {
          title: "On device",
          body: "Runs entirely on your Mac. Nothing uploaded.",
        },
        {
          title: "Your choice",
          body: "Turn it on in Settings → Desktop Extras. Needs an Apple silicon MacBook.",
        },
      ] as const,
    },
    communityEyebrow: "Community",
    communityTitle: "See real Mac setups",
    communityMuted: "Discord and TikTok",
    communityLead: "New clips land on TikTok. Setups and help live in Discord.",
    faqLead: "Licenses, macOS versions, and refunds.",
    contactUs: "Contact us",
    closingMuted: "Free download. Pay once for Pro.",
    featureLockTitle: "Lock Screen",
    featureLockBody: `Live video on ${macwallLockScreenMacOSVersion}. Apple's wallpaper APIs. No extra installers.`,
    featureNativeTitle: "Native settings",
    featureNativeBody:
      "Swift and Metal. Intel through M5. These toggles live in the app.",
    featureNativeChips: [
      "Launch at login",
      macwallBatteryPolicy.pauseBehindFullScreen.label,
      macwallBatteryPolicy.pauseOnBattery.label,
    ] as const,
    /** Three steps, to match the title. */
    steps: [
      {
        id: "download",
        title: "Install the app",
      },
      {
        id: "browse",
        title: "Pick a wallpaper",
      },
      {
        id: "set",
        title: "Click Set",
      },
    ] as const,
    genres: [
      "Anime",
      "Nature",
      "Cars",
      "Gaming",
      "Space",
      "Heroes",
      "Dark",
      "Abstract",
      "Others",
    ] as const,
  },
  /** Home page feature sections (every claim matches the app). */
  home: {
    everything: {
      title: "Everything in the live wallpaper app for Mac",
      lead: "The small things that make it feel like part of macOS.",
      items: [
        {
          icon: "explore",
          title: "Home and Explore",
          body: "A fresh mix of the best each time, 9 categories, and filters for 4K, ultrawide and sound.",
        },
        {
          icon: "set",
          title: "Set Wallpaper",
          body: "Shows Downloading, Applying, then In Use. Right on the button.",
        },
        {
          icon: "search",
          title: "Search",
          body: "Like Spotlight. ⌘↩ sets the highlighted result.",
          shortcut: "⌘K",
        },
        {
          icon: "menubar",
          title: "Menu bar",
          body: "Play, pause, skip and sound without opening a window. ⌃⌥⌘P plays or pauses the wallpaper from any app.",
          shortcut: "⌃⌥⌘P",
        },
        {
          icon: "displays",
          title: "Every display",
          body: "One wallpaper everywhere, or a different one on each screen.",
        },
        {
          icon: "shuffle",
          title: "Shuffle and speed",
          body: "Shuffle every 5 minutes to once a week. Play at 0.5× to 2×.",
        },
        {
          icon: "sound",
          title: "Sound",
          body: "Some wallpapers have sound. Turn it on from the player or the menu bar.",
        },
        {
          icon: "stills",
          title: "Stills",
          body: "Still pictures for your desktop, in Cars, Space, Motivation and Scenery.",
        },
        {
          icon: "library",
          title: "Library",
          body: "Favorites, downloads, your own videos and uploads.",
        },
        {
          icon: "upload",
          title: "Bring your own",
          body: "Try your own videos and pictures privately. With Pro, submit a video to the community.",
        },
        {
          icon: "share",
          title: "Share cards",
          body: "Any wallpaper as a card with a link and a QR code.",
        },
        {
          icon: "help",
          title: "Help on Discord",
          body: "Ask the community and the people who make MacWall. Or email us.",
        },
      ] as const,
    },
    /** One section for the app's headline features. */
    showcase: {
      title: "One app. Every screen.",
      lead: "Desktop, Lock Screen and screen saver from one native Mac app, plus your music and a smarter notch.",
      music: {
        eyebrow: "Music",
        title: "Your song, on your desktop",
        body: "Pick a scene and a lyric style, and what plays in Apple Music, Spotify or another app that reports its song to macOS fills the desktop behind your windows.",
      },
      lockScreen: {
        eyebrow: "Lock Screen",
        title: "Lock Screen ready",
        body: `Lock Screen and screen saver play the same video from the same moment. ${macwallLockScreenMacOSVersion}.`,
        link: {
          href: "/docs/live-lock-screen-and-screen-saver",
          label: "Set up the live Lock Screen",
        },
      },
      bend: {
        eyebrow: "Bend",
        title: "Close the lid. Watch it frost.",
        body: "Bend follows your MacBook's lid angle: the top of the screen frosts and dims as the lid closes. Apple silicon MacBooks.",
        link: { href: "/bend", label: "See how Bend works" },
      },
    },
    playback: {
      title: "Two ways to play",
      lead: `Pick one in ${macwallPlaybackModes.settingsPath}. Switch any time.`,
      /**
       * Marketing name first, then the name Settings shows, so people (and
       * answer engines) can find the mode in the app.
       */
      modes: {
        system: {
          name: systemPlayback.marketing,
          tag: "Recommended",
          body: `MacWall plays it through macOS, like Apple's own. In Settings it's ${systemPlayback.setting}.`,
          runsOn: `${systemPlayback.minimumMacOS} and later`,
        },
        app: {
          name: appPlayback.marketing,
          tag: "More control",
          body: `MacWall plays your desktop, with more settings. In Settings it's ${appPlayback.setting}.`,
          runsOn: `${macwallMinimumMacOSVersion} and later`,
        },
      },
      /**
       * One line per moment, the same moments in both cards and in this
       * order, so the rows line up side by side.
       */
      rows: [
        {
          system: {
            ok: true,
            text: "Keeps playing after you quit MacWall or restart",
          },
          app: {
            ok: false,
            text: "Desktop waits for MacWall after a quit or restart",
          },
        },
        {
          system: {
            ok: true,
            text: "No MacWall CPU use once you quit the app",
          },
          app: { ok: false, text: "MacWall stays open to play your desktop" },
        },
        {
          system: {
            ok: true,
            text: "Lock Screen and screen saver match the desktop",
          },
          app: {
            ok: true,
            text: "A different Lock Screen wallpaper with Lock Screen Only, on Apple silicon Macs",
          },
        },
        {
          system: { ok: true, text: "Sound plays on the Lock Screen" },
          app: { ok: false, text: "Sound is muted on the Lock Screen" },
        },
      ],
    },
  },
  footer: {
    /** Under the brand in the footer. */
    blurb: "Cinematic live wallpapers, built for Mac.",
    shopTitle: "Store",
    exploreTitle: "Explore",
    compareTitle: "Compare",
    categoriesTitle: "Wallpapers",
    connectTitle: "Connect",
    shop: {
      buy: "Get Pro",
      pricing: "Pricing",
      download: "Download",
    },
    explore: {
      blog: "Blog",
      liveWallpaper: "Live Wallpaper for Mac",
      lockScreen: "Lock Screen Wallpaper",
    },
    legal: {
      hub: "Legal",
      privacy: "Privacy Policy",
      terms: "Terms of Service",
    },
    connect: {
      affiliate: "Affiliate Program",
    },
    org: {
      name: macwall.name,
      website: "macwall.app",
    },
    copyrightName: macwall.name,
    disclaimerBullets: [
      `${macwall.name} Pro is a one-time payment. See Pricing for current options.`,
      "You'll need a compatible Mac, a recent macOS build, and an internet connection for catalog sync, updates, and license checks.",
      `Pro features, Lock Screen motion, and catalog size can vary by region and macOS version. One Pro license covers the number of Macs you buy it for, from ${LICENSE_MIN_MACS} to ${LICENSE_MAX_MACS}.`,
      `Using ${macwall.name} means you agree to the Terms of Service and Privacy Policy linked in the footer.`,
    ],
  },
} as const
