import { blogSources } from "@/lib/blog/sources"
import { sourcesBlocks, type PageSource } from "@/lib/content/sources"
import type { BlogArticleInput } from "@/lib/content/types"
import {
  macwallImportFormatsOrLabel,
  macwallRotation,
} from "@/lib/macwall-site"

const publishedAt = "2026-12-15"
/** Apple pages read again for the December 26 edits. */
const reread = "2026-12-26"

function apple(
  name: string,
  path: string,
  accessed: string = publishedAt
): PageSource {
  return {
    name,
    url: "https://support.apple.com/" + path,
    publisher: "Apple Support",
    accessed,
  }
}

function macwallPage(name: string, path: string): PageSource {
  return {
    name,
    url: "https://macwall.app/" + path,
    publisher: "MacWall",
    accessed: publishedAt,
  }
}

const setup = macwallPage(
  "Set a Live Wallpaper on Mac",
  "docs/set-a-live-wallpaper"
)
const imports = macwallPage(
  "Import Your Own Video as a Mac Wallpaper",
  "docs/import-your-own-videos"
)
const lockScreen = macwallPage(
  "Live Lock Screen & Screen Saver on macOS",
  "docs/live-lock-screen-and-screen-saver"
)
const releases = macwallPage("MacWall release notes", "changelog")
const wallpaper = apple(
  "Wallpaper settings on Mac",
  "guide/mac-help/mchlp1103/mac",
  reread
)
const appearance = apple(
  "Use a light or dark appearance on your Mac",
  "guide/mac-help/use-a-light-or-dark-appearance-mchl52e1c2d2/mac",
  reread
)
const wallpaper15 = apple(
  "Wallpaper settings on Mac (macOS Sequoia 15)",
  "guide/mac-help/mchlp1103/15.0/mac/15.0",
  reread
)
const customize = apple(
  "Customize the wallpaper on your Mac",
  "guide/mac-help/choose-your-desktop-picture-mchlp3013/mac",
  reread
)
const displays = apple(
  "Displays settings on Mac",
  "guide/mac-help/displays-settings-on-mac-mh40768/mac"
)
const inspector = apple(
  "View information about a media file in QuickTime Player on Mac",
  "guide/quicktime-player/view-information-about-a-movie-file-qtp65619118c/10.5/mac/27"
)

