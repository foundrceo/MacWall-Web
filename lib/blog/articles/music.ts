import { sourcesBlocks, type PageSource } from "@/lib/content/sources"
import type { BlogArticleInput } from "@/lib/content/types"
import { macwallMinimumMacOSVersion } from "@/lib/macwall-site"

const publishedAt = "2026-12-15"
/** Last checked against the app: MacWall 4.5.0. */
const updatedAt = "2026-12-26"

const releaseNotes: PageSource = {
  name: "MacWall changelog and release notes",
  url: "https://macwall.app/changelog",
  publisher: "MacWall",
  accessed: updatedAt,
}

const lrcReference: PageSource = {
  name: "Lyrics record fields and LRC timestamps",
  url: "https://lrclib.net/docs",
  publisher: "LRCLIB",
  accessed: "2026-12-14",
}

export const musicArticles: BlogArticleInput[] = [
  {
    slug: "spotify-apple-music-lyrics-mac",
    pathname: "/blog/spotify-apple-music-lyrics-mac",
    title: "Floating Spotify and Apple Music Lyrics on Mac",
    headline: "How to Show Spotify and Apple Music Lyrics Over Your Mac Apps",
    description:
      "Show synced lyrics in a floating window, on your Mac desktop or in the menu bar. Fix a missing song, a mismatched verse or a line that appears late.",
    excerpt:
      "Keep a line of lyrics in view while you work and fix the timing when the words fall behind.",
    category: "guides",
    publishedAt,
    updatedAt,
    keywords: [
      "floating lyrics mac",
      "Spotify lyrics overlay Mac",
      "Apple Music desktop lyrics Mac",
      "lyrics in Mac menu bar",
      "synced lyrics out of time",
    ],
    sections: [
      {
        type: "p",
        text: "**To keep lyrics visible while you work, play a song in Spotify or Apple Music, then open MacWall → Settings → Music and turn on Floating lyrics window.** Drag the card beside your document. To click through the words to the app underneath, turn on **Let clicks pass through it** after you position it.",
      },
      {
        type: "p",
        text: `[MacWall](/download) runs on ${macwallMinimumMacOSVersion} or later. Synced lyrics work during the free 24-hour trial and with Pro. Not every song has synced lyrics, and a song playing in a browser may not find a match. These steps use MacWall 4.3 or later.`,
      },
      { type: "h2", text: "How to see lyrics inside the player" },
      {
        type: "p",
        text: "In the Spotify desktop app or web player, play a track and click **Lyrics** at the bottom. In the Music app, Apple Music subscribers can click **Lyrics** and jump to a verse by selecting a timed line.",
      },
      { type: "h2", text: "Why does Spotify show no lyrics on my Mac?" },
      {
        type: "p",
        text: "Spotify may not have lyrics for that song. [Spotify says](https://support.spotify.com/us/article/lyrics/) lyrics may be missing for some songs and devices, and that availability varies between markets. Free and Premium both include lyrics, so changing your plan won’t add them.",
      },
      {
        type: "p",
        text: "To check, play a well-known song and click **Lyrics** at the bottom of the window. If its words appear, the button works and the first song has no lyrics for you yet. Spotify adds new ones every day, so try it again later.",
      },
      {
        type: "p",
        text: "MacWall looks up lyrics separately. It may find timed words for a song that has none in Spotify, and it can also miss a song that Spotify covers, especially a live version.",
      },
      { type: "h2", text: "Check the song before choosing a display" },
      {
        type: "ol",
        items: [
          "Open the Spotify or Music app on your Mac and start a song. In MacWall, open **Settings → Music** and check that your player is on.",
          "Click the MacWall icon in the menu bar and check the title and artist. If the song is missing, open **Settings → Privacy & Permissions** in MacWall and review Automation for the player you’re using. It lets MacWall read the current song and control playback.",
          "If Music and Spotify are both playing, use **When several play** in **Settings → Music** to pick the one to follow. For a browser player, check **Other apps** and see whether macOS recognizes the track.",
          "Open **Music** in MacWall and choose **Read Lyrics** in the **…** menu. Once the line follows the song, choose where else to show it.",
        ],
      },
      {
        type: "table",
        columns: ["Where you want the words", "What to turn on"],
        rows: [
          ["Over your open apps", "Settings → Music → Floating lyrics window"],
          ["On the desktop behind your windows", "Music → Show on Desktop"],
          [
            "Next to MacWall’s icon",
            "Settings → Music → Lyric line in the menu bar",
          ],
          ["On the Lock Screen", "The lock button on the Music page"],
        ],
      },
      {
        type: "p",
        text: "On a two-screen desk, use **Show music on** in **Settings → Music → More options** to put desktop lyrics on the second display. For a smaller view, the [Notch Hub on an external monitor](/blog/macbook-notch-external-monitor) can show the current line under the song. [Lyrics on the Lock Screen](/blog/mac-lock-screen-music-player) have their own switch. Before you present, [hide the song on a shared screen](/blog/music-display-privacy-mac).",
      },
      { type: "h2", text: "Why are the lyrics out of sync?" },
      {
        type: "p",
        text: "Listen to the first line and a chorus near the end. How the delay changes tells you which control to use.",
      },
      {
        type: "ul",
        items: [
          "**The words are always half a second late.** With MacWall active, choose **Music → Lyrics Earlier** five times. Each step moves the words by a tenth of a second for this recording. Use **Lyrics Later** if the words arrive early.",
          "**The first verse fits, then the chorus drifts.** A live take or radio edit can have a different intro or a shorter bridge. On the Music page, open **… → Fix Lyrics** and click **Choose Different Lyrics…**. Compare the album, timing and length, then click **Use** on a closer match.",
          "**The track is right but no line moves.** Open **Fix Lyrics → Look Again**. If all you have is plain text, [time the lines in an LRC file](/blog/create-lrc-file-mac) and choose **Fix Lyrics → Add Lyrics File…** while the song plays.",
        ],
      },
      ...sourcesBlocks([
        {
          name: "View lyrics",
          url: "https://support.spotify.com/us/article/lyrics/",
          publisher: "Spotify Support",
          accessed: updatedAt,
        },
        {
          name: "View and enter lyrics in Music on Mac",
          url: "https://support.apple.com/en-ca/guide/music/musf438ffc97/mac",
          publisher: "Apple Support",
          accessed: "2026-12-14",
        },
        lrcReference,
        releaseNotes,
      ]),
    ],
    faq: [
      {
        question: "Can I use my own lyrics without an online lookup?",
        answer:
          "Yes. In MacWall, open Settings → Music → More options and set Where lyrics come from to Only on this Mac. This uses your saved lyrics, local lyric files and the Music app’s lyrics. With online lyrics enabled, MacWall can send the title, artist, album and duration to LRCLIB to find a match.",
      },
      {
        question: "Why can’t I drag the floating lyrics window?",
        answer:
          "Open Settings → Music and turn off Let clicks pass through it. Drag the card to its new position, then turn it back on if you want to select text underneath.",
      },
      {
        question: "What if every song has the same delay?",
        answer:
          "Use Timing for every song in Settings → Music → More options. Songs you adjusted individually keep their own timing. Try a song you haven’t changed to check the new setting.",
      },
    ],
  },
  {
    slug: "create-lrc-file-mac",
    pathname: "/blog/create-lrc-file-mac",
    title: "How to Create an LRC File on Mac for Synced Lyrics",
    headline: "How to Create an LRC File on Mac for Synced Lyrics",
    description:
      "Make a timed .lrc file in TextEdit, tap along in MacWall’s Lyrics Editor, or let it time your words to a song file. Includes a three-line example.",
    excerpt:
      "Learn what each timestamp means, tap along to your recording and save a reusable lyrics file.",
    category: "guides",
    publishedAt,
    updatedAt,
    keywords: [
      "how to create an LRC file on Mac",
      "LRC timestamp format",
      "synced lyrics editor Mac",
      "convert plain text to timed lyrics",
      "enhanced LRC word timing",
    ],
    sections: [
      {
        type: "p",
        text: "**An LRC file is plain text with a start time before each line of lyrics.** You can type the timestamps in TextEdit or play your recording and press Space as each line starts in MacWall’s Lyrics Editor. On macOS 26 or later, MacWall can also time your words to a song file. Save the result with the `.lrc` extension.",
      },
      { type: "h2", text: "What does an LRC timestamp look like?" },
      {
        type: "p",
        text: "The pattern is `[mm:ss.xx]`. The first two digits count minutes, the next two count seconds and the last two count hundredths of a second. Start counting at the beginning of the audio, including any instrumental intro.",
      },
      {
        type: "table",
        columns: ["Line in the file", "When the line begins"],
        rows: [
          ["`[00:07.50]Rain dots the platform`", "7.5 seconds"],
          ["`[00:11.25]A window slides open`", "11.25 seconds"],
          ["`[01:02.00]Rain dots the platform`", "1 minute and 2 seconds"],
        ],
        caption:
          "The last line repeats the first at a different point in the recording.",
      },
      {
        type: "p",
        text: "If the first line starts at seven seconds and fifty milliseconds, write `[00:07.05]`. Writing `[00:07.50]` would make that line appear almost half a second late.",
      },
      { type: "h2", text: "Make a lyrics file with TextEdit" },
      {
        type: "ol",
        items: [
          "In TextEdit, choose **File → New**. If the document opens in rich text, choose **Format → Make Plain Text**.",
          "Type one line per phrase. For a practice file, copy the three entries in the left column above, one per line. Leave out the column heading and the explanations.",
          "Play your recording. Pause at the first sound of each phrase and replace the sample time with the elapsed time in your version. Include every repeat.",
          "Save as UTF-8 plain text with a name such as `Platform.lrc`. Check the full name in Finder so you can catch an extra `.txt` extension.",
        ],
      },
      {
        type: "p",
        text: "To preview your file in [MacWall](/download), start the matching recording and open **Music** in MacWall, then **… → Fix Lyrics → Add Lyrics File…**. MacWall saves the imported lyrics for the current recording. Check the title first, especially if your queue is about to advance.",
      },
      { type: "h2", text: "Time the words by ear in MacWall" },
      {
        type: "ol",
        items: [
          "Play your song, bring MacWall to the front and choose **Music → Edit Lyrics…** from the menu bar. This needs MacWall 4.2 or later.",
          "In **Text**, type your own lyrics with one phrase per line. If you already have a timed file to correct, open the **…** menu and choose **Import Lyrics File…**.",
          "Click **Time These Lyrics** or switch to **Timing**. Choose **Lines**, return to the start of the recording and check which line is highlighted.",
          "With the line list in focus, press **Space** as the first word of each line starts. The highlight advances after each tap. Press **Command-Z** to undo a tap and the left arrow to replay the last five seconds.",
          "Replay the first verse and the final chorus. Click **Save** to use the lyrics in MacWall. Choose **… → Export → LRC (line timing)** to write a separate file you can take to another player.",
        ],
      },
      { type: "h2", text: "Let MacWall time the words" },
      {
        type: "p",
        text: "This needs macOS 26 or later and the song as an audio file on your Mac. It can’t use a Spotify stream or a song protected by Apple Music. If the menu below has no **Time to the Singing…**, your Mac doesn’t support it or the lyrics came from a licensed provider.",
      },
      {
        type: "ol",
        items: [
          "In the Lyrics Editor, type or import your own lyrics. Then open the **…** menu and choose **Time to the Singing…**.",
          "Click **Choose…** beside **Song file** and pick the recording. Check that **Language** matches the lyrics.",
          "Click **Time My Lyrics** and allow Speech Recognition if macOS asks. The first use may download a speech model for that language.",
          "Read the result. MacWall shows what share of your words it heard and places the rest between them. Click **Close**.",
          "Replay the song, correct the lines that are off and click **Save**. Export it as LRC the same way as above.",
        ],
      },
      {
        type: "p",
        text: "MacWall listens to the file on your Mac and sends nothing. If it hears too few words, it says so and you can tap the timing instead.",
      },
      { type: "h2", text: "Fix one line or move the whole song" },
      {
        type: "p",
        text: "For one late line, select it with the up or down arrow in Timing and press **Option–Left Arrow**. Each press moves the line 0.05 seconds earlier. **Option–Right Arrow** moves it later. If the entire file is 0.3 seconds early, click the plus button beside **Shift all** three times.",
      },
      {
        type: "p",
        text: "Save again and export a fresh copy after your corrections. To check it against the song while working in another app, [show the lyrics in a floating window](/blog/spotify-apple-music-lyrics-mac).",
      },
      ...sourcesBlocks([
        {
          name: "Create, open, and convert documents in TextEdit on Mac",
          url: "https://support.apple.com/en-lamr/guide/textedit/txtee6663a0e/mac",
          publisher: "Apple Support",
          accessed: "2026-12-14",
        },
        lrcReference,
        releaseNotes,
      ]),
    ],
    faq: [
      {
        question: "Does renaming a .txt file to .lrc sync the lyrics?",
        answer:
          "Changing the extension leaves the words as they are. Add a timestamp before each line or use the Lyrics Editor to mark each start while the recording plays.",
      },
      {
        question: "How do I make an Enhanced LRC file?",
        answer:
          "Choose Words in Timing. Tap Space as each word starts or hold it through the word to mark its end. Choose Export → Enhanced LRC (word timing). Check that your destination player supports timed words.",
      },
      {
        question: "Why is Save unavailable after I edit a word?",
        answer:
          "Changing a line’s text clears its timing. Time that line again and check that each line starts at or after the previous one. MacWall accepts fully timed lyrics or plain text. A partly timed draft needs the remaining lines filled in.",
      },
      {
        question: "Can I add my LRC file to Spotify?",
        answer:
          "Not from MacWall. Lyrics you save stay in MacWall, and an exported file stays on your Mac. Neither changes what Spotify shows.",
      },
      {
        question: "Can I export every song’s lyrics?",
        answer:
          "MacWall disables export for lyrics from a licensed provider. Use your own text and recordings for the exercise.",
      },
    ],
  },
  {
    slug: "music-visualizer-mac",
    pathname: "/blog/music-visualizer-mac",
    title: "How to Use a Music Visualizer on Mac",
    headline:
      "How to Use a Music Visualizer on Mac With Apple Music or Spotify",
    description:
      "Start Apple Music’s built-in visualizer, or use MacWall for album art, synced lyrics and light on the beat with Spotify and Apple Music.",
    excerpt:
      "Play a light show in Music, match your wallpaper to the album cover or run light around the screen.",
    category: "guides",
    publishedAt,
    updatedAt,
    keywords: [
      "music visualizer Mac",
      "Apple Music visualizer Mac",
      "Spotify visualizer Mac",
      "album art wallpaper Mac",
      "spectrum visualizer macOS",
    ],
    sections: [
      {
        type: "p",
        text: "**To start the built-in Mac visualizer, play a song in Apple’s Music app and choose Window → Visualizer.** Press **Esc** to exit. Spotify songs need a separate app. MacWall follows Spotify and Apple Music while you work, with light or a spectrum around the display and a background that moves with the beat.",
      },
      { type: "h2", text: "What kind of visualizer do you want?" },
      {
        type: "table",
        columns: ["What you want to see", "Where to start"],
        rows: [
          ["A light show in Apple Music", "Music → Window → Visualizer"],
          [
            "Bars that rise from the screen edges",
            "MacWall → Music → Glow → Spectrum",
          ],
          [
            "A background that moves with the beat",
            "MacWall → Music → Background",
          ],
          [
            "The album cover or its colors as wallpaper",
            "MacWall → Music → Cover, Melt or Colors",
          ],
          [
            "A spinning record behind the desktop icons",
            "MacWall → Music → Sleeve, Turntable or Big Record",
          ],
        ],
      },
      {
        type: "p",
        text: "[Apple says](https://support.apple.com/guide/music/turn-on-visual-effects-muse3aa39574/mac) a song needs to be playing before you can use the built-in visualizer, so press Play first. Press the question mark key while it runs to see its commands. Open **Window → Visualizer Settings** for more options. Some visualizers have no extra settings.",
      },
      { type: "h2", text: "Set up a Spotify or Apple Music spectrum on Mac" },
      {
        type: "ol",
        items: [
          `Open Spotify or Music and start a track with a steady beat. In [MacWall](/download) 4.4 on ${macwallMinimumMacOSVersion} or later, open **Settings → Music** and check that the player is on.`,
          "Click the MacWall icon in the menu bar and check the song. If you see a different title, pause the other player or set **When several play** in **Settings → Music**.",
          "Open **Music** in MacWall and click **Glow** at the top. Turn on **Edge Glow** and choose **Spectrum**. The other looks are Glow, Comet and Aurora.",
          "For bars that respond to the sound, review **Settings → Privacy & Permissions → System Audio Recording**. MacWall analyzes audio for the beat without saving a recording or capturing the screen.",
          "Choose **Over Everything** to keep the bars in sight while you work, or **Desktop Only** to keep them behind your windows.",
        ],
      },
      {
        type: "p",
        text: "Try the quiet opening of a song and then its busiest chorus. If the bars overwhelm the rest of the screen, lower **Thickness**. To soften the response, lower **Beat sensitivity** in **Settings → Music → More options**. The center of the screen stays clear for [floating lyrics](/blog/spotify-apple-music-lyrics-mac).",
      },
      { type: "h2", text: "Make the desktop change with the album art" },
      {
        type: "p",
        text: "On the Music page, choose **Cover** for the sleeve on its own colors, **Full Cover** for the art edge to edge, or **Colors** for the colors alone, then click **Show on Desktop**. Play a track from a different album to check the change.",
      },
      {
        type: "p",
        text: "The background behind a scene can also move with the beat. Click **Background**, choose Silk or another moving look and turn on **Move with the Beat**. It works together with Edge Glow, so you can have a [spinning record](/blog/record-player-wallpaper-mac) with light running around it.",
      },
      {
        type: "h2",
        text: "Why does the light move without following the beat?",
      },
      {
        type: "p",
        text: "The song title and the sound come through separate permissions, so the colors can change with every song while the light ignores the drums. Check **System Audio Recording** in **MacWall → Settings → Privacy & Permissions**, then follow the [missing beat steps](/blog/audio-reactive-wallpaper-mac) if it is already on.",
      },
      ...sourcesBlocks([
        {
          name: "Turn on visual effects in Music on Mac",
          url: "https://support.apple.com/guide/music/turn-on-visual-effects-muse3aa39574/mac",
          publisher: "Apple Support",
          accessed: updatedAt,
        },
        {
          name: "Control access to screen and system audio recording on Mac",
          url: "https://support.apple.com/en-am/guide/mac-help/mchld6aa7d23/mac",
          publisher: "Apple Support",
          accessed: "2026-12-14",
        },
        releaseNotes,
      ]),
    ],
    faq: [
      {
        question: "Can I keep my wallpaper while the music plays?",
        answer:
          "Yes. Turn on Edge Glow alone and leave Show on Desktop off. Edge Glow draws around the edges while your existing wallpaper stays visible. For the words too, choose the My Wallpaper scene.",
      },
      {
        question: "Why does the visualizer disappear in a full-screen app?",
        answer:
          "Music scenes sit behind your windows, so a full-screen app covers them. For Edge Glow, choose Over Everything: Desktop Only keeps the light behind your windows.",
      },
      {
        question: "Can I read lyrics and see a visualizer together?",
        answer:
          "Yes. Use Edge Glow and turn on Floating lyrics window in Settings → Music. Drag the window away from the screen edges so the bars stay visible.",
      },
    ],
  },
]
