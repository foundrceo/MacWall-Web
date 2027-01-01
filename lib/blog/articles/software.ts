import { sourcesBlocks, type PageSource } from "@/lib/content/sources"
import type { BlogArticleInput } from "@/lib/content/types"
import { macwallMinimumMacOSRequirementOrLater } from "@/lib/macwall-site"

/**
 * Other people's software. Every fact comes from the project's own README,
 * license file or product page, read on `READ`. None of it was installed by
 * us, and each post says so. Read the source again before changing a line.
 */
const READ = "2026-12-26"

const source = (name: string, publisher: string, url: string): PageSource => ({
  name,
  publisher,
  url,
  accessed: READ,
})

const URLS = {
  wallpaperMachine: "https://github.com/MMFoundation/WallpaperMachine",
  mirage: "https://github.com/laobamac/MirageWallpaper",
  phosphene: "https://github.com/kageroumado/phosphene",
  liveWallpaper: "https://github.com/thusvill/LiveWallpaperMacOS",
  loomscreen: "https://github.com/Paradox07127/macos-wallpaperengine",
  phonto: "https://github.com/museslabs/phonto",
  wallnetic: "https://github.com/fatihkan/wallnetic",
  baoLiveWallpaper: "https://github.com/ducbao414/live-wallpaper",
  wallpaperPlay: "https://github.com/nhiroyasu/wallpaper-play",
  wallpaperPlayStore:
    "https://apps.apple.com/us/app/wallpaper-play/id1638457121?mt=12",
  muro: "https://github.com/MrRockySL/Muro",
  aerial: "https://github.com/AerialScreensaver/Aerial",
  plash: "https://sindresorhus.com/plash",
  plashRepo: "https://github.com/sindresorhus/Plash",
  phontoInteractive:
    "https://museslabs.org/docs/phonto/interactive-wallpapers/",
  phontoLockScreens: "https://museslabs.org/docs/phonto/lock-screens/",
  backdropGuide: "https://cindori.com/how-to/interactive-wallpapers-mac",
  liveWall: "https://store.steampowered.com/app/4681350",
  walluxEffects: "https://wallux.app/guides/effects",
  rainmeter: "https://www.rainmeter.net/",
  deskset: "https://github.com/jokyme/Deskset",
  desksetCompatibility:
    "https://github.com/jokyme/Deskset/blob/HEAD/docs/COMPATIBILITY.md",
  ubersicht: "https://tracesof.net/uebersicht/",
  widgetsack: "https://github.com/gyng/widgetsack",
  geekTool: "https://www.tynsoe.org/geektool/",
  appleGatekeeper: "https://support.apple.com/en-us/102445",
  appleWidgets:
    "https://support.apple.com/guide/mac-help/add-and-customize-widgets-mchl52be5da5/mac",
} as const

