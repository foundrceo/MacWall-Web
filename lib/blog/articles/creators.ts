import { sourcesBlocks, type PageSource } from "@/lib/content/sources"
import type { BlogArticleInput } from "@/lib/content/types"

const publishedAt = "2026-12-15"

function source(name: string, path: string): PageSource {
  return {
    name,
    url: "https://macwall.app/" + path,
    publisher: "MacWall",
    accessed: publishedAt,
  }
}

const upload = source("Upload a wallpaper", "upload")
const gallery = source("MacWall wallpaper gallery", "wallpapers")
const setup = source("Set a Live Wallpaper on Mac", "docs/set-a-live-wallpaper")
const imports = source(
  "Import Your Own Video as a Mac Wallpaper",
  "docs/import-your-own-videos"
)
const releaseNotes = source("MacWall release notes", "changelog")

export const creatorArticles: BlogArticleInput[] = [
  {
    slug: "submit-live-wallpaper-mac",
    pathname: "/blog/submit-live-wallpaper-mac",
    title: "Submit a Live Wallpaper to MacWall",
    headline: "How to Submit Your Own Live Wallpaper on the MacWall Website",
    description:
      "Prepare a video for the MacWall upload form, check the size and duration limits, choose a useful title and see how the automatic preview works.",
    excerpt:
      "Turn a short recording into a catalog submission, from choosing a clean opening frame to checking the credit line.",
    category: "guides",
    publishedAt,
    keywords: [
      "submit live wallpaper Mac",
      "MacWall website upload",
      "live wallpaper submission size",
      "share a wallpaper with MacWall",
    ],
    sections: [
      {
        type: "p",
        text: "Open [Upload a wallpaper](/upload) and choose one MP4, MOV or M4V file. The website accepts videos up to **100 MB** that run from **half a second to two minutes** and measure at least **1280 pixels on the long side**. Supply a title, category and email, review the sharing declaration and select **Submit for review**. The wallpaper stays pending until a person approves it.",
      },
      {
        type: "p",
        text: "This form is for the public catalog. If your aim is to put a family recording on your own Mac, choose **Add Wallpaper → Private** in the app. The [private import guide](/docs/import-your-own-videos) explains that route. The website and the app’s Public tab have different file limits, so use the following checks for the website.",
      },
      { type: "h2", text: "Will the file pass the first checks?" },
      {
        type: "table",
        columns: ["Example export", "Result on the website"],
        rows: [
          [
            "1920 × 1080 MP4, 12 seconds, 26 MB",
            "Within the file, size and duration limits.",
          ],
          [
            "1280 × 720 MOV, 8 seconds, 16 MB",
            "Meets the minimum because the long side is 1280 pixels.",
          ],
          [
            "1024 × 768 M4V, 15 seconds, 9 MB",
            "Too small in pixels. Return to the original recording if you have a larger version.",
          ],
          [
            "3840 × 2160 MOV, 40 seconds, 126 MB",
            "Over the website size limit. Trim the clip or export a smaller copy.",
          ],
        ],
        caption:
          "These examples cover the initial checks. The browser also needs to read a preview frame and the submission goes through review.",
      },
      { type: "h2", text: "Choose a frame that works at thumbnail size" },
      {
        type: "p",
        text: "Imagine a twelve-second recording of rain falling into a stone birdbath. The picture fades up from black during the first second. The upload form normally takes its preview about 0.35 seconds into a clip of this length. The thumbnail may look almost black even though the rest of your loop is bright.",
      },
      {
        type: "p",
        text: "Trim the fade on an editing copy, then watch the end roll back to the start. Check whether the water level, camera position and exposure jump at the join. Select the new file on the form and inspect the generated picture before submitting it. For more on what viewers see, read [how gallery previews work](/blog/wallpaper-gallery-previews-mac).",
      },
      { type: "h2", text: "Make the scene easy to find" },
      {
        type: "ul",
        items: [
          "Replace the suggested filename with a clear title such as **Rain Rings in a Stone Birdbath**. The web form allows 2 to 80 characters.",
          "Pick **Nature** for this example. Use short, comma-separated tags such as rain, garden, ripples and stone. The form keeps up to eight distinct tags.",
          "If you want to supply credit, enter a creator name of 2 to 40 characters and a full web address in Credit link. Check [how to give accurate creator credit](/blog/wallpaper-creator-credit) before filling in a collaborator’s details.",
          "Use an email where the reviewer can reach you. Read the declaration carefully. It asks about your ability to share the work and excludes third-party copyrighted characters or footage. Only continue if the statement fits your video.",
        ],
      },
      {
        type: "p",
        text: "Keep the page open through the video and preview uploads. Wait for **Submitted for review** before closing the tab. A full progress bar alone does not tell you whether the form saved the submission. Keep your original file and a note of the title so you can recognize the entry if the reviewer contacts you.",
      },
      ...sourcesBlocks([
        upload,
        source("Community submissions", "legal/terms#submissions"),
        imports,
      ]),
    ],
    faq: [
      {
        question: "Can I select a different thumbnail on the website?",
        answer:
          "The website generates its preview from the video. Check the opening frames in your editor and export a copy if the preview catches darkness or a transition.",
      },
      {
        question:
          "Why does my video fit the size limit but fail at the preview step?",
        answer:
          "The browser has to decode a frame from the clip. Check that the video plays locally. Try exporting an [H.264 copy in an MP4 container](/blog/video-formats-and-codecs) if the browser cannot read your current file.",
      },
    ],
  },
  {
    slug: "wallpaper-creator-credit",
    pathname: "/blog/wallpaper-creator-credit",
    title: "How to Find a Mac Wallpaper’s Creator",
    headline: "How to Check a Wallpaper’s Creator and Correct a Missing Credit",
    description:
      "Find a creator’s byline on a MacWall wallpaper, tell a named credit from a community label and report a mistake with a useful source link.",
    excerpt:
      "A scene title can turn up several similar loops. Check the exact recording before you credit someone in a desk setup post.",
    category: "guides",
    publishedAt,
    keywords: [
      "Mac wallpaper creator credit",
      "MacWall wallpaper author",
      "find original wallpaper artist",
      "report incorrect wallpaper attribution",
    ],
    sections: [
      {
        type: "p",
        text: "Open the individual wallpaper page in the [MacWall gallery](/wallpapers). Look just below the title for a **by** line and read the description under the preview. A named byline gives you the credit recorded for that entry. If there is no name, share the exact page link and leave the creator field open until you can verify it.",
      },
      { type: "h2", text: "Read the credit on the page" },
      {
        type: "table",
        columns: ["What the page shows", "What you can say about it"],
        rows: [
          [
            "A name after “by”",
            "The gallery credits this name for that wallpaper. Keep the spelling, spacing and capitalization.",
          ],
          [
            "Made by MacWall",
            "The catalog identifies this loop as a MacWall original.",
          ],
          [
            "Community-submitted",
            "Someone shared it with the gallery. This label does not identify a particular artist.",
          ],
          [
            "A title and specifications, with no creator",
            "The page gives you a reference for the scene. Its original creator is unclear.",
          ],
        ],
      },
      {
        type: "p",
        text: "A gallery can contain several views of the same place. A title, a skyline and a dominant color will narrow your search. None of those details alone tells you who made a particular recording. The artist who drew a city and the person who animated the rain might also be different people.",
      },
      {
        type: "h2",
        text: "Check two similar recordings before choosing a credit",
      },
      {
        type: "p",
        text: "Suppose you remember a violet railway platform with a train crossing from right to left. Start by [finding wallpapers by color](/blog/find-wallpapers-by-color-mac). Open the closest matches in separate tabs. Look for the position of a lamp in relation to the roofline and the moment the first carriage reaches the edge of the platform.",
      },
      {
        type: "p",
        text: "Compare the [moving previews](/blog/wallpaper-gallery-previews-mac), loop lengths and framing. A still frame can match while the animation differs. If you have a public portfolio link from the creator, check whether it shows the same motion and crop. Keep each source beside the page it actually matches. When you can verify only the gallery listing, identify it as the source of the credit.",
      },
      { type: "h2", text: "Write a useful credit for a desk setup post" },
      {
        type: "p",
        text: "For a named listing, a short line such as “Desktop background — [wallpaper title], credited to [display name] on MacWall” tells readers where the name came from. Replace the placeholders with the listing’s exact wording and link the title to that wallpaper. For an unnamed listing, use the title and the gallery link alone. A follower can then open the same scene even if the collection order changes.",
      },
      {
        type: "p",
        text: "If you are preparing your own work for the gallery, use a consistent public display name and a page that identifies the specific piece. The [submission walkthrough](/blog/submit-live-wallpaper-mac) explains where the website collects those details.",
      },
      { type: "h2", text: "Send a correction that a reviewer can check" },
      {
        type: "ol",
        items: [
          "Choose **Report wallpaper** below the preview on the affected page. The form identifies that wallpaper automatically.",
          "For a spelling or attribution correction, choose **Something else**. Include the current spelling, the proposed correction and a public link showing how the creator presents the work.",
          "Explain one matching detail if several pieces have similar names. Keep the description within 1,000 characters. Email is optional if you would like a reply.",
          "Check the title in the dialog before choosing **Send report**. The confirmation means the team received the report. A reviewer still needs to check the evidence.",
        ],
      },
      ...sourcesBlocks([
        gallery,
        upload,
        source(
          "MacWall Public API & Machine-Readable Feeds",
          "docs/public-api"
        ),
      ]),
    ],
    faq: [
      {
        question: "Should I credit MacWall when a listing has no byline?",
        answer:
          "Use MacWall as the place where you found the wallpaper. Credit it as the maker only when the page identifies the scene as a MacWall original.",
      },
      {
        question:
          "What if the preview shows a different recording from the one described?",
        answer:
          "Choose Wrong video or preview in the report dialog. Describe the visible difference and include a timestamp if that helps someone reproduce it.",
      },
    ],
  },
  {
    slug: "organize-wallpaper-favorites-mac",
    pathname: "/blog/organize-wallpaper-favorites-mac",
    title: "Organize Your MacWall Wallpaper Library",
    headline: "How to Use Favorites, Downloads and Playlists in MacWall",
    description:
      "Save a wallpaper for later, check which videos are on your Mac and choose a small set to rotate. Learn why a favorite can still need a download.",
    excerpt:
      "Sort a dozen ideas into three files for a trip and two scenes for a daily schedule.",
    category: "guides",
    publishedAt,
    keywords: [
      "MacWall favorites",
      "organize wallpapers Mac",
      "wallpaper library Mac",
      "save wallpaper for later",
      "MacWall playlists",
    ],
    sections: [
      {
        type: "p",
        text: "Click the heart on a wallpaper to add it to **Favorites**. To keep the catalog video on your Mac without changing the desktop, open the menu beside **Set Wallpaper** and choose **Save to Library**. Check **Library → Downloaded** to see which catalog files are already on this Mac. A favorite can still need a download the first time you play it.",
      },
      { type: "h2", text: "Which Library view should you open?" },
      {
        type: "table",
        columns: ["Filter", "Use it when you want to find"],
        rows: [
          [
            "All",
            "Your saved videos, private imports and favorite bookmarks together.",
          ],
          [
            "Favorites",
            "Wallpapers you marked with a heart, including catalog entries you have yet to download.",
          ],
          [
            "Downloaded",
            "Catalog videos saved on this Mac. Look in All for a personal import.",
          ],
          [
            "In Use",
            "The wallpapers currently assigned to your desktop or Lock Screen.",
          ],
          [
            "My Uploads",
            "Work you submitted to the community from the app and its review status.",
          ],
        ],
      },
      {
        type: "p",
        text: "One wallpaper can appear in several views because each filter answers a different question. A downloaded favorite playing on the desktop can appear in All, Favorites, Downloaded and In Use at once. Those four appearances refer to the same Library item.",
      },
      {
        type: "h2",
        text: "Turn twelve candidates into a small travel collection",
      },
      {
        type: "ol",
        items: [
          "Browse the catalog and mark the candidates you like. If they all look similar, try [choosing a second color](/blog/find-wallpapers-by-color-mac) so you can tell them apart when they rotate.",
          "Choose three scenes for the trip. Open each one and use **Save to Library**. Check the download size in the menu where available. Wait until all three appear under Downloaded.",
          "Open **Library → Downloaded** and review the rest of the list. Starting Shuffle from that view includes the other downloaded catalog videos too. Use Favorites as the source if you want to narrow the rotation and your three choices are your only favorites.",
          "If you want to keep all twelve favorites, leave the hearts alone. For three specific changes, use **Playlists** and assign only those three saved scenes to times of day.",
        ],
      },
      {
        type: "p",
        text: "For example, set a forest for 8 am, a coast for 1 pm and a night train for 7 pm. MacWall supports up to eight times in a daily schedule. The last assigned scene continues overnight. Check your [schedule](/blog/schedule-wallpaper-mac) for other active times before relying on it away from home.",
      },
      { type: "h2", text: "Keep a bookmark when the file can go" },
      {
        type: "p",
        text: "After the trip, you might want the night train to stay in Favorites without keeping the whole video on disk. Check that the heart is filled. If the train is still scheduled, choose a replacement for that time first. On the catalog card, open the menu and choose **Remove Download**. If it is playing, MacWall asks whether to stop it.",
      },
      {
        type: "p",
        text: "The favorite remains as a bookmark, and setting it again requires a download. A catalog item without a favorite can disappear from the All view once you remove its file. For a broader cleanup, review [what MacWall counts as unused](/blog/mac-wallpaper-storage-space). Keep a separate backup of any personal recordings you care about.",
      },
      ...sourcesBlocks([setup, releaseNotes, imports]),
    ],
    faq: [
      {
        question: "Is a catalog heart a private bookmark?",
        answer:
          "A catalog heart can also register a community like. If you only want to keep a private list of links, bookmark the individual wallpaper pages in your browser.",
      },
      {
        question: "Why did Shuffle play a wallpaper outside Favorites?",
        answer:
          "Shuffle needs two eligible wallpapers. With fewer than two favorites and enough saved alternatives, MacWall can use All Saved. Check Play from and the number of eligible favorites.",
      },
    ],
  },
  {
    slug: "mac-wallpaper-storage-space",
    pathname: "/blog/mac-wallpaper-storage-space",
    title: "How Much Disk Space Do Mac Wallpapers Use?",
    headline: "How to Check MacWall Storage and Free Up Disk Space",
    description:
      "Read MacWall’s storage totals, estimate the space used by downloaded loops and clear previews without losing the videos you want to keep.",
    excerpt:
      "See which files come back as you browse, which stay on your Mac and why a smaller download limit can leave the total unchanged.",
    category: "guides",
    publishedAt,
    updatedAt: "2026-12-20",
    keywords: [
      "Mac wallpaper storage space",
      "MacWall cache",
      "remove wallpaper downloads Mac",
      "MacWall download limit",
      "4K wallpaper file size",
    ],
    sections: [
      {
        type: "p",
        text: "Open **MacWall → Settings → Storage & Reset** and wait for **Used by MacWall** to finish calculating. Start with the largest section of the bar. If Previews takes most of the space, clearing that cache keeps your downloaded wallpapers. If Downloads is largest, look at the individual videos and decide which ones you still need on this Mac.",
      },
      { type: "h2", text: "Estimate what you could recover" },
      {
        type: "p",
        text: "Four clips marked 4K can have very different file sizes. A long recording of falling snow can take more room than a short scene with a single moving light. Read the actual file sizes in the Downloads list. Add up only the files you are willing to fetch again.",
      },
      {
        type: "table",
        columns: [
          "Example group",
          "Calculation",
          "Space on disk, approximately",
        ],
        rows: [
          ["Five small loops", "5 × 24 MB", "120 MB"],
          ["Four longer loops", "4 × 95 MB", "380 MB"],
          ["Two personal recordings", "2 × 300 MB", "600 MB"],
          ["All eleven videos", "120 + 380 + 600 MB", "1,100 MB"],
        ],
        caption:
          "Illustrative file sizes, before caches. Removing two of the 95 MB downloads would recover roughly 190 MB. Your measured totals may differ.",
      },
      { type: "h2", text: "Choose a cache to clear" },
      {
        type: "ul",
        items: [
          "**Previews** keeps thumbnails and short previews for browsing. Choose **Clear** here when you have been exploring a lot of scenes. [Gallery previews](/blog/wallpaper-gallery-previews-mac) can take time to load again as the cache fills.",
          "**Lock Screen** holds converted copies used for playback. Clearing them leaves the source wallpapers in place. MacWall prepares another copy when you next set a wallpaper that needs conversion.",
          "**Lyrics and covers** stores words and album images found online. Clearing it keeps your own lyrics and your Wrong Lyrics? choices. The app can look up the online material again when a song plays.",
        ],
      },
      {
        type: "p",
        text: "Check the total after each change. If you had 140 MB of previews and wanted to free 1 GB, even an empty preview cache would leave most of that goal unmet. Go straight to the video list before spending time clearing small caches you use every day.",
      },
      { type: "h2", text: "Which downloads does MacWall keep?" },
      {
        type: "p",
        text: "**Remove unused downloads** clears eligible catalog files in one batch. MacWall protects favorites, scheduled scenes, active wallpapers, the Lock Screen choice and assignments it remembers for other monitor setups. Private imports are outside this automatic cleanup. Check your [Library filters](/blog/organize-wallpaper-favorites-mac) and mark any extra catalog videos you want to keep before you confirm removal.",
      },
      {
        type: "p",
        text: "Deleting a specific file by hand is a separate action. Check its name and origin first. For a personal recording, confirm that you can open the original outside MacWall and [back it up](/blog/mac-wallpaper-backup-restore). A catalog link can help you find an available download again. It cannot recover a private recording.",
      },
      { type: "h2", text: "Set a limit for the next few weeks" },
      {
        type: "p",
        text: "The **Download limit** menu offers 2, 5, 10, 20 and 50 GB. When making room, MacWall can discard converted copies and thumbnails before removing older eligible downloads. Protected files and private imports can keep the total above your chosen limit. Before a trip, double-check the [wallpapers you expect to play offline](/blog/mac-wallpaper-offline).",
      },
      ...sourcesBlocks([releaseNotes, setup, imports]),
    ],
    faq: [
      {
        question: "Why is Remove unused downloads unavailable?",
        answer:
          "MacWall disables the control when it finds no eligible catalog downloads. Check whether the remaining files are private imports, favorites or part of a schedule or remembered display setup.",
      },
      {
        question:
          "Does a favorite always take up the space shown for the video?",
        answer:
          "No. You can favorite a catalog scene before fetching its full video. A thumbnail and preview may still take some cache space.",
      },
    ],
  },
]
