import { sourcesBlocks, type PageSource } from "@/lib/content/sources"
import type { BlogArticleInput, ContentBlock } from "@/lib/content/types"

const publishedAt = "2026-12-15"

function reference(name: string, path: string): PageSource {
  const apple = path.startsWith("https://support.apple.com/")
  return {
    name,
    url: apple ? path : "https://macwall.app" + path,
    publisher: apple ? "Apple Support" : "MacWall",
    accessed: publishedAt,
  }
}

const battery = reference(
  "MacWall Performance & Battery Settings",
  "/docs/performance-and-battery"
)
const menu = reference("MacWall Menu Bar Controls", "/docs/menu-bar-controls")
const setup = reference(
  "Set a Live Wallpaper on Mac",
  "/docs/set-a-live-wallpaper"
)
const install = reference("Install MacWall on Mac", "/docs/install-macwall")
const help = reference("MacWall Troubleshooting", "/docs/troubleshooting")
const imports = reference(
  "Import Your Own Video as a Mac Wallpaper",
  "/docs/import-your-own-videos"
)
const releases = reference("MacWall release notes", "/changelog")
const inspector = reference(
  "View information about a media file in QuickTime Player on Mac",
  "https://support.apple.com/guide/quicktime-player/view-information-about-a-movie-file-qtp65619118c/mac"
)
const login = reference(
  "Change Login Items & Extensions settings on Mac",
  "https://support.apple.com/guide/mac-help/mtusr003/mac"
)
const energy = reference(
  "View energy consumption in Activity Monitor on Mac",
  "https://support.apple.com/guide/activity-monitor/view-energy-consumption-actmntr43697/mac"
)

const p = (text: string): ContentBlock => ({ type: "p", text })
const h2 = (text: string): ContentBlock => ({ type: "h2", text })
const steps = (...items: string[]): ContentBlock => ({ type: "ol", items })