export const softwareArticles: BlogArticleInput[] = [
  {
    slug: "open-source-live-wallpaper-mac",
    pathname: "/blog/open-source-live-wallpaper-mac",
    title: "Open-Source Live Wallpaper Apps for Mac",
    headline: "Nine Open-Source Live Wallpaper Apps for Mac",
    description:
      "Nine live wallpaper apps for Mac with public code, compared by license, macOS version, chip and Lock Screen support, from each project's own README.",
    excerpt:
      "Which projects are really open source, which run on your Mac, and which ones macOS will stop the first time you open them.",
    category: "comparisons",
    publishedAt: READ,
    keywords: [
      "open source live wallpaper mac",
      "live wallpaper macos github",
      "mac live wallpaper github",
      "open source live wallpaper app macos",
      "video wallpaper mac github",
      "macos animated wallpaper github",
    ],
    sections: [
      {
        type: "p",
        text: `**For your own videos on macOS 26 or later, start with [Phosphene](${URLS.phosphene}), an open-source live wallpaper app for Mac under the MIT license. For Wallpaper Engine scenes, look at [WallpaperMachine](${URLS.wallpaperMachine}) or [Mirage](${URLS.mirage}). On an older Mac, [Wallnetic](${URLS.wallnetic}) runs on macOS 13 and Intel.** All nine apps below cost nothing.`,
      },
      {
        type: "p",
        text: "We make MacWall, which is a paid app and not open source. We read each project's README and license on 26 December 2026. We did not install any of these apps, so this page says nothing about how well they run.",
      },
      { type: "h2", text: "License, macOS version and chip", id: "compare" },
      {
        type: "table",
        columns: ["App", "License", "Needs", "Latest release"],
        rows: [
          [
            `[WallpaperMachine](${URLS.wallpaperMachine})`,
            "GPL-3.0",
            "macOS 15, Apple silicon",
            "1.24.0, 23 December 2026",
          ],
          [
            `[Mirage](${URLS.mirage})`,
            "GPL-3.0",
            "macOS 14.2, Apple silicon or Intel",
            "1.1.7, 21 December 2026",
          ],
          [
            `[Phosphene](${URLS.phosphene})`,
            "MIT",
            "macOS 26, Apple silicon or Intel",
            "1.13.1, 19 December 2026",
          ],
          [
            `[Loomscreen](${URLS.loomscreen})`,
            "MIT",
            "macOS 14.6; the Pro edition needs Apple silicon",
            "1.1.3, 19 December 2026",
          ],
          [
            `[LiveWallpaper](${URLS.liveWallpaper}) by thusvill`,
            "GPL-3.0 or later",
            "macOS 14; chip not stated",
            "2.4, 25 December 2026",
          ],
          [
            `[Wallnetic](${URLS.wallnetic})`,
            "MIT",
            "macOS 13, Apple silicon or Intel",
            "1.6.0, 14 December 2026",
          ],
          [
            `[phonto](${URLS.phonto})`,
            "GPL-3.0 or later",
            "macOS 14.2; chip not stated",
            "0.6.0, 11 December 2026",
          ],
          [
            `[LiveWallpaper](${URLS.baoLiveWallpaper}) by Bao Nguyen`,
            "MIT",
            "macOS 13; chip not stated",
            "1.2.0, 7 June 2026",
          ],
          [
            `[Wallpaper Play](${URLS.wallpaperPlay})`,
            "MIT",
            `macOS 11, per the [App Store](${URLS.wallpaperPlayStore})`,
            "1.9.1, 26 May 2026, on the App Store",
          ],
        ],
        caption:
          "From each project's README, license file and release page, read 26 December 2026. The macOS version is the oldest one supported.",
      },
      {
        type: "p",
        text: `Two different apps are called LiveWallpaper. Check the developer's name before you download one. [Aerial 4](${URLS.aerial}) is open source too (MIT, macOS 26 or later). It is left out of the table because its main job is Apple's aerial videos, as a screen saver and wallpaper.`,
      },
      {
        type: "p",
        text: "Moving from Windows? Lively Wallpaper is open source too, but it has no Mac version. See [which free Mac apps can replace Lively](/alternatives/lively-wallpaper-mac), sorted by what you used it for.",
      },
      { type: "h2", text: "What each app plays", id: "what-they-play" },
      {
        type: "table",
        columns: ["App", "Plays", "Moving Lock Screen"],
        rows: [
          [
            "WallpaperMachine",
            "Wallpaper Engine scenes, videos and web pages; your own videos and pictures",
            "Experimental, macOS 26 or later, off by default",
          ],
          [
            "Mirage",
            "Wallpaper Engine scenes, videos and web pages",
            "Yes, with one method for macOS 14.2 and another for macOS 26",
          ],
          [
            "Phosphene",
            "Your own videos, and videos it makes from Wallpaper Engine wallpapers",
            "Yes",
          ],
          [
            "Loomscreen",
            "Videos, web pages and Apple's aerials; Wallpaper Engine scenes in the Pro edition",
            "Through its System Wallpaper option, macOS 26 or later",
          ],
          [
            "LiveWallpaper (thusvill)",
            "MP4 and MOV files",
            "No, a still image",
          ],
          [
            "Wallnetic",
            "GIF, WebM, MP4, MOV and M4V files",
            "No, a still frame",
          ],
          [
            "phonto",
            "Videos, YouTube links and interactive shaders, all from Terminal",
            `Yes, by [adding your video to Apple's aerials](${URLS.phontoLockScreens})`,
          ],
          [
            "LiveWallpaper (Bao Nguyen)",
            "Videos, with a mixer for rain, fire and other sounds",
            "Not mentioned",
          ],
          [
            "Wallpaper Play",
            "Videos, YouTube, websites and a camera",
            "Not mentioned",
          ],
        ],
      },
      {
        type: "p",
        text: "Phosphene plays video through private parts of macOS, and Mirage's macOS 26 Lock Screen method is reverse-engineered. Both projects warn that a system update can affect this. Check the project's latest release before you update your Mac.",
      },
      {
        type: "p",
        text: "WallpaperMachine lets you browse the Steam Workshop without signing in, but downloads need a Steam account that owns Wallpaper Engine. Scenes also use shared files from the copy you own. [Using Wallpaper Engine files on a Mac](/blog/wallpaper-engine-files-mac) covers the other routes.",
      },
      {
        type: "h2",
        text: "Will macOS let you open it?",
        id: "first-launch",
      },
      {
        type: "p",
        text: `[macOS checks](${URLS.appleGatekeeper}) apps from outside the App Store for a known developer's signature and for notarization, which means Apple scanned the app and found no known malware. A project can be honest and still skip this, because it takes a paid Apple developer account.`,
      },
      {
        type: "ul",
        items: [
          "**Notarized, per the README**: WallpaperMachine (releases after 1.8.2), Mirage, Loomscreen and Bao Nguyen's LiveWallpaper.",
          "**On the Mac App Store**: Wallpaper Play and Wallnetic. Loomscreen has a smaller App Store edition that isn't in every region yet.",
          "**Not notarized**: Wallnetic's direct download, and thusvill's LiveWallpaper. Both READMEs give a Terminal command that removes the download warning.",
          "**Not stated in the README**: Phosphene and phonto.",
        ],
      },
      {
        type: "p",
        text: "That Terminal command turns off a safety check for the app. If you don't want to do that, take Wallnetic from the App Store, or choose a notarized app.",
      },
      {
        type: "h2",
        text: "Public code, but not open source",
        id: "not-open-source",
      },
      {
        type: "ul",
        items: [
          `**[Muro](${URLS.muro})** is free and you can read its code. Its license, PolyForm Shield, doesn't allow using the code in a competing product, so Muro calls itself source available. It isn't notarized, so macOS blocks its first launch.`,
          `**[Plash](${URLS.plashRepo})** turns a website into your wallpaper and is still free. Its GitHub page says it is no longer open source. See [Plash compared with MacWall](/alternatives/plash).`,
        ],
      },
      { type: "h2", text: "How to check a project yourself", id: "check" },
      {
        type: "ol",
        items: [
          "Open the LICENSE file. If there is none, you have no clear right to reuse or change the code, even when the README says open source.",
          "Open Releases and read the date and notes of the newest one. Look for your macOS version.",
          "Look for a signed or notarized download, or an App Store link.",
          "Search the Issues page for your Mac model, external displays or sleep, whichever matters to you.",
        ],
      },
      {
        type: "h2",
        text: "When a paid app makes more sense",
        id: "paid-app",
      },
      {
        type: "p",
        text: `Choose open source if you want to read the code, build it yourself or pay nothing. [MacWall](/download) suits you if you want a [ready library of loops, most labeled 4K](/blog/live-wallpaper-data), song scenes with lyrics, and someone to email when it goes wrong. It needs ${macwallMinimumMacOSRequirementOrLater} and is a [one-time purchase](/pricing) after a 3-day trial. The [table of Mac wallpaper apps](/compare) lists more paid and free options.`,
      },
      ...sourcesBlocks([
        source("WallpaperMachine", "GitHub", URLS.wallpaperMachine),
        source("Mirage", "GitHub", URLS.mirage),
        source("Phosphene", "GitHub", URLS.phosphene),
        source("Loomscreen", "GitHub", URLS.loomscreen),
        source("LiveWallpaper by thusvill", "GitHub", URLS.liveWallpaper),
        source("Wallnetic", "GitHub", URLS.wallnetic),
        source("phonto", "GitHub", URLS.phonto),
        source("Lock screens", "phonto docs", URLS.phontoLockScreens),
        source("LiveWallpaper by Bao Nguyen", "GitHub", URLS.baoLiveWallpaper),
        source("Wallpaper Play", "GitHub", URLS.wallpaperPlay),
        source("Wallpaper Play", "Mac App Store", URLS.wallpaperPlayStore),
        source("Muro", "GitHub", URLS.muro),
        source("Plash", "GitHub", URLS.plashRepo),
        source("Aerial", "GitHub", URLS.aerial),
        source(
          "Safely open apps on your Mac",
          "Apple Support",
          URLS.appleGatekeeper
        ),
      ]),
    ],
    faq: [
      {
        question: "Which open-source live wallpaper app works on an Intel Mac?",
        answer:
          "Mirage (macOS 14.2 or later), Wallnetic (macOS 13 or newer) and Phosphene (macOS 26 or later) all list Intel support. Loomscreen's Lite edition ships for Intel too, but its README says it hasn't been tested on an Intel Mac.",
      },
      {
        question: "Can I install one with Homebrew?",
        answer:
          "Yes. The READMEs give Homebrew commands for WallpaperMachine, Phosphene, phonto and both apps called LiveWallpaper. Copy the command from the project's own page, since some need the developer's own tap.",
      },
      {
        question: "Is MacWall open source?",
        answer:
          "No. MacWall is a paid Mac app with a 3-day trial, and its code isn't public.",
      },
    ],
  },
  {
    slug: "interactive-wallpaper-mac",
    pathname: "/blog/interactive-wallpaper-mac",
    title: "Interactive Wallpaper on Mac: What Works",
    headline: "Interactive Wallpapers on a Mac: Apps That Follow Your Cursor",
    description:
      "macOS has no wallpaper that follows your cursor, but several Mac apps do. See what each one reacts to, which macOS it needs and what it can't do.",
    excerpt:
      "Stir a pond, tilt a scene or click a web page behind your windows: what each Mac app says it can do, and the setting that gets in the way.",
    category: "comparisons",
    publishedAt: READ,
    keywords: [
      "interactive wallpaper mac",
      "interactive wallpaper macbook",
      "interactive wallpaper macos",
      "mac wallpaper interactive",
      "mouse reactive wallpaper mac",
      "wallpaper that follows cursor mac",
    ],
    sections: [
      {
        type: "p",
        text: `**To get an interactive wallpaper on a Mac, you need an app. On macOS 26 with Apple silicon, [Backdrop](${URLS.backdropGuide}) has scenes that follow your cursor and clicks. [Muro](${URLS.muro}) is free and runs on macOS 14 and Intel. [Plash](${URLS.plash}) makes a web page you can click your wallpaper.** Apple's own wallpapers change with the time of day or as you unlock, not with the pointer.`,
      },
      {
        type: "p",
        text: "MacWall, the app we make, is not an interactive wallpaper app: its wallpapers are video loops and ignore the cursor. The one exception is the moving background of a [music scene](/blog/music-wallpaper-mac), which makes way for the pointer while a song plays. The details below come from each developer's own pages, read on 26 December 2026. We haven't tested these apps.",
      },
      {
        type: "h2",
        text: "Apps with interactive wallpapers",
        id: "apps",
      },
      {
        type: "table",
        columns: ["App", "What it reacts to", "Needs"],
        rows: [
          [
            `[Backdrop 3](${URLS.backdropGuide})`,
            "Cursor, clicks, drags and music, on the desktop and Lock Screen",
            "macOS 26 and Apple silicon for interactive scenes",
          ],
          [
            `[Muro](${URLS.muro})`,
            "Pointer, clicks and your Mac's sound, on the desktop only",
            "macOS 14, Apple silicon or Intel",
          ],
          [
            `[LiveWall](${URLS.liveWall})`,
            "Cursor in Wallpaper Engine scenes with parallax; mouse and clicks in web wallpapers",
            "macOS 14, Apple silicon or Intel",
          ],
          [
            `[WallpaperMachine](${URLS.wallpaperMachine})`,
            "Cursor, in Wallpaper Engine scenes made to follow it",
            "macOS 15 and Apple silicon",
          ],
          [
            `[phonto](${URLS.phontoInteractive})`,
            "Pointer, clicks, keyboard, battery and sound; you start it from Terminal",
            "macOS 14.2",
          ],
          [
            `[Wallux](${URLS.walluxEffects})`,
            "Cursor: Brush Reveal uncovers a second wallpaper under the first",
            "Not stated in its guide",
          ],
          [
            `[Plash](${URLS.plash})`,
            "Whatever the web page does, once you turn on Browsing Mode",
            "macOS 26.4 from the App Store; older versions on its site",
          ],
        ],
        caption:
          "From each developer's own pages, read 26 December 2026. The macOS version is the oldest one supported.",
      },
      {
        type: "p",
        text: "Backdrop, LiveWall and Wallux are paid apps. Backdrop is free to try, and Wallux has a 7-day trial. Muro, WallpaperMachine, phonto and Plash cost nothing. Muro isn't notarized by Apple, so macOS blocks it the first time you open it.",
      },
      {
        type: "h2",
        text: "Pick by the effect you want",
        id: "pick-by-effect",
      },
      {
        type: "ul",
        items: [
          "**Water, ink or fish that answer the pointer**: Backdrop names Ink Fluid and Koi Pond among its scenes. Each scene has an energy label, so you can avoid the heavy ones on battery.",
          "**A picture that shifts as you move the mouse**: this is parallax. Look for Wallpaper Engine scenes made with it, and play them in LiveWall or WallpaperMachine. [Moving a Wallpaper Engine library to a Mac](/alternatives/wallpaper-engine) explains what you need to own.",
          "**A dashboard, calendar or page you can click**: Plash. Browsing Mode has to be on before the page takes your clicks. For small panels instead of a full page, see [Rainmeter-style widgets on a Mac](/blog/rainmeter-for-mac).",
          "**Something you code yourself**: phonto runs GLSL shaders, Muro imports an HTML page, and Plash shows any page you host.",
        ],
      },
      {
        type: "h2",
        text: "Stop your windows flying away when you click",
        id: "click-wallpaper",
      },
      {
        type: "p",
        text: `By default, macOS moves every window aside when you click the wallpaper. That gets in the way of a wallpaper meant to be clicked. [Apple's guide](${URLS.appleWidgets}) names the setting that changes it:`,
      },
      {
        type: "ol",
        items: [
          "Open **System Settings** and click **Desktop & Dock**.",
          "Find **Click wallpaper to show desktop**, the wording in macOS 27.3. Apple's guide calls it **Click wallpaper to reveal desktop**.",
          "Choose **Only in Stage Manager**.",
        ],
      },
      {
        type: "p",
        text: "If a scene moves but ignores the pointer in Backdrop, its guide says to open Settings > Displays and set Desktop Motion to Responsive. Desktop icons can also catch your clicks before the wallpaper does.",
      },
      {
        type: "h2",
        text: "Does an interactive wallpaper use more power?",
        id: "power",
      },
      {
        type: "p",
        text: "It can. A video loop is already drawn, and your Mac only has to decode it. An interactive scene is drawn as you watch. Muro's README says its interactive wallpapers use more processor time and memory than its live ones. Backdrop says its scenes stop drawing when nothing moves.",
      },
      {
        type: "p",
        text: "Your own Mac gives the best answer. Open Activity Monitor, note the CPU figure with the wallpaper still, then move the pointer for a minute and look again. [How to read live wallpaper CPU use](/blog/live-wallpaper-cpu-usage-mac) walks through it.",
      },
      {
        type: "h2",
        text: "If you want movement, not interaction",
        id: "music-instead",
      },
      {
        type: "p",
        text: "[MacWall](/download) may still fit if what you want is a desktop that feels alive. It plays video loops, shows album art and lyrics for the song that is on, and its Edge Glow light can [follow the beat](/blog/audio-reactive-wallpaper-mac). Its video loops never respond to the mouse; only the moving background of a music scene does. For the difference between video, dynamic and aerial wallpapers, see [the types of moving wallpaper](/blog/dynamic-wallpaper-vs-live-wallpaper-mac).",
      },
      ...sourcesBlocks([
        source("Interactive Wallpapers for Mac", "Cindori", URLS.backdropGuide),
        source("Muro", "GitHub", URLS.muro),
        source("LiveWall for Mac", "Steam", URLS.liveWall),
        source("WallpaperMachine", "GitHub", URLS.wallpaperMachine),
        source("Interactive wallpapers", "phonto docs", URLS.phontoInteractive),
        source(
          "Interactive wallpaper effects guide",
          "Wallux",
          URLS.walluxEffects
        ),
        source("Plash", "Sindre Sorhus", URLS.plash),
        source(
          "Add and customize widgets on Mac",
          "Apple Support",
          URLS.appleWidgets
        ),
      ]),
    ],
    faq: [
      {
        question: "Does macOS have interactive wallpapers built in?",
        answer:
          "Apple's guides describe none that follow the pointer. Dynamic Wallpapers change with the time of day, and aerials on macOS 26 and 27 move as you lock or unlock.",
      },
      {
        question: "Can MacWall react to my mouse?",
        answer:
          "Its wallpapers can't. They are video loops, which don't respond to the cursor or to clicks. While a song plays, the moving background of a music scene makes way for the pointer if Follow the Pointer is on.",
      },
      {
        question: "Can an interactive wallpaper run on the Lock Screen?",
        answer:
          "Backdrop says its scenes stay interactive there on macOS 26. Muro says its interactive wallpapers work on the desktop only.",
      },
    ],
  },
  {
    slug: "rainmeter-for-mac",
    pathname: "/blog/rainmeter-for-mac",
    title: "Rainmeter for Mac: What to Use Instead",
    headline: "Rainmeter for Mac: What to Use Instead",
    description:
      "Rainmeter only runs on Windows. Deskset loads Rainmeter skins on a Mac, and Übersicht, GeekTool or Apple's widgets cover clocks and system stats.",
    excerpt:
      "One Mac app reads .rmskin files. The others start fresh. Here is which to pick, with each one's license and macOS version.",
    category: "comparisons",
    publishedAt: READ,
    keywords: [
      "rainmeter for mac",
      "rainmeter for macos",
      "rainmeter alternative for mac",
      "rainmeter equivalent for mac",
      "does rainmeter work on mac",
      "rainmeter skins for mac",
      "übersicht mac widgets",
    ],
    sections: [
      {
        type: "p",
        text: `**There is no Rainmeter for Mac: [Rainmeter](${URLS.rainmeter}) 5 needs Windows 10 or 11. To use Rainmeter skins on a Mac, try [Deskset](${URLS.deskset}), which opens .rmskin and .ini files on macOS 14 or newer.** If you only want a clock, the weather or your calendar on the desktop, the widgets built into macOS may be enough.`,
      },
      {
        type: "p",
        text: "These facts come from each project's own pages, read on 26 December 2026. We haven't tested the apps.",
      },
      {
        type: "h2",
        text: "Rainmeter alternatives for Mac",
        id: "alternatives",
      },
      {
        type: "table",
        columns: ["App", "Best for", "Needs", "License"],
        rows: [
          [
            `[Deskset](${URLS.deskset})`,
            "Running skins you already have, or ready-made widgets",
            "macOS 14, Apple silicon or Intel",
            "GPL-3.0; optional paid Pro features",
          ],
          [
            `[Übersicht](${URLS.ubersicht})`,
            "Writing your own widgets in JavaScript",
            "macOS 12",
            "GPL-3.0 or later",
          ],
          [
            `[widgetsack](${URLS.widgetsack})`,
            "Arranging widgets in a visual editor",
            "macOS 14.6 and Apple silicon; the Mac version is a preview",
            "Apache-2.0 or MIT",
          ],
          [
            `[GeekTool](${URLS.geekTool})`,
            "Showing a script's output, a log file or a web page",
            "Not stated on its page",
            "CC BY-NC-ND 4.0, not open source",
          ],
          [
            `[Widgets in macOS](${URLS.appleWidgets})`,
            "Clock, weather, calendar and reminders with nothing to install",
            "Built in",
            "Part of macOS",
          ],
        ],
        caption:
          "From each project's own pages, read 26 December 2026. The macOS version is the oldest one supported.",
      },
      {
        type: "h2",
        text: "Move your Rainmeter skins to a Mac",
        id: "move-skins",
      },
      {
        type: "p",
        text: "Deskset is a separate project, not made by the Rainmeter team. Its README says it opens .rmskin packages, .zip archives, .ini files and skin folders, and that this part stays free. Before you copy a whole setup across, check three things:",
      },
      {
        type: "ul",
        items: [
          "**Plugins.** Skins that depend on Windows plugins (DLL files) or programs won't fully work. Deskset still loads the skin and lists what is missing under Compatibility Notes.",
          "**Fonts.** Windows fonts are swapped for similar Mac ones, so text can end up wider or narrower.",
          "**Sensors.** Temperatures and fan speeds depend on the Mac model, and the project calls them approximate.",
        ],
      },
      {
        type: "p",
        text: `The project keeps a long [compatibility guide](${URLS.desksetCompatibility}) to the differences from Windows. Start with one simple skin, such as a clock, then add the rest.`,
      },
      {
        type: "p",
        text: "**Check what you download.** The Mac preview of widgetsack isn't signed by Apple, so macOS blocks it the first time. Its README links to steps for opening it.",
      },
      {
        type: "p",
        text: "**Treat a skin like a program.** Deskset's README warns that skins can run scripts, open web pages and execute commands. Only install skins from people you trust.",
      },
      {
        type: "h2",
        text: "Try Apple's widgets first",
        id: "apple-widgets",
      },
      {
        type: "ol",
        items: [
          "Control-click the wallpaper and choose **Edit Widgets**.",
          "Search, or click a category.",
          "Drag a widget to a place on the desktop, then click **Done**.",
          "Control-click a widget on the desktop to change its size or what it shows.",
        ],
      },
      {
        type: "p",
        text: "To keep widgets in full color while you work, open System Settings > Desktop & Dock, go to Widgets and set **Dim widgets on desktop** to **Never**. Apple's widgets are fixed designs: you can't restyle one the way you can a Rainmeter skin.",
      },
      {
        type: "h2",
        text: "Which one should you pick?",
        id: "which-one",
      },
      {
        type: "ul",
        items: [
          "**You have a folder of skins**: Deskset.",
          "**You know HTML and a little JavaScript**: Übersicht. A widget is one file that runs a command and draws the result.",
          "**You have shell scripts already**: GeekTool or Übersicht.",
          "**You want it done in five minutes**: Apple's widgets.",
        ],
      },
      {
        type: "h2",
        text: "Add a moving background behind them",
        id: "moving-background",
      },
      {
        type: "p",
        text: "Many Rainmeter desktops pair widgets with an animated wallpaper. That is a separate job on a Mac. [MacWall](/download) plays video wallpapers and doesn't run skins or custom widgets. It is paid after a 3-day trial; [how to set a live wallpaper](/blog/how-to-set-live-wallpaper-mac) has the steps. If you'd rather have public code, see the [open-source live wallpaper apps](/blog/open-source-live-wallpaper-mac). If you want a wallpaper that answers the mouse, see [interactive wallpapers on a Mac](/blog/interactive-wallpaper-mac).",
      },
      {
        type: "p",
        text: "Choose a calm picture under text. Widgets with thin type are hard to read over a busy or bright scene, the same problem as [menu bar contrast](/blog/menu-bar-wallpaper-contrast-mac).",
      },
      ...sourcesBlocks([
        source("Rainmeter", "Rainmeter Team", URLS.rainmeter),
        source("Deskset", "GitHub", URLS.deskset),
        source(
          "Deskset compatibility guide",
          "GitHub",
          URLS.desksetCompatibility
        ),
        source("Übersicht", "Felix Hageloh", URLS.ubersicht),
        source("widgetsack", "GitHub", URLS.widgetsack),
        source("GeekTool", "Tynsoe", URLS.geekTool),
        source(
          "Add and customize widgets on Mac",
          "Apple Support",
          URLS.appleWidgets
        ),
      ]),
    ],
    faq: [
      {
        question: "Does Rainmeter work on a Mac?",
        answer:
          "No. Rainmeter's site describes it as a Windows desktop tool, and version 5 needs Windows 11 or 64-bit Windows 10. Deskset, a separate Mac app, can open many Rainmeter skins.",
      },
      {
        question: "Is there a free Rainmeter alternative for Mac?",
        answer:
          "Yes. Übersicht and widgetsack are free and open source, and the widgets in macOS cost nothing. Deskset's skin engine and basic widgets are free, with an optional paid Pro version.",
      },
      {
        question: "Can MacWall load Rainmeter skins?",
        answer:
          "No. MacWall plays video wallpapers and has its own music and notch features. It doesn't open .rmskin or .ini files.",
      },
    ],
  },
]