export const desktopArticles: BlogArticleInput[] = [
  {
    slug: "light-dark-wallpaper-mac",
    pathname: "/blog/light-dark-wallpaper-mac",
    title: "Light and Dark Mode Wallpapers on Mac",
    headline: "How to Switch Wallpapers With Light and Dark Mode on Mac",
    description:
      "Choose a Mac wallpaper that follows Dark Mode, test the switch in daylight, or pair two of your own video backgrounds for morning and evening.",
    excerpt:
      "See why your windows go dark while your wallpaper stays bright, then choose a picture that follows your Mac’s appearance.",
    category: "macos",
    publishedAt,
    updatedAt: "2026-12-26",
    keywords: [
      "light and dark mode wallpaper Mac",
      "Mac wallpaper change with appearance",
      "Dark Mode background Mac",
      "automatic wallpaper macOS",
    ],
    sections: [
      {
        type: "p",
        text: "For a wallpaper that changes when you switch Dark Mode on, open **System Settings → Wallpaper**, choose a picture from **Dynamic Wallpapers** and look for **Automatic** beside the preview. Choose it if available. Now select **Light** and then **Dark** in **System Settings → Appearance**. On macOS 26 and 27, the picture follows your choice. Apple’s macOS 15 guide describes Automatic differently: it switches at sunset, based on your location.",
      },
      { type: "h2", text: "Why the picture and windows can disagree" },
      {
        type: "p",
        text: "The Appearance panel controls how macOS draws windows and menus. The wallpaper has its own menu, which decides the image on the desktop. A single photo has just one exposure, so it stays the same when every window changes around it.",
      },
      {
        type: "table",
        columns: [
          "Wallpaper choice",
          "What happens when you select Dark appearance at noon",
        ],
        rows: [
          [
            "Automatic",
            "On macOS 26 and 27, the wallpaper shows its dark version. Apple’s macOS 15 guide says it changes at sunset.",
          ],
          [
            "Dynamic",
            "The scene follows local daylight. You may still see a bright sky.",
          ],
          ["Light (Still)", "The bright frame stays on the desktop."],
          [
            "Dark (Still)",
            "The dark frame stays in place even after you return to Light.",
          ],
        ],
        caption:
          "Apple offers different choices for different pictures. Look at the menu for the selected image.",
      },
      { type: "h2", text: "Check the switch before sunset" },
      {
        type: "p",
        text: "This check is for macOS 26 and 27, where Automatic follows the Appearance setting.",
      },
      {
        type: "ol",
        items: [
          "Choose an Apple picture with an obvious difference between day and night. If a download arrow appears, let the image finish downloading first.",
          "Leave part of the desktop visible next to System Settings. Select **Automatic** in Wallpaper. Set Appearance to **Light** and watch a particular detail, such as the sky behind a ridge.",
          "Select **Dark** in Appearance and compare the same detail. If the window changes but that patch of sky stays bright, check the wallpaper menu again. Try a different built-in picture if Automatic is missing.",
          "Return Appearance to **Auto** if you want macOS to handle the daily switch. [Auto follows your Night Shift schedule](https://support.apple.com/guide/mac-help/use-a-light-or-dark-appearance-mchl52e1c2d2/mac) and won’t switch until the Mac has been idle for at least a minute.",
        ],
      },
      {
        type: "p",
        text: "A second desktop can have a different selection. If the picture follows Dark Mode until you swipe across the trackpad, inspect [the wallpaper on each Space](/blog/wallpaper-spaces-mac). On an external monitor, check [menu bar contrast](/blog/menu-bar-wallpaper-contrast-mac) too. A white cloud can make a small clock hard to read even when most of the image is dark.",
      },
      { type: "h2", text: "Pair two videos from the same viewpoint" },
      {
        type: "p",
        text: "Film the same view in daylight and again in the evening with the camera in the same place, so only the light changes when you switch clips.",
      },
      {
        type: "p",
        text: "Add both clips to MacWall with **Add Wallpaper → Private**. In **Playlists**, assign the bright clip to 7 am and the darker one to 7 pm. Check for other assigned times between those two and turn on **Change on schedule**. This pair follows the clock. Switching Dark Mode by hand at lunchtime leaves the morning clip playing. For a change tied directly to the appearance switch, choose the Automatic option in macOS.",
      },
      {
        type: "p",
        text: "For a longer sequence, see [how to schedule scenes through the day](/blog/schedule-wallpaper-mac). If you only want variety during working hours, a [wallpaper slideshow](/blog/wallpaper-slideshow-mac) can cycle through your photos at regular intervals. The Lock Screen has settings of its own: see [how to change the Lock Screen on a Mac](/blog/how-to-change-lock-screen-on-mac).",
      },
      ...sourcesBlocks([wallpaper, wallpaper15, appearance, setup]),
    ],
    faq: [
      {
        question: "Why is there no Automatic option for my JPEG?",
        answer:
          "A single JPEG contains one picture. Choose a built-in wallpaper that offers light and dark versions, or keep two separate files and select the one you want.",
      },
      {
        question: "Can I use a dark desktop and light windows all day?",
        answer:
          "Yes. Choose Dark (Still) for a wallpaper with that option, then choose Light in System Settings → Appearance. A dark photo also works.",
      },
    ],
  },
  {
    slug: "wallpaper-slideshow-mac",
    pathname: "/blog/wallpaper-slideshow-mac",
    title: "Make a Wallpaper Slideshow on Mac",
    headline: "How to Rotate Photos and Videos in a Mac Wallpaper Slideshow",
    description:
      "Turn a Finder folder or Photos album into a wallpaper slideshow on Mac. Learn how to mix photos with videos and keep a small rotation from repeating.",
    excerpt:
      "Start with six photos, preview the order in half an hour and add a video loop when you want motion between changes.",
    category: "guides",
    publishedAt,
    updatedAt: "2026-12-26",
    keywords: [
      "Mac wallpaper slideshow",
      "rotate desktop pictures Mac",
      "shuffle wallpapers Mac",
      "Mac Photos album wallpaper",
      "video wallpaper rotation",
    ],
    sections: [
      {
        type: "p",
        text: "**On macOS 26 and 27, put your photos in one Finder folder, then open System Settings → Wallpaper → Your Photos → Add Photo → Choose Folder.** Select the collection’s shuffle control, then pick how often the picture should change in the options near the current wallpaper. For a slideshow that also includes video loops, use Shuffle in MacWall.",
      },
      {
        type: "p",
        text: "On macOS 15 Sequoia, click **Add Folder or Album → Choose Folder** and select the folder. Then click the Rotate button below its name. Choose how long to show each image, and select **Randomly** to mix the order.",
      },
      { type: "h2", text: "Make a small album that looks good on a desktop" },
      {
        type: "p",
        text: "Start with six pictures from one trip, and skip near-duplicates so you can see each change.",
      },
      {
        type: "p",
        text: "If your pictures already live in Photos, make an album there. On macOS 26 and 27, select it under **Photo Sets** when you add a photo in Wallpaper settings. A single picture selected inside the album stays on screen. Go back to the album’s controls to set up rotation. To rotate Apple’s own landscapes instead, choose **Shuffle Aerials**. The [macOS wallpapers guide](/blog/macos-wallpapers) lists what each version includes.",
      },
      {
        type: "p",
        text: "Look at each frame with your usual desktop icons in place. For a portrait shot, try a crop that leaves space above the subject for the menu bar. Keep the original in Photos and export a separate desktop copy if you need to reframe it in the [wallpaper resizer](/tools/wallpaper-resizer).",
      },
      {
        type: "h2",
        text: "Build a mixed rotation with two photos and one clip",
      },
      {
        type: "ol",
        items: [
          "In MacWall, open **Add Wallpaper → Private**. Add two landscape pictures and one short video. JPG, PNG and HEIC pictures become three-second loops of a single frame, so the image looks still between changes.",
          "Choose **Add to Library** and mark these three items as favorites. Check for older favorites if you want only this group in the rotation. Private imports are included during the free trial and require Pro afterward.",
          "In Settings, search for **Change wallpaper automatically** and choose **Shuffle**. Set **Play from** to **Favorites**. Pick **In Order** for an initial check, then try **Random** for variety.",
          "Set **Change every** to five minutes. Keep the app open and the Mac awake. Once all three items have appeared, change the interval to one that suits your day.",
        ],
      },
      {
        type: "p",
        text: "In Order follows the collection’s sort order. Random deals the eligible items into rounds, which keeps a large collection from repeatedly showing the same few pictures. Favorites needs at least two eligible items to keep the rotation there. With just one, MacWall can use All Saved if it has enough choices.",
      },
      { type: "h2", text: "How often will you see the same picture?" },
      {
        type: "table",
        columns: ["Different scenes", "Interval", "One uninterrupted pass"],
        rows: [
          ["3", "5 minutes", "15 minutes"],
          ["6", "5 minutes", "30 minutes"],
          ["6", "30 minutes", "3 hours"],
          ["8", "1 hour", "8 hours"],
        ],
        caption:
          "These examples assume a fixed collection in MacWall with no interruptions. Shuffle waits during display sleep, a lock or an active battery pause.",
      },
      {
        type: "p",
        text: "If a ten-second clip stays on your desktop for five minutes, it plays about 30 times at normal speed. [Playback speed](/blog/wallpaper-speed-mac) changes that number, while the five-minute change stays put. For a guaranteed evening picture, pair [day and night wallpapers](/blog/light-dark-wallpaper-mac) using a schedule instead. Shuffle and Playlists take turns controlling the desktop.",
      },
      ...sourcesBlocks([customize, wallpaper15, setup, imports]),
    ],
    faq: [
      {
        question: "Can I make Shuffle change wallpaper when I open the lid?",
        answer:
          "Turn on Change on wake in the Shuffle settings. If the Mac is locked, unlock it and check whether Pause on battery is keeping the current picture still.",
      },
      {
        question: "Which intervals can I choose in MacWall?",
        answer: `Choose from ${macwallRotation.intervals}. Leave MacWall running so it can advance the collection.`,
      },
    ],
  },
  {
    slug: "video-screen-saver-mac",
    pathname: "/blog/video-screen-saver-mac",
    title: "How to Set a Video as a Screen Saver on Mac",
    headline: "Use Your Own MP4 or MOV as a Mac Screen Saver",
    description:
      "Set a personal video as your Mac screen saver on macOS 26 or later. Choose when it starts, keep the desktop still and check why the screen goes black.",
    excerpt:
      "Use a short clip when the Mac sits idle and keep your desktop quiet while you work.",
    category: "guides",
    publishedAt,
    updatedAt: "2026-12-26",
    keywords: [
      "video screen saver Mac",
      "MP4 screensaver Mac",
      "MOV as screen saver",
      "Mac screen saver timer",
      "screen saver display sleep",
    ],
    sections: [
      {
        type: "p",
        text: "On macOS 26 or later, open MacWall, choose **Add Wallpaper → Private**, add your video to the Library and pick **Lock Screen Only** from the menu beside **Set Wallpaper**. The Lock Screen and screen saver share the clip. Set the idle time in macOS, then leave the keyboard and trackpad alone to test it. On an Intel Mac, choose System Wallpaper playback first.",
      },
      {
        type: "p",
        text: "For what the app does as a whole, see [MacWall as a Mac screensaver app](/screen-saver-mac). Apple's own screen saver options are in the [Lock Screen and screen saver guide](/blog/how-to-change-lock-screen-on-mac#screen-saver). If you only want a moving landscape, you can choose an Apple aerial in **System Settings → Wallpaper → Screen Saver**. Choose **Custom** if you see that option and browse the categories. For your own camera footage, the MacWall method below needs the free 24-hour trial or Pro. Check [which macOS versions support video](/blog/wallpaper-macos-compatibility) before importing a large file.",
      },
      { type: "h2", text: "Choose what moves while you work" },
      {
        type: "p",
        text: "Set your desktop wallpaper first. Then open your clip in the Library. The choice beside Set Wallpaper decides whether the clip goes to the Lock Screen, the desktop or both.",
      },
      {
        type: "ol",
        items: [
          "Open MacWall’s **Settings → Wallpaper**. The first two rows show whether you are using System Wallpaper or MacWall App.",
          "With **System Wallpaper**, go to **Settings → Lock Screen → Wallpaper moves**. Choose **Only when locked** for a still desktop, or **Everywhere** if your desktop wallpaper should move too.",
          "With **MacWall App**, turn on **Show on Lock Screen and screen saver** in Lock Screen settings. Give MacWall time to prepare the movie the first time you set it.",
          "Open your clip and use **Lock Screen Only**. If you choose **Desktop & Lock Screen**, the clip replaces your desktop wallpaper as well.",
        ],
      },
      { type: "h2", text: "Leave time for the screen saver to appear" },
      {
        type: "p",
        text: "Two timings determine what you see. The screen saver has to start before the display turns off. Check the start time in **System Settings → Wallpaper → Screen Saver** and the display-off times in **System Settings → Lock Screen**. A MacBook may use different times on battery and power. Leave your password requirement in place.",
      },
      {
        type: "table",
        columns: [
          "Screen saver starts",
          "Display turns off",
          "Expected result if the Mac stays idle",
        ],
        rows: [
          [
            "After 2 minutes",
            "After 5 minutes",
            "About 3 minutes of visible video.",
          ],
          [
            "After 5 minutes",
            "After 5 minutes",
            "Little or no visible playback.",
          ],
          [
            "After 10 minutes",
            "After 5 minutes",
            "The display turns off first.",
          ],
        ],
        caption: "Example timings. Pick the closest choices your Mac offers.",
      },
      { type: "h2", text: "Test the movie and the timer separately" },
      {
        type: "p",
        text: "Press **Control-Command-Q** to lock the Mac. If your clip moves, the Lock Screen can play it. Unlock the Mac and let the normal idle timer run while you keep the display in sight. A working lock test followed by a dark display during the idle test points to the timing, or to the screen saver selected in **System Settings → Wallpaper → Screen Saver**.",
      },
      {
        type: "p",
        text: "If neither test shows your clip, try a catalog wallpaper in the same place. A working catalog clip narrows the problem to your file. Check the [video format and orientation](/blog/lock-screen-video-format-mac) before exporting another copy. If both fail, work through the [Lock Screen setup checks](/docs/live-lock-screen-and-screen-saver).",
      },
      ...sourcesBlocks([
        apple(
          "Use a screen saver on your Mac",
          "guide/mac-help/use-a-screen-saver-mchl4b68853d/mac"
        ),
        lockScreen,
        imports,
      ]),
    ],
    faq: [
      {
        question:
          "Can the screen saver play a different movie from the Lock Screen?",
        answer:
          "MacWall uses the same movie for both. You can keep a separate wallpaper on your desktop.",
      },
      {
        question: "Can I use the video as a Mac screen saver on Sequoia?",
        answer:
          "MacWall supports desktop video on macOS 15. Its screen saver video requires macOS 26 or later. On Sequoia, choose a built-in screen saver in System Settings.",
      },
    ],
  },
  {
    slug: "lock-screen-video-format-mac",
    pathname: "/blog/lock-screen-video-format-mac",
    title: "Mac Lock Screen Video Format and Export Guide",
    headline: "What Video Format Works on the Mac Lock Screen?",
    description:
      "Check a video’s codec in QuickTime, choose H.264 or HEVC for a private import and diagnose a sideways, cropped or silent Mac Lock Screen clip.",
    excerpt:
      "Two movies can have the same .mov extension and behave differently. Look inside the file before you export it again.",
    category: "guides",
    publishedAt,
    updatedAt: "2026-12-26",
    keywords: [
      "Mac Lock Screen video format",
      "HEVC lock screen wallpaper",
      "H.264 screensaver",
      "Mac MOV orientation",
      "video codec for Mac wallpaper",
    ],
    sections: [
      {
        type: "p",
        text: `For a personal Lock Screen video in MacWall, start with an **${macwallImportFormatsOrLabel}** file containing H.264 or HEVC video. Use a landscape frame that suits your screen and try 24 or 30 frames per second for a slow scene. MacWall handles the steps needed to play it on the Lock Screen on macOS 26 or later.`,
      },
      { type: "h2", text: "Identify the video inside the file" },
      {
        type: "p",
        text: "Open the original in QuickTime Player. Choose **Window → Show Movie Inspector** or press **Command-I**. Write down the video format, resolution and frame rate. Scrub through the beginning and end to see whether the camera turns or the exposure jumps. Those details tell you more than a filename like Morning.mov. The [wallpaper checker](/tools/wallpaper-checker) reads the same details in your browser, without uploading the file.",
      },
      {
        type: "table",
        columns: ["What the inspector shows", "What to try first"],
        rows: [
          [
            "H.264, 1920 × 1080, 30 fps",
            "Import the existing file and check the framing.",
          ],
          [
            "HEVC, 3840 × 2160, 24 fps",
            "Test the original on the largest display you plan to use.",
          ],
          [
            "ProRes in a MOV",
            "Keep the editing master. Export an H.264 or HEVC copy if you want to avoid an extra conversion during setup.",
          ],
          [
            "1080 × 1920 portrait video",
            "Prepare a landscape composition if a center crop would cut off the subject.",
          ],
        ],
        caption:
          "These are example inputs. Changing the letters after the filename leaves the encoded video untouched.",
      },
      { type: "h2", text: "Why a phone recording can lose most of the frame" },
      {
        type: "p",
        text: "Consider a 1080 × 1920 clip of a lighthouse. To fill a 16:9 display with the picture upright, the visible rectangle in the original is only about 1080 × 608 pixels. Nearly two thirds of the height falls outside that rectangle. The lantern and the rocks can disappear together even when the file plays perfectly.",
      },
      {
        type: "p",
        text: "In your editor, create a landscape project and place the lighthouse where you want it. A wider still of the coast behind the portrait clip can preserve the whole tower. Export a short sample with the image upright in the frame. Compare it on the actual Lock Screen with the clock visible. The [display size guide](/blog/macbook-wallpaper-size) has dimensions for the built-in panels.",
      },
      { type: "h2", text: "What MacWall prepares for the Lock Screen" },
      {
        type: "p",
        text: "With **System Wallpaper**, macOS runs MacWall’s wallpaper extension. With **MacWall App** playback, the app prepares a separate movie for the system’s aerial player. Its normal conversion creates a silent QuickTime movie with HEVC Main 10 video, writes the orientation into the frames and limits the picture to 4K. The original recording stays available for editing. An Intel Mac can't make that movie, so use System Wallpaper there.",
      },
      {
        type: "p",
        text: "The converter can repeat a short clip until it covers at least a minute. A twelve-second shot can appear five times in that minute. A bright first frame after a dark final frame will stand out each time. Trim the jump before you import the clip. There is no need to build a minute-long export by hand.",
      },
      {
        type: "p",
        text: "Try **Add Wallpaper → Private** and apply the sample using **Lock Screen Only**. Check for motion after the first conversion finishes. For a clip that works when you lock manually but never appears while idle, see the [screen saver timer test](/blog/video-screen-saver-mac). For container and codec choices beyond this use case, read [video formats for wallpapers](/blog/video-formats-and-codecs).",
      },
      ...sourcesBlocks([inspector, imports, lockScreen]),
    ],
    faq: [
      {
        question: "Do I have to supply a ten-bit HEVC movie?",
        answer:
          "No. H.264 is a practical starting point. The ten-bit HEVC description applies to the movie MacWall prepares for the aerial player when using that playback path.",
      },
      {
        question: "Why does the Lock Screen sound different from my desktop?",
        answer:
          "The aerial movie prepared in MacWall App mode is silent. Keep the original audio in your editing master if you want to use it on your desktop later.",
      },
    ],
  },
  {
    slug: "wallpaper-spaces-mac",
    pathname: "/blog/wallpaper-spaces-mac",
    title: "Different Wallpapers for Mac Desktop Spaces",
    headline: "How to Set a Different Wallpaper on Each Mac Desktop Space",
    description:
      "Give each Mission Control desktop its own picture. Fix a wallpaper that changes everywhere and see how Spaces differ from external monitors.",
    excerpt:
      "Use two pictures as a visual cue for work and home, even on a MacBook with a single display.",
    category: "macos",
    publishedAt,
    updatedAt: "2026-12-26",
    keywords: [
      "different wallpaper per space Mac",
      "Mac desktop 1 desktop 2 backgrounds",
      "Mission Control wallpaper",
      "Show on all Spaces",
    ],
    sections: [
      {
        type: "p",
        text: "To give each Mac desktop Space its own picture, open two desktops in Mission Control, assign **System Settings** to **All Desktops** in the Dock and turn off **Show on all Spaces** in Wallpaper settings. Then visit each desktop and choose its picture there. You can do this with one MacBook screen. For a different wallpaper on each monitor, see the [dual monitor guide](/blog/multi-monitor-wallpaper-mac).",
      },
      { type: "h2", text: "Set up two desktops you can recognize instantly" },
      {
        type: "ol",
        items: [
          "Open Mission Control and move the pointer to the top of the screen. Use the plus button to add a desktop if you only have one. Click the first desktop thumbnail.",
          "Open System Settings. Control-click its icon in the Dock, open **Options** and choose **All Desktops** under **Assign To**. This lets you keep the same settings window available as you move.",
          "Choose **Wallpaper** in System Settings. Turn off **Show on all Spaces** if it is on. Pick a picture and wait for it to appear.",
          "Press **Control-Right Arrow** or select the second desktop in Mission Control. Use Wallpaper settings there to choose a picture that looks clearly different.",
          "Return with **Control-Left Arrow**. Look behind the windows on both desktops. If you use a full-screen app, switch back to a regular desktop before judging the result.",
        ],
      },
      {
        type: "p",
        text: "The two controls with “all” in their names do very different jobs. All Desktops decides where the System Settings window is available. [Show on all Spaces](https://support.apple.com/guide/mac-help/mchlp1103/mac) uses the same wallpaper on every desktop Space and every connected display. Leaving the first on and the second off makes it easier to edit each picture in place.",
      },
      { type: "h2", text: "When both desktops keep showing the same image" },
      {
        type: "table",
        columns: ["Symptom", "Check"],
        rows: [
          [
            "Opening Settings takes you back to the first desktop",
            "Look at Assign To on the System Settings Dock icon.",
          ],
          [
            "Changing one picture replaces both",
            "Revisit Show on all Spaces and confirm that you created two regular desktops.",
          ],
          [
            "A video covers each picture",
            "Stop the live wallpaper while you test Apple’s still pictures.",
          ],
          [
            "Only a second monitor matches the first",
            "In Displays settings, check whether the monitor mirrors the built-in display.",
          ],
        ],
      },
      { type: "h2", text: "Can each Space play a different video?" },
      {
        type: "p",
        text: "MacWall lets you assign a video to a physical display. It offers no separate video picker for Desktop 1 and Desktop 2 on the same panel. In MacWall App playback, the video window follows you across Spaces on its display. Choose built-in desktop pictures if you want switching Spaces to be the signal that changes your background.",
      },
      {
        type: "p",
        text: "For a laptop beside a monitor, you can [put a different loop on each screen](/blog/multi-monitor-wallpaper-mac). If the difference disappears when you return to a dock, check [remembered monitor setups](/blog/wallpaper-external-display-reconnect-mac).",
      },
      ...sourcesBlocks([
        apple(
          "Work in multiple spaces on Mac",
          "guide/mac-help/work-in-multiple-spaces-mh14112/mac"
        ),
        wallpaper,
        displays,
        setup,
      ]),
    ],
    faq: [
      {
        question: "Can I put the same wallpaper back on every Space?",
        answer:
          "Yes. Select the picture you want and turn on Show on all Spaces in Wallpaper settings. That option also applies across connected displays.",
      },
      {
        question:
          "Do I have to keep System Settings on every desktop afterward?",
        answer:
          "No. Control-click its Dock icon, open Options and change Assign To back to your preferred setting. The assignment controls where the window opens.",
      },
    ],
  },
  {
    slug: "menu-bar-wallpaper-contrast-mac",
    pathname: "/blog/menu-bar-wallpaper-contrast-mac",
    title: "Make the Mac Menu Bar Easier to Read",
    headline: "How to Keep the Mac Menu Bar Readable Over a Busy Wallpaper",
    description:
      "Turn the Mac menu bar background on or off, make a transparent menu bar readable with Reduce transparency, or move bright details away from the top edge.",
    excerpt:
      "A bright patch behind the clock can spoil an otherwise excellent wallpaper. Try a system setting or change the crop.",
    category: "macos",
    publishedAt,
    updatedAt: "2026-12-26",
    keywords: [
      "Mac menu bar wallpaper contrast",
      "Mac menu bar transparent",
      "Show menu bar background",
      "Reduce transparency Mac",
      "menu bar text hard to read",
      "Mac wallpaper menu bar color",
    ],
    sections: [
      {
        type: "p",
        text: "**On macOS 26 and 27, open System Settings → Menu Bar and turn on Show menu bar background.** Turn it off again to let your wallpaper show through. For a solid menu bar and Dock, or on macOS 15, open **System Settings → Accessibility → Display** and turn on **Reduce transparency**.",
      },
      {
        type: "p",
        text: "The first setting changes only the [menu bar](https://support.apple.com/guide/mac-help/change-menu-bar-settings-mchlad96d366/mac). Reduce transparency also gives the Dock and other see-through areas a [solid gray background](https://support.apple.com/guide/mac-help/adjust-the-display-colors-mchl11ddd4b3/mac). To keep the see-through look, move bright details away from the top edge of the picture.",
      },
      {
        type: "h2",
        text: "Find the part of the scene that causes the problem",
      },
      {
        type: "p",
        text: "Open Finder and leave a strip of the desktop visible below the menu bar. Read the menu names at the left, then look at the clock and status icons on the right. Does the whole row seem faint, or does your eye stumble only where a streetlight crosses the clock? With a moving wallpaper, watch for one complete loop.",
      },
      {
        type: "table",
        columns: ["What you see", "First change to try"],
        rows: [
          [
            "Only the clock disappears",
            "Shift the bright object away from the top right of the crop.",
          ],
          [
            "Every menu fades into the background",
            "On macOS 26 and 27, turn on Show menu bar background. On macOS 15, turn on Reduce transparency.",
          ],
          [
            "The bar is hard to read for a few seconds at a time",
            "Pause the loop when the problem appears. Check for passing lights or clouds.",
          ],
          [
            "One monitor looks fine and the other does not",
            "Compare the upper corners of each screen. Different shapes crop the same image differently.",
          ],
        ],
      },
      { type: "h2", text: "Keep the photograph and change the crop" },
      {
        type: "p",
        text: "A photo that is taller than your screen’s shape gives you a choice of what sits behind the menu bar. Move the crop until a plain, even area is at the top.",
      },
      {
        type: "p",
        text: "Open the [wallpaper resizer](/tools/wallpaper-resizer), choose your display, drag the photo to frame it and export a copy. Apply it and look at the clock again. For a video, check the brightest moment and the darkest moment before you settle on a crop. A mostly dark city can still have a train that flashes across the upper edge once a minute.",
      },
      { type: "h2", text: "Check which setting you are changing" },
      {
        type: "p",
        text: "On macOS 15, MacWall has a **Tint the menu bar with wallpaper colors** switch in **Settings → General**. MacWall hides that row on macOS 26 and later. Show menu bar background and Reduce transparency belong to macOS. If the Dock looks different after your test, Reduce transparency is on.",
      },
      {
        type: "p",
        text: "Check both versions of a [light and dark wallpaper](/blog/light-dark-wallpaper-mac). A pale morning image and a night shot with a bright moon can each cause trouble in a different corner. If you switch between [desktop Spaces](/blog/wallpaper-spaces-mac), test the one where you spend the most time reading menus first.",
      },
      ...sourcesBlocks([
        apple(
          "Change Menu Bar settings on Mac",
          "guide/mac-help/change-menu-bar-settings-mchlad96d366/mac",
          reread
        ),
        apple(
          "Change display colors on Mac to make it easier to see what’s onscreen",
          "guide/mac-help/adjust-the-display-colors-mchl11ddd4b3/mac",
          reread
        ),
        appearance,
        macwallPage("Mac wallpaper resizer", "tools/wallpaper-resizer"),
      ]),
    ],
    faq: [
      {
        question: "Will Reduce transparency edit my wallpaper file?",
        answer:
          "No. It changes how macOS draws parts of the interface. Turn it off again to compare the original appearance.",
      },
      {
        question:
          "Why does a dark wallpaper still make some icons hard to read?",
        answer:
          "A small bright area behind the icons can matter more than the average brightness of the picture. Check the actual strip along the top during the entire loop.",
      },
    ],
  },
  {
    slug: "wallpaper-external-display-reconnect-mac",
    pathname: "/blog/wallpaper-external-display-reconnect-mac",
    title: "Restore a Mac Wallpaper After Reconnecting",
    headline:
      "How to Keep the Right Wallpaper When You Dock or Undock a MacBook",
    description:
      "Set up a MacBook at two desks and keep the right wallpaper on each monitor. Check display memory, mirroring and changes that affect every screen.",
    excerpt:
      "Learn what your laptop remembers when you take it from a home display to an office monitor and back.",
    category: "guides",
    publishedAt,
    updatedAt: "2026-12-20",
    keywords: [
      "Mac wallpaper external monitor reconnect",
      "MacBook dock wallpaper changes",
      "remember wallpapers per monitor",
      "MacWall display setups",
    ],
    sections: [
      {
        type: "p",
        text: "To keep separate wallpapers when you reconnect a monitor, set the display to extend your desktop in **System Settings → Displays**. In **MacWall → Settings → Wallpaper**, under **Displays**, turn off **Same wallpaper on all displays**. The section shows up once a second display is connected. Use the menu beside **Set Wallpaper** to choose a specific display. MacWall remembers the assignment for that combination of screens.",
      },
      { type: "h2", text: "Try one laptop and two desks" },
      {
        type: "p",
        text: "Say you like a lake on your MacBook away from your desk. At home, you want a forest on that same laptop beside an ocean on a wide monitor. At work, you want the office display to show a gray skyline. Start with different colors for all four scenes so you can recognize each assignment during the test.",
      },
      {
        type: "ol",
        items: [
          "With the laptop alone, set the lake. Let it finish downloading and check that it plays.",
          "Connect the home monitor. In MacWall’s **Settings → Wallpaper**, check that both screens are listed under **Displays**. Open the ocean, then select the home monitor by name from the Set Wallpaper menu.",
          "With both displays still connected, open the forest and select just the built-in display. Disconnect the monitor and check for the lake on the laptop.",
          "At the office, extend the desktop to the work monitor and set the skyline on that display alone. On your next visit home, reconnect the same home monitor with the laptop open and check both screens.",
        ],
      },
      {
        type: "p",
        text: "MacWall remembers up to 16 combinations of connected displays. It identifies an external screen using the model, vendor and serial number when available. With two identical displays that report no serial number, the app may rely on identifiers from macOS. Check the names and assignments again if you change docks or replace a monitor with an identical model.",
      },
      { type: "h2", text: "Which changes carry over to other desks?" },
      {
        type: "table",
        columns: ["Action", "Effect to expect"],
        rows: [
          [
            "Set a loop on one display",
            "Its assignment belongs to the current combination of displays.",
          ],
          [
            "Choose All Displays",
            "The new choice follows those connected screens into other remembered setups.",
          ],
          [
            "Turn on Shuffle or Playlists",
            "Automatic changes affect all displays even when the usual Set Wallpaper button targets one.",
          ],
          [
            "Connect a monitor for the first time",
            "A new screen can start with the main display’s wallpaper. Give it its own selection.",
          ],
        ],
      },
      {
        type: "p",
        text: "This explains a common surprise. You set a sunset everywhere at home, then unplug the cable and expect the lake. Because the built-in display was part of that change, it keeps the sunset. Set the lake again while undocked. At home, use the specific display names to adjust the pair.",
      },
      { type: "h2", text: "If the old picture still comes back" },
      {
        type: "p",
        text: "Temporarily turn off automatic changes. Confirm that the two monitors show an extended desktop and that the expected video is still in your Library. Then look at **Displays** in MacWall’s **Settings → Wallpaper**: each screen shows the name of its wallpaper. Set the right one again for the screen that is wrong, by name, from the menu beside **Set Wallpaper**. MacWall replaces what it remembered for this combination of screens, and your other desk arrangements stay as they are.",
      },
      {
        type: "p",
        text: "If the problem is a cropped picture after reconnecting, check [screen fit and dimensions for two displays](/blog/multi-monitor-wallpaper-mac). When moving to a new computer, plan to [rebuild monitor assignments after transferring settings](/blog/mac-wallpaper-backup-restore).",
      },
      ...sourcesBlocks([displays, setup, releases]),
    ],
    faq: [
      {
        question: "Does it matter which monitor I plug in first?",
        answer:
          "MacWall identifies the setup from the connected screens regardless of order. Let macOS finish detecting them before changing the assignment.",
      },
      {
        question: "Which screen changes if I just click Set Wallpaper?",
        answer:
          "With Same wallpaper on all displays turned off, the button targets the display containing the MacWall window. The arrow beside it lets you pick a display explicitly.",
      },
    ],
  },
  {
    slug: "wallpaper-speed-mac",
    pathname: "/blog/wallpaper-speed-mac",
    title: "Slow Down or Speed Up a Live Wallpaper on Mac",
    headline: "How to Change Live Wallpaper Playback Speed on Mac",
    description:
      "Find MacWall’s speed menu, work out how long a slower loop will last and learn when a speed choice follows one wallpaper or the whole library.",
    excerpt:
      "Turn a twelve-second waterfall into a gentler sixteen-second loop without editing the video.",
    category: "features",
    publishedAt,
    updatedAt: "2026-12-26",
    keywords: [
      "live wallpaper speed Mac",
      "slow down video wallpaper",
      "MacWall playback speed",
      "wallpaper loop duration",
    ],
    sections: [
      {
        type: "p",
        text: "Click **1×** in MacWall’s **player bar** while a wallpaper is active. Choose **0.75×** to slow it down a little or **0.5×** for half speed. Select **1×** to return to the original pace. The MacWall menu bar icon has the same speeds. On macOS 26 and later the choice follows that wallpaper. On macOS 15 the speed setting applies across your library.",
      },
      { type: "h2", text: "How long a loop lasts at each speed" },
      {
        type: "table",
        columns: [
          "Player bar choice",
          "Length of a 12-second loop",
          "Passes in one minute",
        ],
        rows: [
          ["0.5×", "24 seconds", "2½"],
          ["0.75×", "16 seconds", "3¾"],
          ["1×", "12 seconds", "5"],
          ["1.25×", "9.6 seconds", "6¼"],
          ["1.5×", "8 seconds", "7½"],
          ["2×", "6 seconds", "10"],
        ],
        caption:
          "Divide the clip’s normal length by the speed multiplier to find the new playback time.",
      },
      { type: "h2", text: "Find the controls for your version of macOS" },
      {
        type: "p",
        text: "If you cannot see the player bar at the bottom of MacWall’s window, choose **View → Show Player Bar** in the menu bar. Look for the picture and the name of the active background: the bar controls your wallpaper, not your song.",
      },
      {
        type: "ul",
        items: [
          "**macOS 15 Sequoia.** In **Settings → Wallpaper**, the Speed slider runs from 0.25× to 4× in quarter steps. A change also affects the next wallpaper you choose. Return to 1× before comparing two new clips.",
          "**macOS 26 and later.** Set the rate from the player bar. Once a wallpaper has its own rate, **Settings → Wallpaper** shows **Own speed**. **Reset All** there removes all individual speed choices. For just one scene, pick 1× on its bar.",
        ],
      },
      {
        type: "p",
        text: "On a desk with different loops on two screens, check the wallpaper name in the bar first. It normally follows the main display. A speed saved for a particular wallpaper follows that item when you use it elsewhere. If you want different paces on two monitors, try two different clips and set each rate while its name is showing in the player bar.",
      },
      { type: "h2", text: "When a slower loop looks less smooth" },
      {
        type: "p",
        text: "At half speed a 24 fps source has only twelve original frames to show per second. A fast pan can look choppy. Try 0.75× or a clip shot with a stationary camera. If you record your own scene at 60 fps, playing it at half speed gives you 30 original frames each second. Check the source rate in QuickTime Player with Command-I.",
      },
      {
        type: "p",
        text: "If the background changes to another scene too soon, adjust **Change every** in the [wallpaper slideshow](/blog/wallpaper-slideshow-mac). If the image stays perfectly still at every speed, check whether you paused playback or chose a [moving screen saver with a still desktop](/blog/video-screen-saver-mac). Changing speed leaves a paused wallpaper paused.",
      },
      ...sourcesBlocks([inspector, releases, setup]),
    ],
    faq: [
      {
        question: "Does changing speed rewrite the video file?",
        answer:
          "No. The rate is a playback setting. You can restore the original pace at 1× without exporting another copy.",
      },
      {
        question: "Why can’t I find a speed slider on macOS Tahoe?",
        answer:
          "On Tahoe and later, click 1× in the player bar, or use the MacWall menu bar icon. The library-wide slider belongs to macOS 15.",
      },
    ],
  },
  {
    slug: "wallpaper-macos-compatibility",
    pathname: "/blog/wallpaper-macos-compatibility",
    title: "MacWall Compatibility by macOS Version",
    headline: "Which Macs Can Run Live Wallpapers and Lock Screen Video?",
    description:
      "Check MacWall support on Sonoma, Sequoia, Tahoe and Golden Gate. Find out what works on Intel Macs and what changes after a macOS upgrade.",
    excerpt:
      "Check your operating system and Mac model before you plan an upgrade for a single wallpaper feature.",
    category: "macos",
    publishedAt,
    updatedAt: "2026-12-26",
    keywords: [
      "MacWall compatibility",
      "live wallpaper macOS 15",
      "macOS 26 wallpaper support",
      "macOS 27 Golden Gate wallpaper",
      "Intel Mac live wallpaper",
    ],
    sections: [
      {
        type: "p",
        text: "**MacWall requires macOS 15 Sequoia or later for desktop video. Moving wallpaper on the Lock Screen and screen saver requires macOS 26 Tahoe or later.** The app runs on Intel and Apple silicon Macs with a supported operating system. Apple limits macOS 27 Golden Gate to Apple silicon.",
      },
      { type: "h2", text: "Which features work on your Mac today?" },
      {
        type: "p",
        text: "Open **Apple menu → About This Mac**. Read the name and version of macOS and look for the chip or processor. Also note the model year if your Mac has an Intel processor. Two laptops with the same screen size can have different upgrade options. If your Mac has macOS 15 or later, you can [download MacWall](/download).",
      },
      {
        type: "table",
        columns: [
          "Installed system",
          "MacWall desktop video",
          "MacWall Lock Screen and screen saver video",
        ],
        rows: [
          [
            "Sonoma 14 or earlier",
            "Current MacWall requires a newer system.",
            "Use the screen savers supplied by Apple.",
          ],
          [
            "Sequoia 15",
            "Yes, while MacWall App is running.",
            "Still frame on the Lock Screen.",
          ],
          [
            "Tahoe 26",
            "Yes, with System Wallpaper or MacWall App.",
            "Yes, with a trial or Pro. Intel Macs need System Wallpaper playback.",
          ],
          [
            "Golden Gate 27",
            "Yes, with either playback mode.",
            "Yes, with a trial or Pro.",
          ],
        ],
        caption:
          "MacWall, including wallpaper playback, synced lyrics and the Notch Hub, also requires the 24-hour trial or Pro.",
      },
      {
        type: "p",
        text: "**Depth Effect** puts the subject of your wallpaper in front of a Lock Screen clock. It needs macOS 26 or later and System Wallpaper playback. Turn it on in **MacWall → Settings → Lock Screen**. Then set **Show large clock** to **Never** in **System Settings → Wallpaper → Clock Appearance**, or MacWall’s clock won’t appear.",
      },
      { type: "h2", text: "Three upgrade decisions" },
      {
        type: "p",
        text: "**A MacBook Air with M1 on Sequoia.** If all you want is a moving desktop, you already meet the requirement. Keep MacWall running and use **Settings → General → Open MacWall at login** if you want it to start with your session. A [personal video screen saver](/blog/video-screen-saver-mac) is a reason to check your upgrade options.",
      },
      {
        type: "p",
        text: "**An Intel Mac.** [Apple’s Tahoe list](https://support.apple.com/en-us/122867) has four Intel models: MacBook Pro (16-inch, 2019), MacBook Pro (13-inch, 2020, four Thunderbolt 3 ports), iMac (27-inch, 2020) and Mac Pro (2019). On Tahoe, they can use Lock Screen video with System Wallpaper playback. [macOS 27 needs Apple silicon](https://support.apple.com/en-us/127255), so none of the four can move to it.",
      },
      {
        type: "p",
        text: "**A Mac staying on Sonoma or Ventura.** MacWall won’t run there. Choose a built-in aerial or a picture from your library in System Settings. The [guide to the wallpapers in each macOS release](/blog/macos-wallpapers) explains what Apple provides. If you depend on an older work application, verify its compatibility before deciding on a system update.",
      },
      { type: "h2", text: "Check playback after an upgrade" },
      {
        type: "ol",
        items: [
          "Before the upgrade, [save your settings and original clips](/blog/mac-wallpaper-backup-restore). Note which scene belongs on each monitor.",
          "Afterward, open **MacWall → Settings → Help & About → Check Now**. Open the Library and test a familiar clip on your main screen.",
          "On Tahoe and later, the first choice in **Settings → Wallpaper** is how it plays. System Wallpaper can continue playing after you quit MacWall. MacWall App needs to stay running for the desktop to move.",
          "Apply a Lock Screen video if you want one. Lock the Mac with Control-Command-Q, then unlock it and check the desktop again. If you use a dock, reconnect it and confirm both assignments.",
        ],
      },
      {
        type: "p",
        text: "The wallpaper and the music on the Lock Screen are separate features. To show the song that plays and its lyrics there, see [songs and lyrics on the Lock Screen](/blog/mac-lock-screen-music-player). For video on Golden Gate, follow the [macOS 27 checks](/blog/macos-27-lock-screen-live-wallpaper).",
      },
      ...sourcesBlocks([
        macwallPage("Install MacWall on Mac", "docs/install-macwall"),
        blogSources.appleMacOSVersions,
        apple(
          "macOS Tahoe 26 is compatible with these computers",
          "en-us/122867",
          reread
        ),
        apple(
          "macOS 27 Golden Gate is compatible with these computers",
          "en-us/127255"
        ),
        lockScreen,
      ]),
    ],
    faq: [
      {
        question: "Do I need to download a separate Intel edition?",
        answer:
          "No. MacWall ships one universal app for both processor families. Check the installed macOS version on the Intel Mac first.",
      },
      {
        question:
          "Can I keep an existing desktop video playing with MacWall closed?",
        answer:
          "On macOS 26 or later, choose System Wallpaper. Keep the app open if it also needs to run a schedule, music features or other app controls.",
      },
    ],
  },
  {
    slug: "mac-wallpaper-backup-restore",
    pathname: "/blog/mac-wallpaper-backup-restore",
    title: "Back Up MacWall and Move to a New Mac",
    headline: "How to Back Up MacWall Settings and Restore Your Wallpapers",
    description:
      "Export your MacWall settings, keep copies of personal videos and rebuild playlists and monitor assignments when you move to a new Mac.",
    excerpt:
      "Your settings file leaves out video files and display assignments. Here’s what to save before the old Mac goes away.",
    category: "guides",
    publishedAt,
    updatedAt: "2026-12-26",
    keywords: [
      "back up MacWall settings",
      "transfer wallpapers new Mac",
      "restore custom wallpaper Mac",
      "MacWall export import settings",
      "Time Machine wallpaper files",
    ],
    sections: [
      {
        type: "p",
        text: "Open **MacWall → Settings → Storage & Reset**, click **Export…** beside Export settings and save the file with your backups. Keep a separate copy of every personal video or photo you want on the new Mac. MacWall exports your preferences. Your wallpapers, license and display assignments stay on the original computer.",
      },
      { type: "h2", text: "What to put in the backup" },
      {
        type: "table",
        columns: ["Item", "How to keep it"],
        rows: [
          [
            "App preferences",
            "Use Export settings. Give the file a name with the Mac and date.",
          ],
          [
            "Personal videos and pictures",
            "Back up the original files, including any cropped or edited versions you actually use.",
          ],
          [
            "Catalog wallpapers",
            "Save the names or bookmark each wallpaper page so you can find it again if it remains available.",
          ],
          [
            "Playlists and monitor assignments",
            "Take a screenshot of your times and write down the wallpaper for each display.",
          ],
          [
            "Pro activation",
            "Keep your license information separately. See the activation guide before switching Macs.",
          ],
        ],
      },
      {
        type: "p",
        text: "A useful test is to pick one private clip and find its original in Finder. Open that file directly and watch a few seconds. Seeing the clip play inside the old app tells you only that the app can still reach its own copy. If the original is missing, check the folder where you last edited it and any Time Machine backups of that folder.",
      },
      { type: "h2", text: "Write down what the file leaves out" },
      {
        type: "p",
        text: "The settings file leaves out choices you make again on each Mac, including:",
      },
      {
        type: "ul",
        items: [
          "Playlist times and the wallpapers in them",
          "The sound and speed of single wallpapers",
          "Which wallpaper each monitor shows",
          "Your playback mode, System Wallpaper or MacWall App",
          "The Lock Screen wallpaper",
          "Notification and privacy choices",
        ],
      },
      {
        type: "p",
        text: "Write each start time beside its wallpaper’s name, with its speed if you changed it. Note the display names while you are still docked.",
      },
      { type: "h2", text: "Restore in an order you can check" },
      {
        type: "ol",
        items: [
          "[Install MacWall](/docs/install-macwall) on the destination Mac. If it already has preferences you want to keep, export those to a separate file before importing another set.",
          "Open **Settings → Storage & Reset** and click **Import…** beside Import settings. Select the file from the old Mac and read the summary. If MacWall says it came from a newer version, update the app first.",
          "Check [license and activation](/docs/license-and-activation). Bring your original files across and add them with **Add Wallpaper → Private**. For catalog items, open the [saved wallpaper links](/blog/set-wallpaper-from-browser-mac) on the destination Mac.",
          "Choose your playback mode, set the desktop and Lock Screen and rebuild the times in Playlists. Reapply any [individual speed choices](/blog/wallpaper-speed-mac) to the new Library items.",
          "Connect the monitors you normally use and [assign each display](/blog/wallpaper-external-display-reconnect-mac). Review permissions and privacy choices on this computer.",
        ],
      },
      {
        type: "p",
        text: "Keep the old copy until the new Mac has played a private clip, opened a catalog wallpaper and made a scheduled change. If a file is missing from a folder backed up by Time Machine, open that folder, browse its earlier backups and restore the item you need. Check it in QuickTime before importing it again.",
      },
      ...sourcesBlocks([
        releases,
        imports,
        macwallPage(
          "MacWall License & Activation",
          "docs/license-and-activation"
        ),
        apple(
          "Restore items backed up with Time Machine on Mac",
          "guide/mac-help/restore-files-mh11422/mac"
        ),
      ]),
    ],
    faq: [
      {
        question: "Does importing preferences activate Pro?",
        answer:
          "No. The transfer file leaves out the license and trial. Activate the new Mac separately and check the device allowance on your license.",
      },
      {
        question:
          "Is a settings export enough to recover a deleted private recording?",
        answer:
          "No. The file contains settings. Look for the recording in your original media folder or a backup that includes the video itself.",
      },
    ],
  },
  {
    slug: "set-wallpaper-from-browser-mac",
    pathname: "/blog/set-wallpaper-from-browser-mac",
    title: "Set a Mac Wallpaper From Your Browser",
    headline: "How to Set a Mac Wallpaper From Your Browser",
    description:
      "Set a picture from Safari or another browser as your Mac wallpaper, use a photo or a plain color, or open a live wallpaper from the MacWall website.",
    excerpt:
      "Use a picture from a web page, a photo or a plain color, or open a live wallpaper you found on your phone.",
    category: "guides",
    publishedAt,
    updatedAt: "2026-12-26",
    keywords: [
      "set wallpaper from browser Mac",
      "MacWall Set on Mac",
      "send wallpaper to Mac",
      "open wallpaper link on Mac",
      "MacWall website links",
    ],
    sections: [
      {
        type: "p",
        text: "**For a picture in Safari, Control-click it and choose Use Image as Desktop Wallpaper.** In other browsers, save the image, then Control-click the file in Finder and choose **Set Desktop Picture**. For a live wallpaper from the MacWall gallery, follow the [steps below](#live-wallpaper).",
      },
      { type: "h2", text: "Use a photo or a plain color" },
      {
        type: "ul",
        items: [
          "**A photo from the Photos app.** Select it, click the Share button in the toolbar, then click **Set Wallpaper**.",
          "**A file on your Mac.** Open **System Settings → Wallpaper** and drag the image onto the thumbnail at the top.",
          "**A plain color.** Open **System Settings → Wallpaper → Colors** and pick one. Click the Add button to make your own.",
        ],
      },
      {
        type: "p",
        text: "[Apple’s wallpaper guide](https://support.apple.com/guide/mac-help/choose-your-desktop-picture-mchlp3013/mac) has the same steps, and all of them set a still picture. A small image can look soft on a large screen, so check it in the [wallpaper checker](/tools/wallpaper-checker) first. For every wallpaper category in System Settings, see [how to set a wallpaper on a Mac](/blog/how-to-set-live-wallpaper-mac).",
      },
      {
        type: "h2",
        text: "Open a live wallpaper from the MacWall gallery",
        id: "live-wallpaper",
      },
      {
        type: "p",
        text: "Open a single wallpaper in the [MacWall web gallery](/wallpapers). On your Mac, click **Set on Mac** or **Have MacWall? Open it**. If your browser asks whether to open MacWall, confirm the app name. The app opens the wallpaper’s page. Choose **Download and Set** or **Set Wallpaper** when you want it on your desktop.",
      },
      { type: "h2", text: "Which button should you see?" },
      {
        type: "table",
        columns: ["On the page", "What to do"],
        rows: [
          [
            "Set on Mac",
            "Open the selected scene in MacWall. Leave the tab open until the app shows the matching wallpaper.",
          ],
          [
            "Download free",
            "Get the app if you need it. If it is already installed, use Have MacWall? Open it beside the download.",
          ],
          [
            "Send to my Mac",
            "On a phone, tablet or Windows computer, email yourself the link or use the share option.",
          ],
        ],
        caption:
          "The site uses the device and this browser’s previous download activity to choose the button. A new browser can offer the installer even if you already have the app.",
      },
      {
        type: "p",
        text: "On a first installation, open the disk image, drag MacWall into Applications and start the app from there. Complete setup, then return to the original gallery tab and open the link again. The installer is the same whichever scene led you to it. The wallpaper page preserves your choice.",
      },
      { type: "h2", text: "Take a scene from a phone to your desk" },
      {
        type: "ol",
        items: [
          "Open the page of a single wallpaper, not a collection, and tap **Send to my Mac**. Enter an email address you can open on your Mac, or tap **Or share the link instead** to use the device’s sharing options.",
          "If the page says the link was copied, paste it into a note you can open on your Mac. The link identifies the wallpaper, so there is no need to move a large video through your phone.",
          "At your desk, open the saved link, check the picture and title, then use the app-opening button. For a second monitor, open the menu beside Set Wallpaper and choose the [display you want](/blog/wallpaper-external-display-reconnect-mac).",
        ],
      },
      { type: "h2", text: "Control what downloads when you follow a link" },
      {
        type: "p",
        text: "In **MacWall → Settings → Wallpaper**, look for **Wallpapers opened from the website**. For an eligible wallpaper you have yet to save, **Ask First** puts Download and Set on the detail page. **Download** starts fetching the wallpaper as the link opens. **Just Open** lets you inspect the scene first. That last setting is useful when you are comparing several choices on a limited connection.",
      },
      {
        type: "p",
        text: "If nothing opens, launch MacWall from Applications and try the same link again. The website can offer an installer hint if the tab keeps focus. If MacWall opens but says the scene is unavailable, search for its name with **Command-K**. A catalog entry can change or disappear. For your own local clip, follow the [private video import steps](/blog/how-to-use-video-as-wallpaper-mac).",
      },
      ...sourcesBlocks([
        customize,
        wallpaper,
        macwallPage("MacWall wallpaper gallery", "wallpapers"),
        setup,
        macwallPage("Install MacWall on Mac", "docs/install-macwall"),
      ]),
    ],
    faq: [
      {
        question: "Can I bookmark a wallpaper without downloading the video?",
        answer:
          "Yes. Bookmark the individual detail page in your browser. Leave Just Open selected in MacWall if you also want app links to open without starting a new download.",
      },
      {
        question: "Does a shared link change the recipient’s desktop?",
        answer:
          "No. It points to a wallpaper. The recipient decides whether to open the app and apply the scene. Setting wallpapers requires the trial or Pro.",
      },
    ],
  },
]