export const performanceArticles: BlogArticleInput[] = [
  {
    slug: "live-wallpaper-battery-mac",
    pathname: "/blog/live-wallpaper-battery-mac",
    title: "Live Wallpaper on MacBook Battery Power",
    headline: "How to Pause a Live Wallpaper When You Unplug Your MacBook",
    description:
      "Stop wallpaper motion automatically when you unplug your MacBook, or keep a lighter version playing. Check the result with a simple power test.",
    excerpt:
      "Let the charger decide when the animation runs, with a temporary override for the times you want to show it off.",
    publishedAt,
    updatedAt: "2026-12-26",
    category: "guides",
    keywords: [
      "pause live wallpaper on battery",
      "MacBook live wallpaper battery life",
      "MacWall unplugged",
    ],
    sections: [
      p(
        "Open **MacWall → Settings → Battery** and turn on **Pause on battery**. Unplug the charger. The last frame stays behind your windows. Connect power again and the video resumes, provided no other pause rule is active. For a wallpaper that keeps moving on the train, leave that switch off and choose **Lower quality on battery** instead. For what a live wallpaper costs in the first place, see [do live wallpapers drain battery on a Mac](/blog/live-wallpaper-cpu-usage-mac)."
      ),
      h2("Choose what happens away from your desk"),
      p(
        "Imagine you work at a desk in the morning and take the same laptop to a seminar in the afternoon. You like the water moving on your second screen, but you have no use for animation during a lecture. The single battery switch covers both situations. You can leave your favorite scene in place all day."
      ),
      {
        type: "table",
        columns: ["What matters today", "Setting to use", "What to expect"],
        rows: [
          [
            "A still image throughout the lecture",
            "Pause on battery",
            "The picture holds even with the desktop fully visible.",
          ],
          [
            "Gentle movement during a commute",
            "Lower quality on battery",
            "The desktop video keeps playing with fewer frames or less detail.",
          ],
          [
            "Motion only while you can see the scene",
            "Pause when windows cover the desktop",
            "Moving large windows out of the way brings the picture back to life.",
          ],
        ],
      },
      p(
        "With System Wallpaper playback, the reduced setting shows at most 30 frames a second. With MacWall App playback, it limits the long edge to 1920 pixels. A wide mountain scene can look softer, especially on a large external screen. It leaves the original file intact. Turn down the workload this way before spending time making a second export of every clip."
      ),
      h2("Check the charger, including the cable to a monitor"),
      steps(
        "Use a scene with an obvious moving detail, like a waterfall. Hide any full-screen app, then make sure the water is moving.",
        "Enable Pause on battery and disconnect power. If a connected display or dock charges the laptop, check the battery menu to see whether the Mac actually switched to battery.",
        "Open the [menu bar controls](/docs/menu-bar-controls). Press **Play** to let the scene run for the rest of this battery session.",
        "Connect power, then unplug again. The pause returns. This lets you show a friend a moving background without permanently changing the rule."
      ),
      p(
        "Changing wallpapers while unplugged can leave the next one still too. That is intentional. Selecting a new picture and explicitly pressing Play are separate actions. If motion stays off after reconnecting, check the [other automatic pauses](/blog/live-wallpaper-pause-full-screen) before troubleshooting the charger."
      ),
      h2("Does the change matter on your MacBook?"),
      p(
        "Try two otherwise similar reading sessions at the same screen brightness. Download the loop first, keep the same windows open and put the desktop in view for the same amount of time. Record the battery percentage at both ends of each session. Repeat in reverse order on another day to catch the effect of background work."
      ),
      p(
        "The Energy tab in Activity Monitor gives a relative score. A difference of two points does not mean two hours of battery life. Read the [CPU and energy guide](/blog/live-wallpaper-cpu-usage-mac) for a closer comparison of the processes doing the work, especially if macOS is playing the wallpaper."
      ),
      ...sourcesBlocks([battery, menu, energy]),
    ],
    faq: [
      {
        question: "Can I keep using a 4K file on battery?",
        answer:
          "Yes. Changing the battery setting affects playback. Keep the full file for the next time you connect power.",
      },
      {
        question: "Why is Lower quality on battery unavailable?",
        answer:
          "Pause on battery takes priority. Turn that switch off if you want a lighter moving desktop while unplugged.",
      },
    ],
  },
  {
    slug: "live-wallpaper-memory-mac",
    pathname: "/blog/live-wallpaper-memory-mac",
    title: "How Much RAM Does a Live Wallpaper Use on Mac?",
    headline: "Measure How Much Memory Your Live Wallpaper Uses on a Mac",
    description:
      "Use Activity Monitor to compare a still desktop, a running wallpaper and two displays. Learn what memory pressure and cached files actually tell you.",
    excerpt:
      "Read memory pressure alongside app memory, then test the one change that matters on a desk with two displays.",
    publishedAt,
    updatedAt: "2026-12-26",
    category: "guides",
    keywords: [
      "Mac live wallpaper RAM usage",
      "wallpaper memory pressure macOS",
      "MacWall Activity Monitor",
    ],
    sections: [
      p(
        "For a useful RAM reading, open **Activity Monitor → Memory**, find MacWall and compare the whole Mac’s **Memory Pressure** graph before and after starting your wallpaper. There is no fixed memory figure for every Mac. The player, the number of different clips and the windows you leave open all affect the result."
      ),
      h2("A small movie on disk can still fill large frames"),
      p(
        "Take an example frame 3840 pixels wide by 2160 pixels high. In a hypothetical format that stores four bytes per pixel, that single picture occupies 33,177,600 bytes, about 31.6 MiB. That is simple image arithmetic. The actual decoder can use a different format, share surfaces or hold several pictures while it prepares the next one."
      ),
      p(
        "A compressed movie might spend very few bytes describing a still sky from one frame to the next. The display still has to show every pixel in that sky. That is why the file size beside a download is such a poor way of guessing the RAM it will use. Our [hardware decoding explainer](/blog/hardware-video-decode) follows the picture from file to display."
      ),
      h2("Run a comparison you can reproduce"),
      steps(
        "Save a loop locally first. Let the download finish, close the gallery window and give any other work on the Mac time to settle.",
        "With MacWall open, choose **Wallpaper → Stop Wallpaper** in the menu bar to get your standard desktop back. Choose a still image as your baseline. Keep Activity Monitor in a small window so it leaves the desktop visible.",
        "Note Memory Pressure, Memory Used, Compressed and Swap Used. Find MacWall in the list and record its Memory value separately. Clear the search to see the other processes again.",
        "Set the downloaded clip and close the gallery again. Wait for several passes through the loop. Take the same readings without opening new apps.",
        "Repeat after pausing. The picture remains on screen, so the player may keep resources ready for when you press Play. Stopping and pausing answer different questions."
      ),
      h2("Interpret the differences"),
      p(
        "A high Memory Used figure alone can be misleading. macOS can use available memory to cache recently accessed files and reclaim it as needed. Look for a sustained change in pressure and whether the apps you work in feel slower. Swap Used can reflect earlier activity, so write down where it started."
      ),
      p(
        "On macOS 26 and later, **System Wallpaper** can keep playing after MacWall quits. If the MacWall row disappears while the picture keeps moving, you are measuring just the app window and its services. Keep the system readings in your notes. They still include other work, so avoid assigning the whole difference to the video."
      ),
      h2("A second display makes a useful test"),
      p(
        "Set the same loop on both displays, then change only one screen to a different video. With **System Wallpaper** playback, two displays showing the same loop share one player, and a second distinct clip needs its own decode work. With **MacWall App** playback, each display has its own player even when the loop is the same. Compare those runs before lowering resolution everywhere. If motion stops during the test, check [why a wallpaper can appear frozen](/blog/live-wallpaper-freezing-mac). For the display controls, see [wallpapers on multiple monitors](/blog/multi-monitor-wallpaper-mac)."
      ),
      ...sourcesBlocks([
        reference(
          "View memory usage in Activity Monitor on Mac",
          "https://support.apple.com/guide/activity-monitor/view-memory-usage-actmntr1004/mac"
        ),
        setup,
        battery,
      ]),
    ],
    faq: [
      {
        question: "Does a longer clip always need more RAM?",
        answer:
          "No. A player can decode a few frames at a time. A longer clip usually needs more storage than a shorter one encoded at the same data rate.",
      },
      {
        question: "Will clearing the wallpaper cache reduce RAM usage?",
        answer:
          "The storage controls are for files on disk. Check the pressure graph and compare playback states before clearing anything.",
      },
    ],
  },
  {
    slug: "60fps-wallpaper-mac",
    pathname: "/blog/60fps-wallpaper-mac",
    title: "When to Use a 60 fps Live Wallpaper on Mac",
    headline: "Is 60 fps Worth It for a Live Wallpaper on Your Mac?",
    description:
      "Check your source video in QuickTime, compare 30 and 60 fps on your Mac display, and choose a frame rate for pans, water or a quiet desktop.",
    excerpt:
      "A passing train shows the difference between frame rates much more clearly than a patch of slowly drifting fog.",
    publishedAt,
    category: "guides",
    keywords: [
      "60 fps live wallpaper Mac",
      "30 vs 60 fps desktop video",
      "MacBook wallpaper refresh rate",
    ],
    sections: [
      p(
        "Choose a genuine 60 fps source for a fast camera move, a passing train or a city drive. For mist, a candle or gentle rain behind your windows, start with 24 or 30 fps. Check the frame rate in **QuickTime Player → Window → Show Movie Inspector** before re-exporting a clip or changing the settings on your Mac."
      ),
      h2("What a higher frame rate changes"),
      p(
        "Imagine a bright lamppost crossing 600 pixels of the screen in one second. At a constant speed and 30 distinct frames per second, it moves 20 pixels between images. At 60, the gap falls to 10 pixels. That smaller jump can make the pole easier to follow. It also explains why a stationary mountain gives you very little to compare."
      ),
      p(
        "Saving a 30 fps recording as 60 fps by repeating each frame leaves the lamppost in exactly the same positions. A video editor that estimates intermediate frames can introduce warped edges. Zoom in on railings and wires before deciding that the smoother version is worth keeping."
      ),
      h2("Check three independent settings"),
      {
        type: "table",
        columns: ["Where to look", "What it tells you", "Example"],
        rows: [
          [
            "QuickTime Player, Command-I",
            "How many frames the file carries per second",
            "A reading near 59.94 fps is close to 60.",
          ],
          [
            "System Settings → Displays",
            "How frequently the selected panel can refresh",
            "A supported 60 Hz display can refresh twice per 30 fps frame.",
          ],
          [
            "MacWall player bar",
            "How fast the scene moves through its running time",
            "At normal speed a ten-second clip takes about ten seconds to play.",
          ],
        ],
      },
      p(
        "Refresh options vary by Mac, cable and display. A 120 Hz panel can show the same 30 fps frame four times at a fixed 120 Hz. It cannot supply new positions for the lamppost in a file that only has thirty of them. Leave an adaptive display on its usual setting for your first comparison."
      ),
      h2("Make a fair A/B pair"),
      steps(
        "Start with a short recording you own that has real 60 fps motion. Export a second copy at 30 fps with the same crop, dimensions, codec and running time.",
        "Use [Add Wallpaper → Private](/docs/import-your-own-videos) for both copies. Keep the files easy to identify by adding the rate to each filename before importing.",
        "Plug the MacBook into power, put both files on the same display in turn and compare one identifiable edge during the middle of the shot.",
        "Open the windows you normally use. If the only visible difference now sits behind your spreadsheet, keep the lower rate for daily use."
      ),
      p(
        "If both versions jump only when the movie starts again, work on the [loop boundary](/blog/wallpaper-video-loop-seam). If the higher rate feels good while plugged in but costs too much during the day, set up [battery playback rules](/blog/live-wallpaper-battery-mac). MacWall has retired the old Frame rate control. Use the [format guide](/blog/video-formats-and-codecs) to choose a codec for your next export."
      ),
      ...sourcesBlocks([
        inspector,
        reference(
          "Change the refresh rate on your MacBook Pro or Apple display",
          "https://support.apple.com/en-us/102297"
        ),
        imports,
        releases,
      ]),
    ],
    faq: [
      {
        question:
          "Does choosing 2× speed make a 30 fps movie into a smoother wallpaper?",
        answer:
          "It shortens the running time. The original frames still show exactly the same gaps in movement. Start with higher-rate footage if you want more detail at normal speed.",
      },
      {
        question:
          "Does a 60 fps file guarantee 60 frames will appear each second?",
        answer:
          "No. Display timing, power settings and the work the Mac is doing can all affect what reaches the screen.",
      },
    ],
  },
  {
    slug: "live-wallpaper-freezing-mac",
    pathname: "/blog/live-wallpaper-freezing-mac",
    title: "Live Wallpaper Frozen on Mac? Check These First",
    headline: "Why Your Mac Live Wallpaper Stops on One Frame",
    description:
      "Use the pause message, a known working clip and a timing test to find out why a Mac wallpaper stops moving or freezes at the same moment.",
    excerpt:
      "The moment the picture stops tells you whether to check the file, the player or an automatic pause.",
    publishedAt,
    updatedAt: "2026-12-20",
    category: "guides",
    keywords: [
      "live wallpaper Mac frozen",
      "Mac wallpaper stopped moving",
      "MacWall playback stuck",
    ],
    sections: [
      p(
        "Click the MacWall menu bar icon before restarting anything. Read the status beneath the current wallpaper, then press **Play** if it is paused. If motion returns and stops again, note the next thing that happens. Unplugging a cable, maximizing a window and reaching the same frame in a clip point to three different causes."
      ),
      h2("Identify the symptom while it is still happening"),
      {
        type: "table",
        columns: ["What you see", "First check"],
        rows: [
          [
            "A sharp still frame immediately after unplugging",
            "Look for Paused on battery and check [battery playback](/blog/live-wallpaper-battery-mac).",
          ],
          [
            "Motion stops as windows fill the screen",
            "Expose most of the desktop. Review [the window rules](/blog/live-wallpaper-pause-full-screen).",
          ],
          [
            "A brief hitch every time a wave reaches the shore",
            "Watch the source near its [loop boundary](/blog/wallpaper-video-loop-seam).",
          ],
          [
            "No picture after opening the lid",
            "Check whether windows still appear on that [display after sleep](/blog/wallpaper-black-after-sleep-mac).",
          ],
          [
            "The app still says Downloading",
            "The player may have no complete file yet. Check [download progress](/blog/mac-wallpaper-download-stuck).",
          ],
        ],
      },
      h2("Run one clean playback test"),
      steps(
        "Write down the wallpaper name and the selected display. Save any work in other apps before changing your setup.",
        "Connect the MacBook to power, leave the desktop mostly clear and let any large video export finish. With MacWall open, check the same display again.",
        "Choose a locally downloaded clip with obvious continuous motion. Set it on that display and watch two complete cycles. This avoids waiting for a new file during the test.",
        "Switch back to the troublesome clip. If it is your own import, play the original in QuickTime Player and note whether it stops at the same instant."
      ),
      p(
        "Imagine the clip shows headlights crossing a bridge. If the picture catches just as the headlights reach the third lamp every time, inspect the file around that point. If the headlights freeze in a different spot every time you start an export, review **Pause when your Mac is busy** in Settings → Battery."
      ),
      h2("Check where motion belongs"),
      p(
        "On macOS 26 or later, the desktop can stay still by design while the Lock Screen moves. Look in **Settings → Lock Screen** to see where motion is enabled. A separate Lock Screen picture selected from the Set Wallpaper menu is a different choice. You can assign that picture without making it the desktop wallpaper."
      ),
      p(
        "If every local clip fails on the desktop, check **Settings → Help & About → Check Now**. With System Wallpaper selected, a message that macOS could not start playback may offer **Use MacWall App**. Try that mode with MacWall open. Keep the same clip and display so the result narrows the cause."
      ),
      p(
        "For a reproducible freeze, open **Settings → Help & About** and save the **Support report**, a file you can attach to an email. It has no license key, and nothing is sent by itself. Include the playback mode, the first action that stops playback and whether the second clip kept moving. Those observations are more useful than the number of times you restarted."
      ),
      ...sourcesBlocks([
        help,
        menu,
        battery,
        reference(
          "Live Lock Screen & Screen Saver on macOS",
          "/docs/live-lock-screen-and-screen-saver"
        ),
      ]),
    ],
    faq: [
      {
        question: "The entire Mac has stopped responding. Will Play fix that?",
        answer:
          "Play only controls the wallpaper. If menus and other apps also stop responding, first address the wider Mac problem. Return to the clip comparison once you can use the desktop.",
      },
      {
        question: "Why does closing MacWall leave my desktop moving?",
        answer:
          "Closing the window leaves the app running. On supported Macs, System Wallpaper can also play the desktop after you quit the app.",
      },
    ],
  },
  {
    slug: "wallpaper-black-after-sleep-mac",
    pathname: "/blog/wallpaper-black-after-sleep-mac",
    title: "Black Mac Wallpaper After Sleep or Unlock",
    headline: "How to Restore a Black Mac Wallpaper After Waking the Display",
    description:
      "Check whether the monitor, the desktop or only the video went dark after sleep. Test a local wallpaper, reconnect a display and isolate the cause.",
    excerpt:
      "A visible Finder window changes the diagnosis. Start there before reconnecting a monitor or replacing a video.",
    publishedAt,
    updatedAt: "2026-12-26",
    category: "guides",
    keywords: [
      "Mac wallpaper black after sleep",
      "black desktop after MacBook unlock",
      "live wallpaper wake issue",
    ],
    sections: [
      p(
        "After you unlock the Mac, bring a Finder window onto the dark screen. If you can read the window over a black background, the display is drawing a picture. Start with the wallpaper. If the entire monitor stays dark, check the display connection before changing MacWall settings."
      ),
      h2("When only the desktop is black"),
      steps(
        "Unlock fully and leave a corner of the desktop exposed. Close any other app that manages the wallpaper so only one is trying to set the background.",
        "Open MacWall and check which display has the wallpaper. A dock can change which screen is available while the laptop wakes. Select the affected screen explicitly.",
        "Choose a bright video that already appears under **Library → Downloaded** and click **Set Wallpaper**. Using a daylight scene makes a black opening frame easy to rule out.",
        "Try the original scene again. If the bright one worked, check your own source file and its [video format](/blog/video-formats-and-codecs). A conversion may take time on the first application."
      ),
      p(
        "If the restored scene shows a recognizable picture that stays perfectly still, use the [frozen wallpaper checklist](/blog/live-wallpaper-freezing-mac). A battery pause can be easy to miss when moving a laptop away from a dock that supplies power."
      ),
      h2("When the entire monitor is dark"),
      p(
        "Check its power and input source. If a hub or dock sits between your Mac and the screen, try the display directly on the Mac with a compatible cable. Apple also recommends disconnecting the external display from the Mac and its power source, then reconnecting it. Follow the [external display checklist](https://support.apple.com/en-us/102501) for your particular setup."
      ),
      p(
        "A built-in display that works while the external one remains blank gives you a useful place to check **System Settings → Displays**. See whether macOS recognizes the second panel. Wallpaper assignments only become useful once you have a visible picture there. If the whole Mac stays dark and unresponsive, seek help with waking the Mac itself."
      ),
      h2("Reproduce the wake without changing the setup"),
      p(
        "Keep the Mac plugged in and leave the same monitors attached. Put the Mac to sleep using the Apple menu, wake it and sign back in. Does the picture disappear with all the cables untouched? Repeat once after the change you suspect, such as docking the laptop again. Record which display fails and whether the windows on it return."
      ),
      p(
        "With **MacWall App** playback, check that MacWall is running. After a restart you may need [Open MacWall at login](/blog/wallpaper-launch-at-login-mac). On macOS 26 or later, **System Wallpaper** can continue with the app closed. Compare the two modes with the same downloaded scene if the issue persists after updating MacWall."
      ),
      p(
        "For support, describe a sequence someone else can repeat, such as “External screen only, Finder visible, bright clip works, previous clip goes black after lid close.” Include the Mac model, macOS version and whether the cable runs through a dock. If the trouble began with a macOS update, start with the [macOS 27 fixes](/blog/macos-27-lock-screen-live-wallpaper#beta-issues). See [MacWall troubleshooting](/docs/troubleshooting) for the remaining checks."
      ),
      ...sourcesBlocks([
        reference(
          "If your external display is dark or low resolution",
          "https://support.apple.com/en-us/102501"
        ),
        help,
        setup,
      ]),
    ],
    faq: [
      {
        question:
          "The Lock Screen has a picture but the desktop is dark. Which one should I set?",
        answer:
          "Select the desktop as the destination. On macOS 26 or later, choose Desktop Only from the Set Wallpaper menu if you want to keep your Lock Screen picture separate.",
      },
      {
        question: "Does wallpaper playback stop while the Mac sleeps?",
        answer:
          "Yes. When the displays wake, MacWall checks the current pause settings again. A rule that still applies can leave the image still.",
      },
    ],
  },
  {
    slug: "wallpaper-app-slow-start-mac",
    pathname: "/blog/wallpaper-app-slow-start-mac",
    title: "Why a Mac Wallpaper App Is Slow to Start",
    headline: "Is MacWall Slow to Open, Load the Gallery or Start the Video?",
    description:
      "Time the app window, catalog thumbnails and first moving frame separately. Find out which step is slow without clearing your wallpaper library.",
    excerpt:
      "Use one downloaded wallpaper and a stopwatch to separate the time it takes to open MacWall from the time it takes to play a video.",
    publishedAt,
    updatedAt: "2026-12-20",
    category: "guides",
    keywords: [
      "MacWall slow startup",
      "wallpaper app takes a long time to open",
      "Mac wallpaper gallery slow",
    ],
    sections: [
      p(
        "If MacWall seems slow to start, time the first thing you are waiting for. Can you open Settings? Can you see pictures in Explore? Can a downloaded wallpaper start moving? These events happen at different times. Testing each one separately can save you from clearing files that the app would only have to fetch again."
      ),
      h2("Make a short timing sheet"),
      p(
        "Before you begin, open a wallpaper you like and choose **Save to Library**. Confirm it appears under **Library → Downloaded**. Write down its name. Let other downloads finish and keep the same displays connected throughout. You can use a phone stopwatch or a clock showing seconds."
      ),
      {
        type: "table",
        columns: ["Record the time when…", "What that observation covers"],
        rows: [
          [
            "You open MacWall from Applications",
            "Start of a manual launch. Make sure the app was actually closed.",
          ],
          [
            "The Settings window responds to a click",
            "The local interface can accept input.",
          ],
          [
            "Pictures first appear in Explore",
            "The gallery has enough local or remote material to show you a result.",
          ],
          [
            "Your saved video moves after Set Wallpaper",
            "The selected screen has started playback.",
          ],
        ],
      },
      p(
        "Record elapsed time from the same starting point for the first three events. For the last one, start timing at the click on Set Wallpaper. This keeps the time you spend finding the clip out of the playback measurement."
      ),
      h2("Read the pattern"),
      p(
        "Suppose Settings responds quickly and a local video plays promptly, but several gallery rows stay empty. Concentrate on the catalog connection. Scroll back to a row you already viewed. Do its pictures arrive before the next unfamiliar row? A previously loaded image may be available locally. Clearing previews can make that second visit slower."
      ),
      p(
        "If the gallery is ready and a new clip stays on **Downloading**, follow the [download checklist](/blog/mac-wallpaper-download-stuck). If it reaches **Applying** and only your own recording takes a long time, compare a second local video. Some imports require conversion. Try a short H.264 copy before committing to a long export."
      ),
      p(
        "If you see **Start delay** in Playback settings, record its value and try **None** for one run. That setting can deliberately postpone motion after you select a wallpaper. It has no bearing on how quickly thumbnails appear. Start delay appears on versions of macOS before 26."
      ),
      h2("Compare like with like"),
      p(
        "Closing the main window leaves MacWall running. Reopening it from the menu bar tests an already running app. For two comparable launches, use **Quit MacWall** between runs and open the same installed copy. If you are only missing a window after signing in, check [how MacWall opens at login](/blog/wallpaper-launch-at-login-mac). A quiet menu bar launch can be intentional."
      ),
      p(
        "Keep both sets of timings, including the faster run. If every app feels sluggish, check [memory pressure](/blog/live-wallpaper-memory-mac) and wait for other heavy work to finish. For a repeatable delay in MacWall alone, include your timings with the **Support report** from **Settings → Help & About**."
      ),
      ...sourcesBlocks([install, menu, setup, help]),
    ],
    faq: [
      {
        question: "Why is the second launch faster?",
        answer:
          "The system may still have recently used files available, and some pictures may already be cached. Record first and later launches separately.",
      },
      {
        question: "Should I reinstall before timing the problem?",
        answer:
          "Start with the installed version and check for updates in Settings → Help & About. A saved local loop gives you a repeatable test without replacing any files.",
      },
    ],
  },
  {
    slug: "mac-wallpaper-offline",
    pathname: "/blog/mac-wallpaper-offline",
    title: "Use Mac Live Wallpapers Offline",
    headline: "How to Keep Your Live Wallpapers Playing Offline on a Mac",
    description:
      "Save Mac wallpapers for a trip, verify each full download and set up an offline rotation. Learn when MacWall needs to reconnect to check Pro access.",
    excerpt:
      "A favorite can still need a download. Here is how to pack a morning, afternoon and evening scene before you leave Wi-Fi.",
    publishedAt,
    updatedAt: "2026-12-20",
    category: "guides",
    keywords: [
      "live wallpaper offline Mac",
      "save wallpapers locally MacBook",
      "MacWall offline library",
    ],
    sections: [
      p(
        "MacWall can play a downloaded wallpaper without streaming it. While online, open the menu next to **Set Wallpaper**, choose **Save to Library** and wait until the menu shows **On This Mac**. Do this for each scene you plan to use. A working preview on the website says nothing about whether the full video is on your laptop."
      ),
      h2("Pack a day of backgrounds"),
      p(
        "Suppose you want a pale forest while reading on a morning train, a city scene in the afternoon and a dark sky at night. Open the [wallpaper gallery](/wallpapers) to pick the three scenes. You can save them in the app without replacing the background already on your desktop."
      ),
      steps(
        "Look at the size beside **Save to Library** when available. Add the three sizes together and leave spare space for other files on the trip.",
        "After each download finishes, open **Library → Downloaded** and check the name. Favoriting a scene alone is an unreliable way to check whether it is ready.",
        "Set each of the three on the display you will take with you. If you normally work with a large monitor, check the framing on the built-in display before leaving.",
        "Open **Playlists** and assign each saved scene to its time. Follow the [schedule walkthrough](/blog/schedule-wallpaper-mac) for a test that takes a few minutes."
      ),
      p(
        "For an unpredictable order, choose Shuffle and set **Play from** to **Downloaded**. Give it at least two choices. If you would rather see the exact same picture through the whole journey, turn automatic changes off and set a single downloaded wallpaper."
      ),
      h2("Which files survive a cleanup?"),
      p(
        "In **Settings → Storage & Reset**, the download limit can make space by removing older downloads you are no longer using. The separate **Remove unused downloads** action protects favorites, scenes in Playlists and active wallpapers. Save and favorite any extra catalog scene you want to keep available outside your schedule."
      ),
      p(
        "Clearing a preview cache leaves downloaded wallpapers in place. Deleting a download removes the local video, even if the title still appears in your library. Test again after housekeeping. If a scheduled file is unavailable, the scheduler can retry after five minutes, but it still needs a connection to fetch a missing catalog file."
      ),
      h2("Plan for license checks on a longer trip"),
      p(
        "Starting the free trial and activating Pro require a connection. Downloading movies ahead of time does not extend the 24-hour trial. The offline allowance for Pro is seven days from the last successful license check. The clock may already be running when you disconnect."
      ),
      p(
        "For a long trip, open the app online before leaving and plan an opportunity to reconnect. If a license check is overdue, reconnect to verify your existing [MacWall license](/docs/license-and-activation). If just one scene is missing while the rest play, use the [download troubleshooting guide](/blog/mac-wallpaper-download-stuck) instead."
      ),
      ...sourcesBlocks([
        setup,
        reference(
          "MacWall License & Activation",
          "/docs/license-and-activation"
        ),
        releases,
      ]),
    ],
    faq: [
      {
        question: "Does watching the website preview save the wallpaper?",
        answer:
          "No. Save it in MacWall and check for On This Mac in the wallpaper menu.",
      },
      {
        question:
          "Why did my downloaded video stop moving as soon as I left the desk?",
        answer:
          "If you disconnected the charger, check Pause on battery. A visible held frame usually means the image is present. Check the menu bar for the pause reason.",
      },
    ],
  },
  {
    slug: "mac-wallpaper-download-stuck",
    pathname: "/blog/mac-wallpaper-download-stuck",
    title: "Mac Wallpaper Download Stuck or Waiting?",
    headline: "How to Tell Why a MacWall Download Is Stuck",
    description:
      "Read the Waiting, Downloading and Applying messages in MacWall. Check storage and connectivity, then retry a wallpaper without losing your library.",
    excerpt:
      "A 100% download can still be preparing to play. Find the stage that stalled and test it without changing your desktop.",
    publishedAt,
    updatedAt: "2026-12-26",
    category: "guides",
    keywords: [
      "MacWall download stuck",
      "wallpaper waiting for network",
      "wallpaper not downloading on Mac",
    ],
    sections: [
      p(
        "**Read the button on the wallpaper page first: it tells you which step has stopped.** **Waiting…** means the transfer is waiting for a connection. **Downloading** measures the video arriving on your Mac. **Applying** means the app is setting the wallpaper. If the number reaches 100% and that last word appears, a second download is unlikely to help."
      ),
      h2("Match the message to a next step"),
      {
        type: "table",
        columns: ["Message or symptom", "What to try"],
        rows: [
          [
            "Waiting for network…",
            "Check that an ordinary page opens on this network. Finish any required Wi-Fi sign-in, then give the transfer a moment.",
          ],
          [
            "Downloading at one percentage",
            "Note the size and time. A large file on a slow connection can sit on one rounded percentage for a while.",
          ],
          [
            "Not enough free disk space",
            "Read the amount requested. Check Settings → Storage & Reset and the space available on your Mac before trying again.",
          ],
          [
            "Download was incomplete",
            "Retry from the same wallpaper page so the app can obtain and verify a complete file.",
          ],
          [
            "Applying…",
            "Check the chosen display, then try a previously downloaded clip on that same display.",
          ],
        ],
      },
      h2("Estimate whether the wait makes sense"),
      p(
        "Consider a hypothetical 120 MB wallpaper on a connection delivering 8 megabits per second to that download. Eight bits make a byte, so that is roughly one megabyte per second. Even under ideal conditions the download takes about two minutes. At a quarter of that speed it takes around eight minutes. Other apps sharing the connection can extend the wait."
      ),
      p(
        "The small preview may already be moving. The wallpaper you set comes from a separate full-quality file. Think of the preview as a way to choose the scene. For the actual download size, open the menu beside **Set Wallpaper** and look at **Save to Library**."
      ),
      h2("Test the transfer separately from playback"),
      steps(
        "Let a transfer that is making progress finish. If a previous attempt failed, retry the same item. MacWall can reuse partial data when the Mac and server still have compatible information for that file.",
        "For a catalog item you have yet to download, choose **Save to Library**. This lets the app save the file without switching your desktop.",
        "Confirm **On This Mac** in the menu, then use **Set Wallpaper**. If the picture is now visible but motion never begins, check the [playback status](/blog/live-wallpaper-freezing-mac)."
      ),
      p(
        "When the issue affects one title, record its name and the exact failure message. If every new title fails while [previous downloads play offline](/blog/mac-wallpaper-offline), tell support whether the problem follows you between ordinary networks you are permitted to use. Keep the time of the failure so it can be matched to the transfer."
      ),
      p(
        "Avoid clearing your whole library to fix a single interrupted transfer. Clearing previews leaves downloads intact. Removing the video itself means you will need to fetch it again. The [troubleshooting page](/docs/troubleshooting) covers playback errors once the download is complete."
      ),
      ...sourcesBlocks([help, setup, releases]),
    ],
    faq: [
      {
        question: "Can I cancel one transfer and try later?",
        answer:
          "If the button offers Cancel when you hover over it, you can stop that transfer. A later attempt can resume when partial data is still usable. In some cases it starts again.",
      },
      {
        question: "What if the button already says In Use?",
        answer:
          "Check which display or Lock Screen received the wallpaper. A completed application can be on a different screen than the one you are watching.",
      },
    ],
  },
  {
    slug: "live-wallpaper-pause-full-screen",
    pathname: "/blog/live-wallpaper-pause-full-screen",
    title: "Pause Mac Wallpapers Behind Full-Screen Apps",
    headline: "How to Pause a Live Wallpaper Behind a Game or a Full Desktop",
    description:
      "Use separate MacWall controls for full-screen games, tiled windows and heavy work. See why the wallpaper on a second monitor may keep moving.",
    excerpt:
      "One full-screen film and two ordinary windows can hide the same amount of wallpaper. MacWall treats them differently.",
    publishedAt,
    updatedAt: "2026-12-26",
    category: "guides",
    keywords: [
      "pause wallpaper full screen Mac",
      "Mac wallpaper behind windows",
      "pause live wallpaper gaming",
    ],
    sections: [
      p(
        "In **MacWall → Settings → Battery**, leave **Pause behind full-screen apps** on for games and video. It is enabled by default and works while MacWall is open. If you work in several ordinary windows that cover most of the screen, turn on **Pause when windows cover the desktop** as well. The second rule is off initially."
      ),
      h2("A full-screen movie and a tiled desktop"),
      p(
        "Put a movie into the player’s full-screen mode. The wallpaper on that display can pause while the player fills it. Return to the desktop and watch for motion. The frame remains available during the pause, which helps the transition back to the desktop feel natural."
      ),
      p(
        "Now place a large browser beside a document without entering full screen. They may leave very little wallpaper visible. The optional coverage setting checks how much screen area ordinary windows hide. It looks at window frames and ignores the Dock and menu bar. With System Wallpaper, the wallpaper extension can check coverage even after you close the app."
      ),
      h2("Why pulling a window back a little may do nothing"),
      p(
        "MacWall uses two thresholds for ordinary windows. At about 75% coverage the wallpaper can pause. Once paused, it waits for coverage to fall below 60% before resuming. That gap prevents the video starting and stopping repeatedly when you adjust a window by a few pixels."
      ),
      {
        type: "table",
        columns: [
          "Example window arrangement",
          "Approximate share hidden",
          "Expected result with coverage enabled",
        ],
        rows: [
          ["A document takes up half the desktop", "50%", "The scene plays."],
          [
            "A second window fills most of the remaining space",
            "80%",
            "The scene pauses.",
          ],
          [
            "You narrow the second window slightly",
            "70%",
            "The scene stays paused.",
          ],
          ["You minimize the second window", "50%", "Motion can resume."],
        ],
        caption:
          "This example assumes ordinary windows on one display, MacWall running and no other pause rules active.",
      },
      p(
        "Try the sequence with a wide browser window and a narrow strip of visible water or moving clouds. Allow a few seconds between changes. The app checks periodically and when you change apps or Spaces. A wallpaper that comes back after the last step is responding to the window layout."
      ),
      h2("Keep a second monitor moving"),
      p(
        "The full-screen and coverage checks work per display. You can watch a video on a large monitor while a visible laptop background keeps moving. If both pictures pause together, check [battery power](/blog/live-wallpaper-battery-mac) and **Pause when your Mac is busy**. Those conditions affect the computer as a whole."
      ),
      p(
        "The busy setting helps when a render or build leaves the desktop visible. MacWall samples overall CPU load at intervals while the setting is on. Playback can stay paused briefly after the work ends. A single process percentage in Activity Monitor will not predict the exact moment it comes back."
      ),
      p(
        "For a presentation where even a thin strip of motion would distract, press **Pause** in the [menu bar](/docs/menu-bar-controls) before you start. Press Play when you finish. For a different background on the audience display, use the [multiple monitor guide](/blog/multi-monitor-wallpaper-mac)."
      ),
      ...sourcesBlocks([battery, menu, releases]),
    ],
    faq: [
      {
        question: "Can I keep movement visible around a large editor window?",
        answer:
          "Leave Pause when windows cover the desktop off. A window that happens to be large can then leave animation visible in the margins, subject to the other pause rules.",
      },
      {
        question: "Does pausing remove the wallpaper?",
        answer:
          "No. Pause keeps a still frame. Stop Wallpaper restores the standard macOS desktop picture.",
      },
    ],
  },
  {
    slug: "wallpaper-launch-at-login-mac",
    pathname: "/blog/wallpaper-launch-at-login-mac",
    title: "Start Your Mac Wallpaper Automatically at Login",
    headline: "How to Start MacWall When You Log In to Your Mac",
    description:
      "Turn on Open MacWall at login, check the macOS login item and choose whether you need the app running for a moving desktop or scheduled changes.",
    excerpt:
      "The wallpaper can be moving even if MacWall never opened. Check the app and the desktop separately after signing in.",
    publishedAt,
    updatedAt: "2026-12-20",
    category: "guides",
    keywords: [
      "Mac wallpaper launch at login",
      "start MacWall automatically",
      "live wallpaper after restart Mac",
    ],
    sections: [
      p(
        "Open **MacWall → Settings → General** and turn on **Open MacWall at login**. Finish the first-run setup and make sure you opened the copy in Applications. The next time you sign in, look for MacWall in the menu bar. With that icon enabled, a successful login launch can leave the main window closed."
      ),
      h2("Decide whether you need the app to start"),
      p(
        "Playing a file and replacing it on schedule are separate jobs. For example, if the scene from last night still moves at noon but the morning picture never arrived, macOS may have started the wallpaper while MacWall stayed closed. Check the [playlist schedule](/blog/schedule-wallpaper-mac) after you sign in."
      ),
      {
        type: "table",
        columns: ["What you want after signing in", "What to check"],
        rows: [
          [
            "A moving desktop with MacWall App playback",
            "Open MacWall at login. This player needs the app running.",
          ],
          [
            "The same loop with System Wallpaper on macOS 26 or later",
            "macOS can keep it playing after a restart without the main app open.",
          ],
          [
            "A scheduled playlist and menu bar controls",
            "Start MacWall at login so the app can run the schedule and show its controls.",
          ],
        ],
      },
      p(
        "On macOS 26 and later, check your player at the top of **Settings → Wallpaper**. Before macOS 26, MacWall uses its own player. If a scene moves when you open the app by hand and stays still after a restart, enabling the login item is a good first test."
      ),
      h2("If the switch turns itself off"),
      steps(
        "Open Finder → Applications and confirm MacWall is there. If you have been launching it from the installer window, follow the [installation steps](/docs/install-macwall) first.",
        "Read the hint under the Startup switch. A failed registration can return the switch to off.",
        "Open **System Settings → General → Login Items & Extensions**. Inspect MacWall’s entry. Apple uses a yellow warning triangle for an item whose app has moved or disappeared.",
        "Reopen the installed copy and try the switch once more. If macOS requests approval, check that it names the copy you intend to start. Leave unrelated login items alone."
      ),
      h2("Test one real login"),
      p(
        "Save your work first. Choose a downloaded wallpaper with obvious motion and leave the Mac plugged in. Sign out, then sign back in to the same account. Waking the display and unlocking an existing session skip login registration, so a quick lid close will not test this setting."
      ),
      p(
        "Check the MacWall icon first and the wallpaper second. If the icon is there, open its menu and confirm which wallpaper is currently assigned. If you hid the icon, launch MacWall from Applications and use **Show MacWall in the menu bar** under General for the next test. If the icon appears promptly but the gallery loads slowly, [time those stages separately](/blog/wallpaper-app-slow-start-mac)."
      ),
      p(
        "When quitting from the menu bar, leave **Also stop opening at login** unchecked if you want MacWall back tomorrow. To stop only the background, choose **Wallpaper → Stop Wallpaper** at the top of the screen while MacWall is open. That leaves your startup preference alone."
      ),
      ...sourcesBlocks([login, install, menu, setup]),
    ],
    faq: [
      {
        question: "Can I start MacWall without opening the gallery?",
        answer:
          "Yes. Complete setup, keep the menu bar icon visible and turn on Open MacWall at login. A normal automatic login launch can then stay in the menu bar.",
      },
      {
        question:
          "Will Open MacWall at login change the screen before I sign in?",
        answer:
          "The login item starts the app in your user session. For motion when you lock an existing session, check the Lock Screen settings separately.",
      },
    ],
  },
  {
    slug: "wallpaper-video-loop-seam",
    pathname: "/blog/wallpaper-video-loop-seam",
    title: "Fix a Jump at the End of a Mac Video Wallpaper",
    headline: "How to Make a Mac Video Wallpaper Loop Without a Visible Jump",
    description:
      "Find a bad cut, a black frame or a duplicated ending in your video wallpaper. Use QuickTime to test the loop and trim a clean copy for your Mac.",
    excerpt:
      "Follow one edge through the last second of a clip. A moving object, a held frame and a flash each need a different edit.",
    publishedAt,
    category: "guides",
    keywords: [
      "seamless video wallpaper Mac",
      "wallpaper loop jumps",
      "black frame at end of video QuickTime",
    ],
    sections: [
      p(
        "Open your original video in QuickTime Player and choose **View → Loop**. Watch the end meet the beginning three times. If the same jump happens every pass, make a copy of the file and trim the copy before importing it again. A repeatable glitch at the cut is much easier to fix than a random playback stall."
      ),
      h2("Follow one detail across the cut"),
      p(
        "Take a shoreline shot. Watch the horizon first. If the horizon moves up at the cut, the camera changed position. Now follow the white edge of a wave. A wave moving toward the beach should continue in roughly the same direction as the clip starts again. Matching the water level alone can still leave a jarring reversal."
      ),
      {
        type: "table",
        columns: [
          "At the end of each pass",
          "Likely editing issue",
          "First change to try",
        ],
        rows: [
          [
            "A flash of solid black",
            "A fade or blank tail after the shot",
            "Move the end before the fade and check the opening too.",
          ],
          [
            "A tiny hesitation",
            "The final frame repeats the first",
            "Remove the repeated image from one end.",
          ],
          [
            "The whole view shifts sideways",
            "The camera drifts during the recording",
            "Choose a shorter, steadier stretch with matching landmarks.",
          ],
          [
            "A bright pulse with no change in position",
            "Exposure changed while filming",
            "Match the brightness of the sky at both ends.",
          ],
        ],
      },
      h2("Trim a test copy in QuickTime Player"),
      steps(
        "Duplicate the original in Finder. Open the copy and choose **Edit → Trim**. The yellow handles define the section you will keep.",
        "Move the left handle past the moment the camera starts to settle. Move the right handle back before the last fade or camera movement.",
        "Preview the selection, click **Trim** and save it under a new name. Turn on **View → Loop** and let the new version repeat.",
        "Watch once with the sound muted. If the jump disappears only when muted, inspect the audio cut separately or leave the wallpaper sound off."
      ),
      h2("A four-second example for a repeating animation"),
      p(
        "At 30 frames per second, four seconds contain 120 frames. Imagine a rotating shape drawn at three-degree intervals. Start at zero degrees and end at 357. The next three-degree step is the first frame again. An extra exported frame at 360 would duplicate zero degrees, creating a small hold once per turn."
      ),
      p(
        "For that level of precision, use a video editor with a frame ruler. QuickTime is convenient for removing a title or fade. Changing the [frame rate](/blog/60fps-wallpaper-mac) alone cannot repair a repeated pose or a missing section of movement."
      ),
      h2("Check the wallpaper at normal speed"),
      p(
        "Use [Add Wallpaper → Private](/docs/import-your-own-videos) and give the revised clip a distinct name. Set it on one display at normal speed. If it loops cleanly in QuickTime but catches in MacWall, compare a second export in H.264 or HEVC and note the playback mode. If the stall moves around between passes, try the [frozen wallpaper checks](/blog/live-wallpaper-freezing-mac) before making another cut."
      ),
      ...sourcesBlocks([
        reference(
          "Open and play a file in QuickTime Player on Mac",
          "https://support.apple.com/guide/quicktime-player/qtp6cee0761b/mac"
        ),
        reference(
          "Trim a movie or clip in QuickTime Player on Mac",
          "https://support.apple.com/guide/quicktime-player/qtpf2115f6fd/mac"
        ),
        inspector,
        imports,
      ]),
    ],
    faq: [
      {
        question: "How long should a seamless wallpaper be?",
        answer:
          "Choose the shortest segment that completes the movement naturally. A rotating pattern may repeat in seconds. A shot of clouds may need much longer before the repeat becomes unobtrusive.",
      },
      {
        question: "Will a crossfade always hide the seam?",
        answer:
          "A short blend can work on soft mist. A skyline or a vehicle can appear twice during a blend. Try matching the positions at the cut before adding a transition.",
      },
    ],
  },
]
