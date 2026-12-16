import { sourcesBlocks, type PageSource } from "@/lib/content/sources"
import type { BlogArticleInput } from "@/lib/content/types"
import { macwallMinimumMacOSVersion } from "@/lib/macwall-site"

const publishedAt = "2026-12-15"

const releaseNotes: PageSource = {
  name: "MacWall changelog and release notes",
  url: "https://macwall.app/changelog",
  publisher: "MacWall",
  accessed: "2026-12-14",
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
        text: "**To keep lyrics visible while you work, play a song in Spotify or Apple Music, then open MacWall → Settings → Lyric Stage and turn on Floating lyrics window.** Drag the card beside your document. To click through the words to the app underneath, turn on **Clicks pass through the floating window** after you position it.",
      },
      {
        type: "p",
        text: `[MacWall](/download) runs on ${macwallMinimumMacOSVersion} or later. Synced lyrics work without Pro, even after the wallpaper trial ends. These steps use MacWall 4.2.1.`,
      },
      { type: "h2", text: "How to see lyrics inside the player" },
      {
        type: "p",
        text: "In the Spotify desktop app or web player, play a track and click **Lyrics** at the bottom. In the Music app, Apple Music subscribers can click **Lyrics** and jump to a verse by selecting a timed line. Both services have songs without lyrics.",
      },
      {
        type: "p",
        text: "MacWall looks up lyrics separately. A song with lyrics in Spotify can still be missing a timed match in MacWall, especially if you’re listening to a live version.",
      },
      { type: "h2", text: "Check the song before choosing a display" },
      {
        type: "ol",
        items: [
          "Open the Spotify or Music app on your Mac and start a song. In MacWall, open **Settings → Music Sources** and check that your player is on.",
          "Open **Music Studio → Now Playing**. Check the title and artist. If the song is missing, open **Settings → Permissions** in MacWall and review Automation for the player you’re using. It lets MacWall read the current song and control playback.",
          "If Music and Spotify are both playing, use **When several play** in Music Sources to pick the one to follow. For a browser player, check **Other apps** and see whether macOS recognizes the track.",
          "Open **Music Studio → Lyrics**. Once the line follows the song, choose where else to show it in **Settings → Lyric Stage**.",
        ],
      },
      {
        type: "table",
        columns: ["Where you want the words", "Lyric Stage setting"],
        rows: [
          ["Over your open apps", "Floating lyrics window"],
          ["On the wallpaper behind your windows", "Lyrics on the desktop"],
          ["Next to MacWall’s icon", "Lyric line in the menu bar"],
        ],
      },
      {
        type: "p",
        text: "On a two-screen desk, use **Show lyrics on** to put desktop lyrics on the second display. For a smaller view, the [Notch Hub on an external monitor](/blog/macbook-notch-external-monitor) can show the current line under the song. The [Lock Screen player](/blog/mac-lock-screen-music-player) has its own settings.",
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
          "**The first verse fits, then the chorus drifts.** A live take or radio edit can have a different intro or a shorter bridge. In **Music Studio → Lyrics → Fix Lyrics**, click **Choose Different Lyrics…** when available. Compare the album, timing and length, then click **Use** on a closer match.",
          "**The track is right but no line moves.** Open **Fix Lyrics → Look Again**. If all you have is plain text, [time the lines in an LRC file](/blog/create-lrc-file-mac) and choose **Fix Lyrics → Add Lyrics File…** while the song plays.",
        ],
      },
      ...sourcesBlocks([
        {
          name: "View lyrics",
          url: "https://support.spotify.com/us/article/lyrics/",
          publisher: "Spotify Support",
          accessed: "2026-12-14",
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
          "Yes. In MacWall, set Settings → Lyric Stage → Lyrics source to Only on this Mac. This uses your saved lyrics, local lyric files and the Music app’s lyrics. With online lyrics enabled, MacWall can send the title, artist, album and duration to LRCLIB to find a match.",
      },
      {
        question: "Why can’t I drag the floating lyrics window?",
        answer:
          "Open Settings → Lyric Stage and turn off Clicks pass through the floating window. Drag the card to its new position, then turn click-through back on if you want to select text underneath.",
      },
      {
        question: "What if every song has the same delay?",
        answer:
          "Use Timing for every song in Settings → Lyric Stage. Songs you adjusted individually keep their own timing. Try a song you haven’t changed to check the new setting.",
      },
    ],
  },
  {
    slug: "create-lrc-file-mac",
    pathname: "/blog/create-lrc-file-mac",
    title: "How to Create an LRC File on Mac for Synced Lyrics",
    headline: "How to Create an LRC File on Mac for Synced Lyrics",
    description:
      "Make a timed .lrc file in TextEdit or tap along in MacWall’s Lyrics Editor. Try a three-line example, adjust the timing and export a copy.",
    excerpt:
      "Learn what each timestamp means, tap along to your recording and save a reusable lyrics file.",
    category: "guides",
    publishedAt,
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
        text: "**An LRC file is plain text with a start time before each line of lyrics.** You can type the timestamps in TextEdit or play your recording and press Space as each line starts in MacWall’s Lyrics Editor. Save the result with the `.lrc` extension.",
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
        text: "To preview your file in [MacWall](/download), start the matching recording and open **Music Studio → Lyrics → Fix Lyrics → Add Lyrics File…**. MacWall saves the imported lyrics for the current recording. Check the title first, especially if your queue is about to advance.",
      },
      { type: "h2", text: "Time the words by ear in MacWall" },
      {
        type: "ol",
        items: [
          "Play your song, bring MacWall to the front and choose **Music → Edit Lyrics…** from the menu bar. These controls are in MacWall 4.2.1.",
          "In **Text**, type your own lyrics with one phrase per line. If you already have a timed file to correct, open the **…** menu and choose **Import Lyrics File…**.",
          "Click **Time These Lyrics** or switch to **Timing**. Choose **Lines**, return to the start of the recording and check which line is highlighted.",
          "With the line list in focus, press **Space** as the first word of each line starts. The highlight advances after each tap. Press **Command-Z** to undo a tap and the left arrow to replay the last five seconds.",
          "Replay the first verse and the final chorus. Click **Save** to use the lyrics in MacWall. Choose **… → Export → LRC (line timing)** to write a separate file you can take to another player.",
        ],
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
      "Start Apple Music’s built-in visualizer or use MacWall to show album art, a moving desktop scene or spectrum bars that follow Spotify and Apple Music.",
    excerpt:
      "Play a light show in Music, match your wallpaper to the album cover or put a spectrum around the screen.",
    category: "guides",
    publishedAt,
    keywords: [
      "music visualizer Mac",
      "Apple Music visualizer Mac",
      "Spotify visualizer Mac",
      "audio reactive wallpaper Mac",
      "album art wallpaper Mac",
      "spectrum visualizer macOS",
    ],
    sections: [
      {
        type: "p",
        text: "**To start the built-in Mac visualizer, play a song in Apple’s Music app and choose Window → Visualizer.** Press **Esc** to exit. For a visualizer that follows Spotify or Apple Music while you work, MacWall can put a spectrum around the display or a music scene behind your windows.",
      },
      { type: "h2", text: "What kind of visualizer do you want?" },
      {
        type: "table",
        columns: ["What you want to see", "Where to start"],
        rows: [
          ["A light show in Apple Music", "Music → Window → Visualizer"],
          [
            "Bars that rise from the screen edges",
            "MacWall → Settings → Edge Glow",
          ],
          [
            "Wallpaper in the album’s colors",
            "MacWall → Settings → Artwork Ambience",
          ],
          [
            "A moving scene behind the desktop icons",
            "MacWall → Settings → Desktop Stage",
          ],
        ],
      },
      {
        type: "p",
        text: "If you use the built-in visualizer, press the question mark key while it runs to see its commands. Open **Window → Visualizer Settings** for more options. Some visualizers have no extra settings.",
      },
      { type: "h2", text: "Set up a Spotify or Apple Music spectrum on Mac" },
      {
        type: "ol",
        items: [
          `Open Spotify or Music and start a track with a steady beat. In [MacWall](/download) 4.2.1 on ${macwallMinimumMacOSVersion} or later, open **Settings → Music Sources** and check that the player is on.`,
          "Check the song in **Music Studio → Now Playing**. If you see a different title, pause the other player or set **When several play** in Music Sources.",
          "Open **Settings → Edge Glow** and turn on **Edge Glow**. Choose **Spectrum** under **Style** and **Music** under **Motion**.",
          "For bars that respond to the sound, review **Settings → Permissions → System Audio Recording**. MacWall analyzes audio for the beat without saving a recording or capturing the screen.",
          "Set **Show** to **Over All Apps** to keep the bars in sight while you work. Choose **Desktop Only** to keep them behind your windows. Use **Displays** to choose which screens light up.",
        ],
      },
      {
        type: "p",
        text: "Try the quiet opening of a song and then its busiest chorus. If the bars overwhelm the rest of the screen, lower **Thickness** or **Glow**. To soften the response across MacWall’s music effects, lower **Beat sensitivity** under **Settings → Music Sources**. The center of the screen stays clear for [floating lyrics](/blog/spotify-apple-music-lyrics-mac).",
      },
      { type: "h2", text: "Make the desktop change with the album art" },
      {
        type: "p",
        text: "Turn on **Settings → Artwork Ambience** and choose **Album** for a sharp cover against a blurred background. Choose **Silk** for flowing color or **Orbs** for drifting lights. Set **Colors** to **Album Colors** and **Move with the beat** to **Subtle**. Play a track from a different album to check the color change.",
      },
      {
        type: "p",
        text: "For an audio-reactive wallpaper, turn on **Settings → Desktop Stage** and select **Scene**. Adjust **Reaction** and **Scene speed** separately. Try a slow scene with a stronger reaction so the background moves gently between beats. Desktop Stage sits above Artwork Ambience, so switch off Desktop Stage to see the cover again.",
      },
      {
        type: "h2",
        text: "Why does the picture move without following the beat?",
      },
      {
        type: "p",
        text: "The song title and the sound come through separate permissions. **Automation** lets MacWall read and control Music or Spotify. **System Audio Recording** lets it measure the beat. If the cover changes with every song but the image drifts through a drum break, check audio access first.",
      },
      {
        type: "p",
        text: "Find both entries in **MacWall → Settings → Permissions**. In macOS, you can review audio access in **System Settings → Privacy & Security → Screen & System Audio Recording**. The audio-only option is enough for beat detection.",
      },
      ...sourcesBlocks([
        {
          name: "Turn on visual effects in Music on Mac",
          url: "https://support.apple.com/en-ca/guide/music/muse3aa39574/mac",
          publisher: "Apple Support",
          accessed: "2026-12-14",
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
          "Yes. Turn on Edge Glow alone and leave Desktop Stage and Artwork Ambience off. Edge Glow draws around the edges while your existing wallpaper stays visible.",
      },
      {
        question: "Why does the visualizer disappear in a full-screen app?",
        answer:
          "Desktop Stage sits behind your windows. For Edge Glow, check Show and Hide Over Full-Screen Apps. Desktop Only keeps the glow behind windows on that display.",
      },
      {
        question: "Can I read lyrics and see a visualizer together?",
        answer:
          "Yes. Use Edge Glow and turn on Floating lyrics window in Settings → Lyric Stage. Drag the window away from the screen edges so the bars stay visible.",
      },
    ],
  },
]
