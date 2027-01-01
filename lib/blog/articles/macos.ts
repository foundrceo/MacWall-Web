import { blogSources } from "@/lib/blog/sources"
import { sourcesBlocks, type PageSource } from "@/lib/content/sources"
import type { BlogArticleInput } from "@/lib/content/types"
import {
  macwallCatalog,
  macwallImportFormatsLabel,
  macwallLockScreenMacOSVersion,
  macwallMinimumMacOSVersion,
  macwallPlaybackModes,
  macwallSupportedMacOS,
  macwallTrial,
} from "@/lib/macwall-site"

/** Apple pages reopened on 26 December 2026; the claims below still match. */
const reread = (source: PageSource): PageSource => ({
  ...source,
  accessed: "2026-12-26",
})

export const macosArticles: BlogArticleInput[] = [
  {
    slug: "macos-wallpapers",
    pathname: "/blog/macos-wallpapers",
    title: "macOS Wallpapers from Sonoma to Golden Gate",
    headline: "macOS wallpapers: Golden Gate, Tahoe, Sequoia and Sonoma",
    description:
      "Where to find the wallpapers in macOS 27 Golden Gate, Tahoe, Sequoia and Sonoma, what each version includes, where the files live, and which ones run MacWall.",
    excerpt:
      "Every wallpaper category in macOS 27, Tahoe, Sequoia and Sonoma, where the files live, how they changed, and how to add motion.",
    category: "macos",
    publishedAt: "2026-11-06",
    updatedAt: "2026-12-26",
    keywords: [
      "macos wallpapers",
      "macos 27 wallpaper",
      "macos tahoe wallpaper",
      "macos sequoia wallpaper",
      "macos 26 wallpaper",
      "macos golden gate wallpaper",
      "macos default wallpaper",
      "macos tahoe wallpapers download",
      "macos tahoe live wallpaper",
      "macos tahoe lock screen wallpaper",
      "macos sonoma live wallpaper",
      "sonoma animated wallpaper",
    ],
    sections: [
      {
        type: "p",
        text: "**The wallpapers that come with macOS 27 Golden Gate, macOS 26 Tahoe and macOS 15 Sequoia are all in System Settings > Wallpaper, grouped into categories: Dynamic Wallpapers, aerials, Shuffle Aerials, Pictures and Colors, plus your own photos.** macOS 27 adds a Mac category. On Tahoe and later the aerials animate as you lock or unlock; on Sequoia they are still images on the desktop. MacWall runs on Sequoia and later; it doesn't run on Sonoma.",
      },
      {
        type: "p",
        text: "This page compares macOS 27, 26 and 15 from Apple's own help pages, read on 26 December 2026, with macOS 14 Sonoma at the end. Apple doesn't publish a list of every wallpaper's name, so for the exact set on your Mac, open Wallpaper settings and scroll.",
      },
      { type: "h2", text: "Where to find them" },
      {
        type: "ol",
        items: [
          "Open **System Settings** from the Apple menu.",
          "Click **Wallpaper** in the sidebar.",
          "Scroll through Apple's categories, listed by version below.",
          "Click a thumbnail to apply it. Aerials and some other wallpapers download the first time you choose them.",
        ],
      },
      { type: "h2", text: "Wallpaper categories by macOS version" },
      {
        type: "table",
        columns: [
          "Category",
          "macOS 27 Golden Gate",
          "macOS 26 Tahoe",
          "macOS 15 Sequoia",
        ],
        rows: [
          ["Dynamic Wallpapers", "Yes", "Yes", "Yes"],
          ["Your Photos", "Yes", "Yes", "Add Photo, Add Folder or Album"],
          [
            "Landscape, Cityscape, Underwater, Earth aerials",
            "Animate as you lock or unlock",
            "Animate as you lock or unlock",
            "Still images on the desktop",
          ],
          ["Mac", "Yes", "No", "No"],
          ["Shuffle Aerials", "Yes", "Yes", "Yes"],
          ["Pictures", "Yes", "Yes", "Yes"],
          ["Colors", "Yes", "Yes", "Yes"],
          [
            "Clock Appearance",
            "In Wallpaper settings",
            "In Wallpaper settings",
            "In Lock Screen settings",
          ],
        ],
        caption:
          "From Apple Support's Customize the wallpaper and Wallpaper settings pages for each version, read 26 December 2026.",
      },
      { type: "h2", text: "macOS 27 Golden Gate wallpapers", id: "macos-27" },
      {
        type: "p",
        text: 'macOS 27 keeps Tahoe\'s categories and adds **Mac**: Apple describes it as animated gradient pill shapes that spell "Mac", and you choose their color. It appears as a screen saver too, where the shapes shift through color tones. As on Tahoe, the aerials animate as you lock or unlock, and the aerial you pick is also your screen saver by default.',
      },
      {
        type: "p",
        text: "Apple's own summary of macOS 27 mentions one more change that affects how a wallpaper looks: you can customize Liquid Glass, from ultraclear to fully tinted, in Appearance settings. A tinted setting lets less of the wallpaper show through menus and the Dock. macOS 27 runs only on Macs with Apple silicon.",
      },
      { type: "h2", text: "macOS 26 Tahoe wallpapers", id: "macos-tahoe" },
      {
        type: "p",
        text: "Tahoe brought the categories macOS 27 builds on: Apple's Tahoe designs alongside Dynamic Wallpapers, Your Photos, the Landscape, Cityscape, Underwater and Earth aerials, Shuffle Aerials, Pictures and Colors. It is the version where aerial wallpapers started animating as you lock or unlock, with the aerial you choose also your screen saver by default, and where **Clock Appearance** moved into Wallpaper settings to set the large clock's font, weight and placement.",
      },
      {
        type: "p",
        text: "Tahoe is also where a live Lock Screen became possible for apps. The Lock Screen is drawn by the system before you log in, so an app can't simply paint over it. MacWall's Lock Screen video uses the system wallpaper support in macOS 26 and later: macOS plays the video itself, on the Lock Screen and as the screen saver, the way it plays Apple's aerials. That is why it needs Tahoe or later, with Pro or the free 3-day trial. Apple's settings have no separate Lock Screen picture on Tahoe; the Lock Screen shows your wallpaper, and both MacWall playback modes support a [separate Lock Screen video](/blog/how-to-change-lock-screen-on-mac#different-lock-screen-wallpaper) (on an Intel Mac, use System Wallpaper). Setup is in [live Lock Screen and Screen Saver](/docs/live-lock-screen-and-screen-saver).",
      },
      { type: "h3", text: "Wallpapers that suit Liquid Glass on macOS 26" },
      {
        type: "p",
        text: "macOS 26's translucent Liquid Glass menus and Dock pick up color from whatever sits behind them, so the wallpaper shapes how the whole interface looks. Darker, slower pictures and loops keep menu text readable; bright, busy scenes can wash it out. Good starting points in the MacWall catalog are the [galaxy](/wallpapers/collections/galaxy), [rain](/wallpapers/collections/rain), [ocean](/wallpapers/collections/ocean) and [Japanese](/wallpapers/collections/japanese) collections.",
      },
      { type: "h2", text: "macOS 15 Sequoia wallpapers", id: "macos-sequoia" },
      {
        type: "p",
        text: "On Sequoia the aerials are still images on the desktop, and the motion lives in the screen saver. Screen Saver is its own item in the System Settings sidebar, and turning on **Show as wallpaper** there uses a still aerial or macOS image as your desktop picture. In Wallpaper settings, aerials, Shuffle Aerials and Dynamic Wallpapers have the reverse switch, **Show as screen saver**. Your own images come in through **Add Photo** or **Add Folder or Album**, and photos can shuffle at an interval you choose, in random order if you like. The large clock is set in Lock Screen settings under **Show large clock**.",
      },
      {
        type: "p",
        text: `Sequoia is the oldest version MacWall runs on: ${macwallMinimumMacOSVersion} or later for desktop live wallpapers. Lock Screen and screen saver video need ${macwallLockScreenMacOSVersion} or later, so on Sequoia MacWall plays the desktop only.`,
      },
      { type: "h2", text: "Where the wallpaper files are" },
      {
        type: "p",
        text: "They are in **/System/Library/Desktop Pictures**, but most files there are not pictures. On macOS 27.3 the folder holds 13 HEIC pictures and 63 small **.madesktop** files, which only point to a download. That is why some wallpapers show a download icon in Wallpaper settings: Apple says to click the wallpaper to download and use it. [Where Mac wallpapers are stored](/blog/how-macos-wallpapers-work#where-wallpapers-are-stored) goes through the folder.",
      },
      { type: "h2", text: "Use a newer macOS wallpaper on an older Mac" },
      {
        type: "p",
        text: "Only the HEIC files in /System/Library/Desktop Pictures are pictures you can copy. On macOS 27.3 those are Sonoma, Radial Sky Blue, and the Mac and iMac color sets. No file there is named after Tahoe or Golden Gate. A .madesktop file is about 500 bytes and holds no picture, so copying one to another Mac won't carry the wallpaper over. To use an image file you have, Control-click it in the Finder and choose **Set Desktop Picture**. Apple's wallpapers are part of macOS, so we don't host copies.",
      },
      { type: "h2", text: "Dynamic, aerial and live wallpapers" },
      {
        type: "ul",
        items: [
          "**Dynamic Wallpapers** brighten and darken with the time of day where you are. They are still images; [dynamic wallpaper on Mac](/blog/dynamic-wallpaper-vs-live-wallpaper-mac) explains how they work and how to make your own.",
          "**Aerials** are Apple's slow-motion footage: on macOS 26 and 27 they move as you lock or unlock, not while you work.",
          `**Live wallpapers** play a video on the desktop the whole time it is visible. macOS has no setting for that; [MacWall](/download) adds it with a catalog of ${macwallCatalog.liveCountLabel} live wallpaper entries, most labeled 4K, and on ${macwallLockScreenMacOSVersion} or later it puts the video on the Lock Screen and screen saver too. It is paid after a 3-day trial; [free options for a moving wallpaper](/blog/animated-desktop-background-mac-free) lists apps that cost nothing.`,
        ],
      },
      {
        type: "p",
        text: "For the Lock Screen on macOS 27 specifically, see [MacWall on macOS 27](/blog/macos-27-lock-screen-live-wallpaper), and for the rest of the Lock Screen, [how to change the Lock Screen on Mac](/blog/how-to-change-lock-screen-on-mac). Sizes for every Mac display are in [MacBook wallpaper size](/blog/macbook-wallpaper-size).",
      },
      { type: "h2", text: "macOS 14 Sonoma wallpapers", id: "macos-sonoma" },
      {
        type: "p",
        text: "**MacWall does not run on macOS Sonoma (macOS 14).** It needs macOS 15 Sequoia or later for desktop live wallpapers, and macOS 26 Tahoe or later for a live Lock Screen and screen saver. What Sonoma can do on its own:",
      },
      {
        type: "ul",
        items: [
          "**Aerials**: Sonoma added slow-motion aerial videos of landscapes, cities and the sea that play as your screen saver and then settle into the desktop wallpaper when you log in. Pick one in System Settings > Wallpaper.",
          "**Dynamic Wallpapers**: the time-of-day HEIC wallpapers are there too. They change a few times a day; they are not continuous video.",
          "**No custom video**: Sonoma can't use your own MP4 or MOV as a wallpaper. That needs a third-party app that supports Sonoma; each app sets its own minimum macOS, and the [comparison hub](/compare) lists them.",
        ],
      },
      {
        type: "table",
        columns: [
          "",
          "macOS 14 Sonoma",
          "macOS 15 Sequoia",
          "macOS 26 Tahoe",
          "macOS 27 Golden Gate",
        ],
        rows: [
          [
            "Apple's aerials",
            "Screen savers that settle into the desktop after you log in",
            "Still images on the desktop; motion as screen savers",
            "Animate as you lock or unlock",
            "Animate as you lock or unlock",
          ],
          ["MacWall on the desktop", "No", "Yes", "Yes", "Yes"],
          [
            "MacWall on the Lock Screen and screen saver",
            "No",
            "No",
            "Yes",
            "Yes",
          ],
          ["Latest release (Apple)", "14.8.10", "15.8.5", "26.7.5", "27.3.1"],
        ],
        caption:
          "Aerial behavior from Apple Newsroom (Sonoma) and Apple Support (Sequoia, Tahoe, macOS 27); latest releases from Apple Support, read 26 December 2026.",
      },
      {
        type: "p",
        text: "To check whether your Mac can move past Sonoma, open Apple menu > About This Mac for your version, then System Settings > General > Software Update: if macOS Sequoia or later is offered, your Mac supports it. Back up with Time Machine, update, then [download MacWall](/download), which starts with a free 3-day trial. Sequoia is enough for the desktop; the Lock Screen needs Tahoe or later, and macOS 27 runs only on Apple silicon, so an Intel Mac that can update stops at Tahoe. Some older Macs stop at Sonoma; on those, stay with Apple's aerials and Dynamic Wallpapers.",
      },
      ...sourcesBlocks([
        reread(blogSources.appleCustomizeWallpaper),
        reread(blogSources.appleCustomizeWallpaper26),
        reread(blogSources.appleCustomizeWallpaper15),
        reread(blogSources.appleWallpaperSettings),
        reread(blogSources.appleWallpaperSettings26),
        reread(blogSources.appleWallpaperSettings15),
        reread(blogSources.appleScreenSaverSettings),
        reread(blogSources.appleScreenSaverSettings15),
        reread(blogSources.appleLockScreenSettings15),
        reread(blogSources.appleWhatsNewMacOS27),
        reread(blogSources.appleMacOSVersions),
        reread(blogSources.appleMacOS27Compatibility),
        blogSources.appleSonomaNewsroom,
      ]),
    ],
    faq: [
      {
        question: "Where are the macOS wallpapers?",
        answer:
          "In System Settings > Wallpaper on macOS 14, 15, 26 and 27. The files are in /System/Library/Desktop Pictures, but on macOS 27.3 only 13 of them are pictures. The rest point to a wallpaper that downloads when you pick it.",
      },
      {
        question: "What's new in macOS 27 wallpapers?",
        answer:
          'macOS 27 adds a Mac category, animated gradient pill shapes that spell "Mac" in a color you choose, and lets you tune Liquid Glass from ultraclear to fully tinted in Appearance settings.',
      },
      {
        question: "Do macOS wallpapers move?",
        answer:
          "On macOS 26 and 27 the aerial wallpapers animate as you lock or unlock. On Sequoia they are still on the desktop and move as screen savers. A video that plays on the desktop needs an app such as MacWall.",
      },
      {
        question: "Does macOS Tahoe support live wallpapers?",
        answer:
          "Tahoe's aerials animate as you lock or unlock and play as the screen saver, then stay still on the desktop. For a video that keeps playing on the desktop, and for your own video on the Lock Screen, use a live wallpaper app such as MacWall.",
      },
      {
        question: "Can I set a different Lock Screen wallpaper on macOS Tahoe?",
        answer:
          "Apple's help pages don't describe a separate Lock Screen picture: the Lock Screen shows your wallpaper. MacWall Pro on macOS 26 or later can put a moving video on the Lock Screen and screen saver, and it can be a different video from your desktop. On Intel Macs this needs System Wallpaper playback.",
      },
      {
        question: "Does MacWall work on macOS Sonoma?",
        answer:
          "No. MacWall needs macOS 15 Sequoia or later for desktop live wallpapers, and macOS 26 Tahoe or later for the live Lock Screen and screen saver.",
      },
      {
        question: "Can I set a video as my wallpaper on Sonoma?",
        answer:
          "Not with built-in settings. Sonoma animates Apple's own aerials, but a custom MP4 or MOV needs a third-party app that supports Sonoma.",
      },
      {
        question:
          "Can I use the macOS Tahoe or macOS 27 wallpaper on an older Mac?",
        answer:
          "Not by copying Apple's files. On macOS 27.3 no picture in /System/Library/Desktop Pictures is named after Tahoe or Golden Gate, and the .madesktop files there only point to a download. An image file of your own works on any Mac: Control-click it and choose Set Desktop Picture.",
      },
    ],
  },
  {
    slug: "macos-27-lock-screen-live-wallpaper",
    pathname: "/blog/macos-27-lock-screen-live-wallpaper",
    title: "macOS 27 Live Lock Screen Setup and Fixes",
    headline: "MacWall on macOS 27: Lock Screen Video, Setup and Fixes",
    description:
      "Live wallpaper on the macOS 27 Golden Gate Lock Screen and screen saver: MacWall's two playback modes, setup, battery, and fixes if it stops after an update.",
    excerpt:
      "What macOS 27 does on its own, how to put your own video on the Lock Screen and screen saver with MacWall, and what to do if it stops after a macOS update.",
    category: "macos",
    publishedAt: "2026-07-15",
    updatedAt: "2026-12-26",
    keywords: [
      "macos 27 lock screen live wallpaper",
      "macos 27 live wallpaper",
      "macos 27 screen saver wallpaper",
      "lock screen video wallpaper macos 27",
      "macos 27 wallpaper app",
      "macwall macos 27",
      "live wallpaper not working after macos update",
      "live wallpaper not working macos 27",
      "mac wallpaper black after update",
      "lock screen video not working mac",
    ],
    sections: [
      {
        type: "p",
        text: `**On macOS 27 Golden Gate, Apple's aerial wallpapers animate as you lock or unlock, but only with Apple's footage. To put your own video or a looping wallpaper on the Lock Screen and screen saver, use MacWall with Pro (or its ${macwallTrial.name}): set a wallpaper, and with System Wallpaper playback the Lock Screen plays it too.** MacWall's Lock Screen video works on macOS 27 and on macOS 26 Tahoe, in both of its playback modes on Apple silicon.`,
      },
      {
        type: "p",
        text: "**For a live wallpaper on the macOS 27 desktop**, open a wallpaper in MacWall and click **Set Wallpaper**; Apple's settings have no video that keeps playing while you work. Every step is in [how to set a live wallpaper on Mac](/blog/how-to-set-live-wallpaper-mac).",
      },
      { type: "h2", text: "What macOS 27 does on its own" },
      {
        type: "ul",
        items: [
          "**Aerials**: the Landscape, Cityscape, Underwater and Earth wallpapers animate as you lock or unlock your Mac, and the aerial you choose is also your screen saver by default.",
          "**One picture for both**: the Lock Screen shows your desktop wallpaper. Apple's Wallpaper settings have no separate Lock Screen picture.",
          "**Clock Appearance**: in Wallpaper settings you choose whether the large clock shows on the Lock Screen only or on the screen saver too, and its font and weight.",
          '**New in macOS 27**: a Mac category of gradient pill shapes that spell "Mac", as a wallpaper and as a screen saver.',
        ],
      },
      {
        type: "p",
        text: "The rest of the Lock Screen, from the message to the login picture, is covered in [how to change the Lock Screen on Mac](/blog/how-to-change-lock-screen-on-mac). For a list of every wallpaper category in macOS 27 compared with Tahoe and Sequoia, see [macOS wallpapers](/blog/macos-wallpapers).",
      },
      { type: "h2", text: "What MacWall adds" },
      {
        type: "ul",
        items: [
          `A live wallpaper from the catalog of ${macwallCatalog.liveCountLabel} entries, or your own ${macwallImportFormatsLabel} video during the trial or with Pro, on the Lock Screen.`,
          "The same video as the screen saver: one setting covers both.",
          "Playback by macOS itself, the way it plays Apple's aerials, not a window drawn over the Lock Screen.",
          "Sound on the Lock Screen with System Wallpaper playback, if the wallpaper has sound, you turned it on and MacWall is open.",
        ],
      },
      { type: "h2", text: "Requirements" },
      {
        type: "ul",
        items: [
          `**macOS**: Lock Screen and Screen Saver video needs ${macwallLockScreenMacOSVersion} or later, including macOS 27. Desktop live wallpapers work from ${macwallMinimumMacOSVersion}.`,
          "**Mac**: MacWall runs on Apple silicon and Intel Macs, but macOS 27 itself runs only on Apple silicon, per [Apple's compatibility list](https://support.apple.com/en-us/127255). On an Intel Mac, the Lock Screen video works on macOS 26 with System Wallpaper playback.",
          `**License**: MacWall Pro, or the ${macwallTrial.name}, which includes the Lock Screen.`,
        ],
      },
      { type: "h2", text: "Set it up" },
      {
        type: "p",
        text: `MacWall has two playback modes in **${macwallPlaybackModes.settingsPath}**, and the Lock Screen works a little differently in each.`,
      },
      {
        type: "h3",
        text: `With ${macwallPlaybackModes.systemWallpaper.setting} (the default on macOS 26 and 27)`,
      },
      {
        type: "ol",
        items: [
          "Open a wallpaper in MacWall and click **Set Wallpaper**.",
          "Lock your Mac with **Control-Command-Q**. The Lock Screen and the screen saver play the same wallpaper as the desktop, even while MacWall is closed.",
          "Optional: in MacWall's Settings → Lock Screen, choose **Wallpaper moves → Only when locked**. The desktop then rests on a still frame, and the wallpaper moves when you lock your Mac or the screen saver starts, then slows to a stop when you unlock, like Apple's aerials.",
        ],
      },
      { type: "h3", text: `With ${macwallPlaybackModes.app.setting}` },
      {
        type: "ol",
        items: [
          "In MacWall's Settings → Lock Screen, turn on **Show on Lock Screen and screen saver**.",
          "Open a wallpaper and use the menu next to **Set Wallpaper**: Desktop & Lock Screen, Desktop Only or Lock Screen Only.",
          "For a different wallpaper on the Lock Screen than on the desktop, choose **Lock Screen Only** for it.",
          "Lock with Control-Command-Q to check. The first apply takes a moment while MacWall converts the wallpaper into a Lock Screen video for macOS.",
        ],
      },
      {
        type: "p",
        text: "System Wallpaper keeps playing after you quit MacWall and supports sound on the Lock Screen while MacWall is open. In either mode, set a desktop first, then use Lock Screen Only for a [different video on the Lock Screen](/blog/how-to-change-lock-screen-on-mac#different-lock-screen-wallpaper). The full setup reference is [live Lock Screen and Screen Saver](/docs/live-lock-screen-and-screen-saver), and [how Lock Screen video works](/blog/how-to-change-lock-screen-on-mac#how-lock-screen-video-works) explains what macOS does behind it.",
      },
      { type: "h3", text: "Put the clock behind your wallpaper's subject" },
      {
        type: "p",
        text: "MacWall's Depth Effect stands the wallpaper's subject in front of a Liquid Glass clock. Turn it on in MacWall's Settings → Lock Screen; it is off by default and needs System Wallpaper. Then hide the Mac's own clock, or MacWall's won't show: System Settings → Wallpaper → Clock Appearance → **Show large clock** → **Never**. If MacWall finds no subject in a wallpaper, you get the clock with nothing in front.",
      },
      { type: "h2", text: "Battery while locked" },
      {
        type: "p",
        text: `With ${macwallPlaybackModes.systemWallpaper.setting}, the Lock Screen keeps playing unless you choose **Settings → Lock Screen → Wallpaper moves → Desktop only** to hold a still frame. With ${macwallPlaybackModes.app.setting} the desktop stops while the Mac is locked. Either way, once the display sleeps nothing is decoded, and how soon that happens is set in System Settings > Lock Screen with **Turn display off on battery when inactive** and **on power adapter when inactive**.`,
      },
      {
        type: "h2",
        text: "Live wallpaper not working on macOS 27",
        id: "beta-issues",
      },
      {
        type: "p",
        text: "**Update MacWall first (Settings → Help & About → Check Now), make sure it is running from Applications, then click Set Wallpaper again.** Most cases end there. A major macOS release can change how the system wallpaper and the Lock Screen work, and updates can invalidate wallpaper files the system had cached. The macOS 27 beta did both: Lock Screen and screen saver video built only for macOS 26 could stop without an error. Today MacWall's Lock Screen and screen saver video works on macOS 26 Tahoe and macOS 27 Golden Gate.",
      },
      { type: "h3", text: "What you might be seeing" },
      {
        type: "ul",
        items: [
          "**A black or blank desktop** where the wallpaper was.",
          "**A frozen frame**: the wallpaper shows but doesn't move, on the desktop or the Lock Screen. If it began without an update, see [why a live wallpaper freezes](/blog/live-wallpaper-freezing-mac).",
          "**Apple's default wallpaper or aerial** on the Lock Screen or as the screen saver instead of your video.",
          "**The Lock Screen still moves but the desktop doesn't**, or the other way round.",
        ],
      },
      { type: "h3", text: "Fix it, in this order" },
      {
        type: "ol",
        items: [
          "**Update MacWall.** Open Settings → Help & About and click **Check Now**. MacWall also updates itself at a quiet moment, and fixes for new macOS versions arrive this way; a frozen Lock Screen after waking is fixed in the latest version.",
          "**Open it from Applications.** If MacWall runs from the DMG, eject the disk image and open the copy in your Applications folder. Running it from the DMG is a common cause of black flashes.",
          "**Quit other live wallpaper apps.** Two apps setting the wallpaper at once fight over it.",
          "**Set the wallpaper again.** Make sure MacWall is running (its icon is in the menu bar), open your wallpaper and click **Set Wallpaper**. After a macOS update this rewrites the wallpaper files the system had cached.",
          "**Check the screen saver.** On macOS 26 and 27, if you picked another screen saver in System Settings > Wallpaper > Screen Saver after MacWall set its own, macOS shows that one.",
          "**Log out and back in**, then lock your Mac with Control-Command-Q to test the Lock Screen.",
        ],
      },
      { type: "h3", text: "If only the Lock Screen is wrong" },
      {
        type: "ul",
        items: [
          `**Check your macOS version and license**: Lock Screen video needs ${macwallLockScreenMacOSVersion} or later (on macOS 15 the Lock Screen shows a still from your wallpaper) and Pro or the trial, shown in MacWall's Settings → MacWall Pro.`,
          `**Check the playback mode** in ${macwallPlaybackModes.settingsPath}. With ${macwallPlaybackModes.systemWallpaper.setting}, the Lock Screen shares the desktop wallpaper by default. With ${macwallPlaybackModes.app.setting}, **Show on Lock Screen and screen saver** must be on in Settings → Lock Screen.`,
          "**Frozen on purpose?** With System Wallpaper, choosing **Desktop only** under **Wallpaper moves** makes the Lock Screen hold its frame to save battery.",
          "**The screen goes dark after a few seconds**: that is macOS turning the display off on the Lock Screen. In MacWall, turn on **With the wallpaper** under **Keep the screen on** in Settings → Lock Screen; it uses more battery. Or change macOS's own times. Lengthen **Turn display off on battery when inactive** and **on power adapter when inactive** in System Settings > Lock Screen.",
        ],
      },
      { type: "h3", text: "If only your own video is black" },
      {
        type: "p",
        text: "Videos with ProRes, AV1 or VP9 inside are converted when you set them, and the wallpaper can look black until that finishes. Wait for it, or re-export the clip as H.264 or HEVC; [how to use a video as your wallpaper](/blog/how-to-use-video-as-wallpaper-mac) has the settings.",
      },
      { type: "h3", text: "Last resort: reset MacWall" },
      {
        type: "p",
        text: "If nothing above helps, open MacWall's Settings → Storage & Reset and choose **Reset MacWall**. It removes downloaded wallpapers, your own videos, the listening journal and MacWall's settings, and gives your Mac its own wallpaper back; your license, favorites and the lyrics you edited stay. Keep copies of your own videos before you reset, then set a wallpaper again. **Uninstall MacWall** in the same place also puts your own wallpaper back before it moves the app to the Trash.",
      },
      {
        type: "p",
        text: "Still stuck? Ask on [Discord](https://discord.gg/EbYkKAhWsG), or email support@macwall.app with your macOS version and MacWall version. Fixed issues are listed in the [changelog](/changelog), and the general guide is [troubleshooting](/docs/troubleshooting).",
      },
      { type: "h3", text: "Before the next macOS update" },
      {
        type: "ul",
        items: [
          "Update MacWall before you update macOS, so the newest fixes are already in place.",
          `On macOS 26 or later, ${macwallPlaybackModes.systemWallpaper.setting} playback starts the wallpaper again by itself after a MacWall update.`,
          "Betas change system behavior between builds. On a Mac you rely on, wait for the release.",
        ],
      },
      ...sourcesBlocks([
        blogSources.appleCustomizeWallpaper,
        blogSources.appleWallpaperSettings,
        blogSources.appleLockScreenSettings,
        blogSources.appleMacOS27Compatibility,
        blogSources.appleMacOSVersions,
      ]),
    ],
    faq: [
      {
        question: "Does MacWall work on macOS 27?",
        answer: `Yes. ${macwallSupportedMacOS.summary}`,
      },
      {
        question: "Can I set a live wallpaper on the macOS 27 Lock Screen?",
        answer:
          "Apple's aerials animate as you lock or unlock. For your own video or a looping catalog wallpaper on the Lock Screen and screen saver, use MacWall Pro or its free 3-day trial.",
      },
      {
        question: "Does MacWall's Lock Screen video work on macOS 27?",
        answer:
          "Yes. It works on macOS 26 Tahoe and macOS 27 Golden Gate. Apple silicon Macs can use System Wallpaper or MacWall App playback. Intel Macs, which stop at macOS 26, need System Wallpaper playback.",
      },
      {
        question:
          "Can the macOS 27 Lock Screen show a different wallpaper than the desktop?",
        answer: `Not with Apple's settings. In either MacWall playback mode, set your desktop first, then select Lock Screen Only for your second video.`,
      },
      {
        question: "Does macOS 27 run on Intel Macs?",
        answer:
          "No. Apple lists only Macs with Apple silicon as compatible with macOS 27. MacWall's Lock Screen video works on Intel Macs that run macOS 26, with System Wallpaper playback.",
      },
      {
        question: "Why did my live wallpaper stop after updating macOS?",
        answer:
          "Major macOS updates can change how the system wallpaper and Lock Screen work and can invalidate cached wallpaper files. Update MacWall, then set the wallpaper again.",
      },
      {
        question: "Why is my Mac wallpaper black after an update?",
        answer:
          "Usually the wallpaper app is outdated, running from its disk image, or a converted video is still being prepared. Update MacWall, open it from Applications and click Set Wallpaper again.",
      },
      {
        question: "How do I get Apple's default Lock Screen back?",
        answer:
          "With MacWall open, choose Wallpaper > Stop Wallpaper in the menu bar and pick a wallpaper in System Settings > Wallpaper. Reset MacWall and Uninstall MacWall in MacWall's Settings → Storage & Reset also put your own wallpaper back.",
      },
    ],
  },
]
