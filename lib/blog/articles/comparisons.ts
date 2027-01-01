import { appleSources, sourcesBlocks } from "@/lib/content/sources"
import type { BlogArticleInput } from "@/lib/content/types"
import {
  macwall,
  macwallBatteryPolicy,
  macwallCatalog,
  macwallLockScreenMacOSVersion,
  macwallMinimumMacOSVersion,
  macwallPlaybackModes,
} from "@/lib/macwall-site"

export const comparisonArticles: BlogArticleInput[] = [
  {
    slug: "dynamic-wallpaper-vs-live-wallpaper-mac",
    pathname: "/blog/dynamic-wallpaper-vs-live-wallpaper-mac",
    title: "Live vs Dynamic vs Aerial Wallpapers on Mac",
    headline: "Live, Dynamic and Aerial Wallpapers on Mac, Explained",
    description:
      "What a live wallpaper is, how macOS Dynamic Wallpapers and Apple's aerials work, what each costs in CPU, and how to make your own HEIC dynamic wallpaper.",
    excerpt:
      "Live video wallpapers, Dynamic Wallpapers and Apple's aerials compared: what each file is, when it moves, what it costs, and how to make your own dynamic wallpaper.",
    category: "comparisons",
    publishedAt: "2026-07-13",
    updatedAt: "2026-12-26",
    keywords: [
      "dynamic wallpaper mac",
      "mac dynamic wallpaper",
      "dynamic wallpaper vs live wallpaper mac",
      "heic dynamic wallpaper",
      "macos dynamic wallpaper",
      "animated wallpaper mac",
      "live wallpaper mac",
      "aerial wallpaper mac",
      "what is a live wallpaper",
      "live wallpaper meaning",
      "live vs dynamic vs aerial wallpaper mac",
      "mac wallpaper types",
    ],
    sections: [
      {
        type: "p",
        text: "**A dynamic wallpaper on a Mac is an Apple image that brightens and darkens with the time of day where you are, while a live wallpaper is a video loop that keeps playing on the desktop behind your windows.** Dynamic Wallpapers are built into macOS; live video wallpapers need an app such as MacWall.",
      },
      {
        type: "p",
        text: "There is a third option that sits between the two: Apple's aerial wallpapers, which are slow-motion footage that moves when you lock or unlock your Mac. The table compares all three.",
      },
      {
        type: "table",
        columns: [
          "",
          "Dynamic Wallpaper",
          "Aerial",
          "Live wallpaper (MacWall)",
        ],
        rows: [
          [
            "What the file is",
            "One HEIC image holding several stills and timing metadata",
            "A 4K HEVC video that macOS downloads from Apple",
            "A video loop, usually H.264 or HEVC in an MP4 or MOV file",
          ],
          [
            "When it moves",
            "It doesn't; it brightens and darkens through the day",
            "As you lock or unlock on macOS 26 and 27, and as the screen saver",
            "Continuously behind your windows, with pause rules",
          ],
          [
            "Who plays it",
            "macOS",
            "macOS, with Apple's aerial player",
            "A wallpaper app",
          ],
          [
            "Work while you use the Mac",
            "None between picture changes",
            "None on the unlocked desktop",
            "Hardware decoding while the desktop is visible",
          ],
          [
            "Your own content",
            "Apple's set in System Settings; third-party tools can make new ones",
            "Apple's footage only",
            "Catalog loops, or your own MP4 and MOV",
          ],
          [
            "First available",
            "macOS Mojave (2018)",
            "macOS Sonoma (2023), as screen savers",
            `${macwallMinimumMacOSVersion} or later`,
          ],
          [
            "Price",
            "Included with macOS",
            "Included with macOS",
            "3-day trial, then a one-time [Pro purchase](/pricing)",
          ],
        ],
        caption:
          "Apple's descriptions are from its Mac User Guide for macOS 26 and 27. File details were checked on macOS 27.2.",
      },
      { type: "h2", text: "What a Dynamic Wallpaper is" },
      {
        type: "p",
        text: "Apple introduced the idea in macOS Mojave, announced on 4 June 2018, under the name Dynamic Desktop. Apple said it automatically changes the desktop picture to match the time of day. In current versions of macOS the category is called Dynamic Wallpapers, and Apple describes them as images that brighten and darken based on the time of day for your current location.",
      },
      {
        type: "p",
        text: "It is one scene shown in different light. Nothing in it plays as motion.",
      },
      {
        type: "p",
        text: "The file itself is a single HEIC image that holds several versions of the same scene, plus metadata telling macOS which one to show. Some carry only a light and a dark version that follow your Light or Dark appearance instead of the clock. Some download from Apple the first time you choose them. Because there is no video inside, macOS draws a still between picture changes, so a Dynamic Wallpaper costs what any desktop picture costs.",
      },
      { type: "h3", text: "Appearance options" },
      {
        type: "p",
        text: "When you pick a Dynamic Wallpaper, a pop-up menu may appear next to its thumbnail. [Apple's Wallpaper settings page](https://support.apple.com/guide/mac-help/wallpaper-settings-mchlp1103/mac) lists four choices:",
      },
      {
        type: "ul",
        items: [
          "**Dynamic**: gradually brightens and darkens with the time of day where you are.",
          "**Automatic**: switches from light to dark at sunset. On macOS 26 and 27 it does this only when System Settings > Appearance is set to Auto; with Light or Dark, the wallpaper stays light or dark.",
          "**Light (Still)** and **Dark (Still)**: a fixed light or dark version that never changes.",
        ],
      },
      { type: "h3", text: "How to set one" },
      {
        type: "ol",
        items: [
          "Choose Apple menu > System Settings, then click **Wallpaper** in the sidebar.",
          "Pick a wallpaper in the **Dynamic Wallpapers** category.",
          "Choose **Dynamic** or another option in the pop-up menu next to the thumbnail, if one appears.",
        ],
      },
      {
        type: "p",
        text: "The full walkthrough, including rotation and your own photos, is in [how to set a wallpaper on Mac](/blog/how-to-set-live-wallpaper-mac).",
      },
      {
        type: "h2",
        text: "Aerial wallpapers: Apple's moving option",
        id: "aerial-wallpapers",
      },
      {
        type: "p",
        text: "With macOS Sonoma in 2023, Apple added screen savers featuring slow-motion videos of locations around the world, and said they transition into the desktop after you log in. On Sonoma, the **Show as wallpaper** switch in Screen Saver settings used a still aerial image as your desktop picture.",
      },
      {
        type: "p",
        text: "On macOS 26 and macOS 27, the aerial wallpapers (Landscape, Cityscape, Underwater, and Earth) animate as you lock or unlock your Mac, and the aerial you choose is also the screen saver by default. There is also a **Shuffle Aerials** category: still aerial images that change at an interval you set. So aerials do move, but at the edges of a session, not while you work.",
      },
      {
        type: "p",
        text: "Each aerial is a 4K HEVC video that macOS downloads from Apple when you first choose it, and Apple's own player decodes it. The video decodes only while it moves: on the Lock Screen, during the lock and unlock transitions, and while the screen saver runs. Once you are working, the desktop shows a still. You can't add a video of your own in System Settings: custom wallpaper there means photos, image files, folders and albums.",
      },
      {
        type: "h2",
        text: "Wallpaper not changing or not moving?",
        id: "wallpaper-not-changing",
      },
      {
        type: "p",
        text: "Often nothing is broken: most Apple wallpapers don't move while you work. Find yours here:",
      },
      {
        type: "ul",
        items: [
          "**An aerial that stays still on the desktop.** On macOS 26 and 27, Apple says aerials [animate as you lock or unlock your Mac](https://support.apple.com/guide/mac-help/choose-your-desktop-picture-mchlp3013/mac). It describes no motion while you work. On macOS 15, aerials are [still images on the desktop](https://support.apple.com/guide/mac-help/choose-your-desktop-picture-mchlp3013/15.0/mac/15.0).",
          "**Shuffle Aerials.** These are still pictures too. They change at the interval you set.",
          "**A Dynamic Wallpaper that keeps the same light.** Open System Settings > Wallpaper and look at the pop-up menu next to the thumbnail. Light (Still) and Dark (Still) never change, so choose **Dynamic**. If you use Automatic on macOS 26 or 27, also set System Settings > Appearance to **Auto**.",
          "**A dynamic wallpaper you downloaded or made.** [Dynamic Wallpaper Club](/alternatives/dynamic-wallpaper-club) suggests switching to one of Apple's Dynamic Wallpapers set to Dynamic, then setting yours again from the Finder. Restart if that doesn't help.",
        ],
      },
      {
        type: "p",
        text: "Apple's help pages describe no setting that keeps a wallpaper moving while you work. For that you need a [live wallpaper app](/blog/how-to-set-live-wallpaper-mac).",
      },
      {
        type: "h2",
        text: "What a live wallpaper is",
        id: "what-is-a-live-wallpaper",
      },
      {
        type: "p",
        text: "A live wallpaper is a short video loop, usually H.264 or HEVC in an MP4 or MOV file, drawn where your desktop picture normally sits, behind every icon, window and menu. [How macOS wallpapers work](/blog/how-macos-wallpapers-work) covers that layer across displays and Spaces. Nothing about how you use the Mac changes: you click through it, windows cover it, and Mission Control and Stage Manager treat it like any wallpaper. The only difference is that the image moves.",
      },
      { type: "h3", text: "Other terms you may see" },
      {
        type: "ul",
        items: [
          "**Animated wallpaper**: usually a synonym for live wallpaper, sometimes used for procedural or shader-drawn scenes rendered in real time instead of decoded from video.",
          "**Interactive wallpaper**: reacts to the cursor, audio or system state. Rare on macOS and much more expensive to run, because the frames can't be pre-encoded.",
          "**Screen saver**: takes over the whole screen when you are away. It is a different macOS surface from the wallpaper, even when it shows the same footage.",
        ],
      },
      { type: "h3", text: "Why video, not real-time rendering" },
      {
        type: "p",
        text: "A pre-encoded video is by far the cheapest way to put motion on a desktop. Apple's Video Toolbox decodes supported H.264 and HEVC video in dedicated media hardware, so a 4K loop can play with the CPU mostly idle. A procedurally rendered scene has to be computed frame by frame for as long as it runs, which is why shader-style wallpapers tend to warm up a laptop and video-based ones do not. [Hardware video decode](/blog/hardware-video-decode) explains the difference.",
      },
      { type: "h3", text: "What makes a loop feel good" },
      {
        type: "ul",
        items: [
          "**Seamless**: the last frame flows into the first. You will see that transition hundreds of times a day.",
          "**Slow**: drifting clouds, rain, slow pans. Fast motion in peripheral vision reads as a notification and pulls your eye.",
          "**Low contrast where your icons live**: busy, bright areas behind desktop icons make their labels hard to read.",
          "**Sized to your display**, not above it. See [resolution and displays](/blog/macbook-wallpaper-size#resolution-and-displays).",
        ],
      },
      { type: "h3", text: "Live wallpapers on macOS" },
      {
        type: "p",
        text: `macOS does not offer this in System Settings, so it comes from an app. [MacWall](/download) is one: a native Mac app with a catalog of ${macwallCatalog.liveCountLabel} live wallpaper entries, most labeled 4K, across ${macwall.categories.length} categories, plus your own MP4 and MOV clips with Pro.`,
      },
      {
        type: "p",
        text: `Because a live wallpaper decodes video, how it plays matters. MacWall uses hardware video decoding for H.264 and HEVC. ${macwallBatteryPolicy.summary} Desktop playback needs ${macwallMinimumMacOSVersion} or later. With Pro, MacWall can also play video on the Lock Screen and Screen Saver on ${macwallLockScreenMacOSVersion} or later.`,
      },
      { type: "h2", text: "Make your own dynamic (HEIC) wallpaper" },
      {
        type: "p",
        text: "A dynamic wallpaper is a single HEIC file that holds several images of the same scene plus timing data that tells macOS which one to show. System Settings can't make one, but Dynamic Wallpaper Club's free creator can. Its FAQ describes two ways to time the images:",
      },
      {
        type: "ul",
        items: [
          "**Sun Mode**: each image follows the sun's position where you are, including the seasons, so a winter afternoon gets a lower sun than a summer one. It needs GPS data in the photos' Exif metadata: DateTimeOriginal, GPSLatitude and GPSLongitude.",
          "**Time Mode**: you set the time stamp at which each image appears.",
        ],
      },
      {
        type: "ol",
        items: [
          "Shoot or pick a series of the same scene at different times of day. A tripod and the same framing make the changes look natural. The site supports images up to 5K.",
          "Upload them to Dynamic Wallpaper Club's creator, choose Sun Mode or Time Mode, and download the HEIC it makes.",
          "Set it like any image: System Settings > Wallpaper > Your Photos > **Add Photo** > **Choose File**, or Control-click the file in the Finder and choose **Set Desktop Picture**.",
        ],
      },
      {
        type: "p",
        text: "Dynamic Wallpaper Club's how-to adds an advanced option: put the file in Macintosh HD > Library > Desktop Pictures (you'll be asked for your password), which also makes the Light and Dark still versions selectable. If yours gets stuck on one image, see [wallpaper not changing](#wallpaper-not-changing).",
      },
      { type: "h2", text: "Third-party dynamic wallpaper tools" },
      {
        type: "p",
        text: "If you like the time-of-day idea but want more scenes without making them, a few third-party tools build on it:",
      },
      {
        type: "ul",
        items: [
          "**24 Hour Wallpaper** (Jetson Creative) changes wallpapers with the time of day using its own ProTime engine or Apple's Dynamic Desktop format. Its App Store listing mentions 8 free wallpapers and 165 more by in-app purchase, and it requires macOS 15.0 or later.",
          "**Dynamic Wallpaper Club** is a free website with a Dynamic Wallpaper Creator. It offers a Sun Mode, which uses your location, and a Time Mode, and supports images up to 5K.",
        ],
      },
      {
        type: "p",
        text: "Both stay on the dynamic side of the line: the image changes with the hour, but nothing plays as video. To see the first one next to MacWall, read [24 Hour Wallpaper vs MacWall](/alternatives/24-hour-wallpaper). For a side-by-side look at live wallpaper apps, see the [comparison hub](/compare).",
      },
      { type: "h2", text: "Which should you use?" },
      {
        type: "ul",
        items: [
          "**Choose a Dynamic Wallpaper** if you want a calm desktop that tracks the day, with nothing to install.",
          "**Choose an aerial** if you like motion at lock and unlock, and a still desktop while you work.",
          "**Choose a live wallpaper** if you want motion on the desktop itself, your own clips, or a different loop on each display. Browse the [wallpaper gallery](/wallpapers) to see what that looks like, or compare [the apps that cost nothing and their limits](/blog/animated-desktop-background-mac-free).",
          "**Mix them**: MacWall's Playlists picks a wallpaper by time of day, which gives a live wallpaper some of the feel of a Dynamic one.",
        ],
      },
      { type: "h2", text: "What a live wallpaper costs in CPU and battery" },
      {
        type: "ul",
        items: [
          "**Live wallpaper**: continuous hardware decoding while the desktop is visible, and none while the app has it paused, because a paused wallpaper decodes no frames. The cost depends on the source resolution, frame rate, number of displays and pause rules.",
          "**Real-time rendered wallpaper** (shader scenes, game-engine scenes, web pages): the most expensive kind, because every frame is computed instead of decoded. It is the model behind Wallpaper Engine's scene wallpapers on Windows; see [why Wallpaper Engine doesn't run on Mac](/alternatives/wallpaper-engine#why-not-on-mac).",
        ],
      },
      {
        type: "p",
        text: "These are relative costs, not measurements. MacWall does not promise a fixed battery or CPU figure; [live wallpaper CPU and battery use](/blog/live-wallpaper-cpu-usage-mac#energy-basics) shows how to compare a few minutes with the wallpaper playing and paused in Activity Monitor, and [performance and battery](/docs/performance-and-battery) explains each of MacWall's pause rules.",
      },
      { type: "h2", text: "Sources" },
      {
        type: "ul",
        items: [
          "[Customize the wallpaper on your Mac (macOS 27)](https://support.apple.com/guide/mac-help/choose-your-desktop-picture-mchlp3013/mac), Apple Support, accessed 26 December 2026",
          "[Wallpaper settings on Mac (macOS Tahoe 26)](https://support.apple.com/guide/mac-help/mchlp1103/26/mac/26), Apple Support, accessed 26 December 2026",
          "[Wallpaper settings on Mac (macOS 27)](https://support.apple.com/guide/mac-help/wallpaper-settings-mchlp1103/mac), Apple Support, accessed 26 December 2026",
          "[Customize the wallpaper on your Mac (macOS Sequoia 15)](https://support.apple.com/guide/mac-help/choose-your-desktop-picture-mchlp3013/15.0/mac/15.0), Apple Support, accessed 26 December 2026",
          "[Change Screen Saver settings on Mac (macOS Sonoma 14)](https://support.apple.com/guide/mac-help/mchlp1227/14.0/mac/14.0), Apple Support, accessed 27 October 2026",
          "[Use a screen saver on your Mac](https://support.apple.com/guide/mac-help/use-a-screen-saver-mchl4b68853d/mac), Apple Support, accessed 27 October 2026",
          "[Video Toolbox](https://developer.apple.com/documentation/videotoolbox), Apple Developer, accessed 5 November 2026",
          "[View energy consumption in Activity Monitor on Mac](https://support.apple.com/guide/activity-monitor/view-energy-consumption-actmntr43697/mac), Apple Support, accessed 5 November 2026",
          "[Apple introduces macOS Mojave](https://www.apple.com/newsroom/2018/06/apple-introduces-macos-mojave/), Apple Newsroom, accessed 27 October 2026",
          "[macOS Sonoma brings new capabilities for elevating productivity and creativity](https://www.apple.com/newsroom/2023/06/macos-sonoma-brings-new-capabilities-for-elevating-productivity-and-creativity/), Apple Newsroom, accessed 27 October 2026",
          "[24 Hour Wallpaper](https://apps.apple.com/us/app/24-hour-wallpaper/id1226087575?mt=12), Mac App Store, accessed 27 October 2026",
          "[Dynamic Wallpaper Club](https://dynamicwallpaper.club/), dynamicwallpaper.club, accessed 27 October 2026",
          "[Frequently Asked Questions about Dynamic Wallpapers](https://dynamicwallpaper.club/faq), Dynamic Wallpaper Club, accessed 6 November 2026",
          "[How to set a Dynamic Wallpaper on macOS](https://dynamicwallpaper.club/how-to), Dynamic Wallpaper Club, accessed 6 November 2026",
        ],
      },
    ],
    faq: [
      {
        question: "What is a dynamic wallpaper on Mac?",
        answer:
          "It is one of Apple's built-in wallpapers that brightens and darkens based on the time of day for your current location. Apple first shipped it in macOS Mojave in 2018 as Dynamic Desktop.",
      },
      {
        question: "Is a live wallpaper the same as a dynamic wallpaper?",
        answer:
          "No. A Dynamic Wallpaper is a still scene that changes its light over the day. A live wallpaper is a video loop that plays on the desktop while it is visible.",
      },
      {
        question: "Do Apple's aerial wallpapers count as live wallpapers?",
        answer:
          "Partly. On macOS 26 and 27 they animate as you lock or unlock your Mac and serve as the screen saver by default, but Apple does not describe them playing on the desktop while you work.",
      },
      {
        question: "Can I set my own video as a Mac wallpaper without an app?",
        answer:
          "No. System Settings accepts photos, image files, folders and albums as custom wallpaper, not video files. Playing your own video as a wallpaper takes a live wallpaper app.",
      },
      {
        question: "Which type of wallpaper uses the least battery?",
        answer:
          "A Dynamic Wallpaper, because nothing is decoded between picture changes. An aerial decodes only while it plays on the Lock Screen or as the screen saver. A live wallpaper decodes for as long as it plays on the desktop, which is why a good app pauses it whenever it can't be seen.",
      },
      {
        question: "Can a live wallpaper have sound?",
        answer:
          "It can, but sound under everything you do is rarely wanted. MacWall plays a wallpaper's sound only when you turn it on (from the player bar, the menu bar or Settings → Wallpaper), and only wallpapers with sound play audio.",
      },
      {
        question: "Is a live wallpaper the same as a screen saver?",
        answer:
          "No. A wallpaper sits behind your windows while you work; a screen saver replaces the screen when you step away. macOS treats them as separate surfaces, though both can show the same video.",
      },
      {
        question: "How do I get a dynamic wallpaper on Mac?",
        answer:
          "Open System Settings > Wallpaper, pick a wallpaper in the Dynamic Wallpapers category, and choose Dynamic or Automatic in the pop-up menu next to its thumbnail.",
      },
      {
        question: "Can I make my own dynamic wallpaper?",
        answer:
          "Not in System Settings. Dynamic Wallpaper Club's free creator turns a series of photos into a HEIC dynamic wallpaper timed by the sun's position or by time stamps; set the file like any image.",
      },
      {
        question: "Which Macs can run MacWall live wallpapers?",
        answer: `Apple silicon and Intel Macs on ${macwallMinimumMacOSVersion} or later. Live Lock Screen and Screen Saver video needs ${macwallLockScreenMacOSVersion} or later, with Pro or during the trial. Intel Macs also need System Wallpaper playback.`,
      },
    ],
  },
  {
    slug: "live-wallpaper-cpu-usage-mac",
    pathname: "/blog/live-wallpaper-cpu-usage-mac",
    title: "Do Live Wallpapers Drain Battery on a Mac?",
    headline: "Do Live Wallpapers Drain Battery on a Mac?",
    description:
      "Yes, a live wallpaper uses some battery, because playing video costs energy. See what drives it on a Mac, how to cut it, and how to measure it on yours.",
    excerpt:
      "Decoding, resolution, frame rate, displays and pause rules decide what a live wallpaper costs. How to keep it low and measure your own Mac.",
    category: "comparisons",
    publishedAt: "2026-07-15",
    updatedAt: "2026-12-26",
    keywords: [
      "do live wallpapers drain battery mac",
      "live wallpaper cpu usage mac",
      "live wallpaper battery drain mac",
      "live wallpaper performance macos",
      "apple silicon live wallpaper",
      "low cpu live wallpaper mac",
      "macos energy impact",
      "measure app battery usage mac",
    ],
    sections: [
      {
        type: "p",
        text: "**Yes, a live wallpaper uses some battery: playing video costs energy. How much depends on how the app decodes the video and how much video it decodes (resolution, frame rate, codec and the number of displays) and on whether it stops when you can't see it.** On a Mac, H.264 and HEVC video can be decoded by Apple's media hardware rather than the CPU, which is the biggest single factor. MacWall hasn't published a measured battery test, so the last part of this guide shows how to measure your own Mac.",
      },
      { type: "h2", text: "What a live wallpaper spends energy on" },
      {
        type: "ul",
        items: [
          "**Decoding the video**: turning compressed frames into pictures, 24 to 60 times a second. Done in software, this keeps CPU cores busy for as long as the video plays; done in hardware, it runs on the media engine instead.",
          "**Resolution and frame rate**: a 4K loop has four times the pixels of a 1080p one, and 60 fps is twice the frames of 30 fps. Pixels above your display's resolution are decoded and never seen.",
          "**The codec**: H.264 and HEVC decode in hardware on Apple silicon. Other codecs may fall back to software or need converting first.",
          "**Displays**: the same loop on every display can be decoded once and drawn on each; a different loop per display is decoded separately, so three 4K loops are three times the work.",
          "**Playing when nobody can see it**: behind a full-screen app, on a locked Mac or with the display asleep, a wallpaper that keeps decoding spends energy for nothing.",
        ],
      },
      {
        type: "h2",
        text: "Battery and energy basics",
        id: "energy-basics",
      },
      {
        type: "p",
        text: "Battery cost is not a property of an app; it is work multiplied by time. A wallpaper does very little work per frame but runs for the whole session, so the question that decides everything is how many hours it actually spends decoding. For scale, here is what draws power on a Mac:",
      },
      {
        type: "ul",
        items: [
          "**Display**: usually a large consumer, and brightness matters.",
          "**CPU**: expensive per unit of work, especially sustained load on the performance cores.",
          "**GPU**: cheap for compositing, expensive for real-time rendering.",
          "**Media engine**: very efficient at video decoding. This is the path a well-built wallpaper app uses.",
        ],
      },
      {
        type: "p",
        text: "That is why pause rules matter more than shaving a megabit off the bitrate. Even an efficiently decoded loop is eight hours of work over an eight-hour unplugged day. A rule that holds the frame on battery takes that to zero; pausing behind full-screen apps removes the hours you spend in a full-screen editor or a call; display sleep removes the rest. A paused wallpaper decodes nothing: its last frame stays as a still desktop picture.",
      },
      { type: "h2", text: "Hardware decoding on Apple silicon and Intel" },
      {
        type: "p",
        text: "Apple's video frameworks, AVFoundation and Video Toolbox, give apps access to hardware decoding. On Apple silicon the media engine handles H.264 and HEVC, so a well-built player leaves the CPU mostly idle while the video plays. Intel Macs decode in hardware for the codecs their graphics support, so a lower resolution and frame rate matter more there. MacWall is a native Mac app that plays video through Apple's own frameworks, on Apple silicon and Intel Macs.",
      },
      {
        type: "p",
        text: "Other kinds of wallpaper apps do other work. A web page as the wallpaper keeps a web view running, and an interactive scene is rendered frame by frame. Neither is the same job as decoding a video file, so CPU figures don't compare directly across these kinds of apps. What each kind of wallpaper costs, including Apple's dynamic and aerial ones, is explained in [live vs dynamic vs aerial wallpapers](/blog/dynamic-wallpaper-vs-live-wallpaper-mac). We have not run a controlled head-to-head test, so treat any app's CPU claim, including ours, as something to check on your own Mac.",
      },
      { type: "h2", text: "What MacWall does to keep it low" },
      {
        type: "ul",
        items: [
          `**${macwallPlaybackModes.systemWallpaper.setting} playback** (${macwallPlaybackModes.systemWallpaper.minimumMacOS} and later): macOS plays the wallpaper itself, so you can quit MacWall and it keeps moving; ${macwallPlaybackModes.systemWallpaper.cpu}.`,
          `**${macwallBatteryPolicy.pauseBehindFullScreen.label}** (on by default): while MacWall is open, a wallpaper covered by a full-screen app does no decoding, display by display.`,
          `**${macwallBatteryPolicy.pauseOnBattery.label}** (off by default): ${macwallBatteryPolicy.pauseOnBattery.detail}, even while MacWall is closed.`,
          `**${macwallBatteryPolicy.lowerQualityOnBattery.label}** (off by default): ${macwallBatteryPolicy.lowerQualityOnBattery.detail}.`,
          `**${macwallBatteryPolicy.pauseWhenDesktopCovered.label}** (off by default): when ordinary windows hide most of a display, its wallpaper stops until you can see the desktop again.`,
          `**${macwallBatteryPolicy.pauseWhenBusy.label}** (off by default): ${macwallBatteryPolicy.pauseWhenBusy.detail}.`,
          "**Display sleep**: playback stops while your displays sleep.",
          "**Shared loops**: with System Wallpaper playback, displays showing the same wallpaper share one player.",
        ],
      },
      {
        type: "p",
        text: `All of these are in **${macwallBatteryPolicy.settingsPath}**. A paused wallpaper keeps its last frame and starts again on its own. On the Lock Screen, ${macwallPlaybackModes.systemWallpaper.setting} keeps playing unless you choose **Desktop only** under **Wallpaper moves** in Settings → Lock Screen, which holds the frame.`,
      },
      { type: "h2", text: "Measure it on your own Mac" },
      {
        type: "ol",
        items: [
          "Set a wallpaper and leave it playing on the desktop for a few minutes.",
          "Open Activity Monitor (Applications > Utilities) and click **CPU** to see each process's CPU use.",
          "Click **Energy**. Apple describes **Energy Impact** as a relative measure of an app's current energy use, lower is better; on a Mac laptop, **12 hr Power** averages it over the last 12 hours.",
          "Open any app full screen and watch MacWall's numbers drop while the wallpaper is covered.",
          "Compare with the wallpaper stopped (Wallpaper → Stop Wallpaper in the menu bar, with MacWall open), or with a still wallpaper, over the same stretch of time.",
        ],
      },
      {
        type: "p",
        text: "Energy Impact is a relative score, not watts. Use it to compare apps on the same Mac, not numbers between machines, and read it over several minutes: a single snapshot is noise.",
      },
      {
        type: "p",
        text: "For a real-world battery test, unplug and note the percentage, work normally for an hour with the wallpaper playing and note it again, then repeat the same hour of work with the wallpaper paused. If the difference is inside normal variance, the wallpaper is not your battery problem.",
      },
      {
        type: "p",
        text: `With ${macwallPlaybackModes.systemWallpaper.setting} playback the video is decoded by macOS's wallpaper process rather than by the MacWall app, so compare the whole Mac's CPU and energy use, not just MacWall's row. On a laptop, the battery panel at the bottom of the Energy tab shows the remaining charge and the last 12 hours, which makes a longer before-and-after easy to read. The setup is explained step by step in [performance and battery](/docs/performance-and-battery).`,
      },
      { type: "h2", text: "Settings for a MacBook" },
      {
        type: "ul",
        items: [
          `**Longest battery life**: turn on [${macwallBatteryPolicy.pauseOnBattery.label}](/blog/live-wallpaper-battery-mac). The wallpaper holds its frame unplugged and plays again when you plug in.`,
          `**Motion on battery, for less**: leave that off and turn on ${macwallBatteryPolicy.lowerQualityOnBattery.label}.`,
          `**Games, exports and builds**: turn on ${macwallBatteryPolicy.pauseWhenBusy.label}.`,
          "**One loop on every display** when a MacBook drives external screens. With System Wallpaper playback it is decoded once.",
          "**Lower the screen brightness too.**",
        ],
      },
      { type: "h2", text: "Will it make a MacBook hot?", id: "heat" },
      {
        type: "p",
        text: "We haven't measured heat or fan noise, so we can't give you a number. Playing video is work, and work makes some heat. To find out whether the wallpaper is the cause on your Mac:",
      },
      {
        type: "ol",
        items: [
          "Open Activity Monitor, click **CPU** and sort by **% CPU**. Look at what is at the top of the list.",
          "Pause the wallpaper from MacWall's menu bar icon and leave everything else running for about ten minutes.",
          "If the Mac cools down, the wallpaper was part of it. If it doesn't, look at the app at the top of that list.",
        ],
      },
      {
        type: "p",
        text: `To reduce the work, turn on ${macwallBatteryPolicy.pauseWhenBusy.label} and ${macwallBatteryPolicy.pauseWhenDesktopCovered.label}, and choose a loop no larger than your display.`,
      },
      {
        type: "h2",
        text: "Can a wallpaper cause burn-in on an OLED MacBook Pro?",
        id: "oled-burn-in",
      },
      {
        type: "p",
        text: "The MacBook Pro with PROLED XDR display uses a tandem OLED panel, and Apple names burn-in as a known limit of OLED. Its [technology overview](https://www.apple.com/macbook-pro/proled-xdr-display/pdf/PROLED_XDR_Display_Technical_Paper.pdf) says the display engine monitors how each pixel is used and compensates pixel by pixel to reduce long-term burn-in. It says nothing about wallpapers.",
      },
      {
        type: "p",
        text: "We know of no test showing that a moving wallpaper prevents burn-in, or that a still one causes it on these Macs, so don't choose a live wallpaper for that reason.",
      },
      { type: "h2", text: "Encode your own loops for lighter playback" },
      {
        type: "ul",
        items: [
          "Match the display's resolution, or 3840 × 2160 for a 4K panel; [MacBook wallpaper size](/blog/macbook-wallpaper-size) lists every Mac.",
          "24 to 30 fps is plenty for ambient motion.",
          "Use HEVC or H.264. ProRes, AV1 and VP9 are converted when you set them.",
          "Short seamless loops of 5 to 30 seconds look better than long clips and are no more work to play.",
        ],
      },
      {
        type: "p",
        text: "The full export guide is in [how to use a video as your wallpaper](/blog/how-to-use-video-as-wallpaper-mac). How the decoding works is explained in [hardware video decode](/blog/hardware-video-decode).",
      },
      ...sourcesBlocks([
        appleSources.activityMonitorEnergy,
        appleSources.videoToolbox,
        appleSources.avFoundation,
        {
          name: "PROLED XDR Display Technology Overview",
          url: "https://www.apple.com/macbook-pro/proled-xdr-display/pdf/PROLED_XDR_Display_Technical_Paper.pdf",
          publisher: "Apple",
          accessed: "2026-12-26",
        },
      ]),
    ],
    faq: [
      {
        question: "Do live wallpapers drain battery on a Mac?",
        answer:
          "They use some energy, because playing video does. Hardware decoding, a resolution that matches your display, 24 to 30 fps, and pausing when the wallpaper is hidden or the Mac is unplugged all reduce it.",
      },
      {
        question: "How much CPU does MacWall use?",
        answer:
          "It depends on the Mac, the video and the number of displays, so MacWall doesn't publish a fixed figure. Check it in Activity Monitor's CPU and Energy tabs; with System Wallpaper playback, compare the whole Mac, since macOS decodes the video.",
      },
      {
        question: "Does MacWall pause on battery?",
        answer: `If you turn on ${macwallBatteryPolicy.pauseOnBattery.label} in ${macwallBatteryPolicy.settingsPath}, it ${macwallBatteryPolicy.pauseOnBattery.detail}. It is off by default.`,
      },
      {
        question: "Is a 4K live wallpaper too heavy for a MacBook Air?",
        answer:
          "A 4K loop decodes more pixels than a 13-inch MacBook Air panel shows. Use a loop sized to the display, or turn on Lower quality on battery to decode less while you are unplugged.",
      },
      {
        question: "Is Energy Impact measured in watts?",
        answer:
          "No. Apple calls it a relative measure of an app's current energy use. Compare apps on the same Mac rather than reading it as a power figure.",
      },
      {
        question: "Does a paused wallpaper still use power?",
        answer:
          "Not for playback. A paused wallpaper decodes nothing; its last frame is held as a still desktop picture.",
      },
      {
        question: "Do two monitors double the cost?",
        answer:
          "With two different loops, each is decoded separately. The same wallpaper on both displays is decoded once with System Wallpaper playback; MacWall App runs a player per display.",
      },
    ],
  },
]
