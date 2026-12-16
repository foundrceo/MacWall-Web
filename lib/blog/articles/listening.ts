import { sourcesBlocks, type PageSource } from "@/lib/content/sources"
import type { BlogArticleInput, ContentBlock } from "@/lib/content/types"

const publishedAt = "2026-12-15"

const releaseNotes: PageSource = {
  name: "MacWall updates and release history",
  publisher: "MacWall",
  url: "https://macwall.app/changelog",
  accessed: publishedAt,
}
const automation: PageSource = {
  name: "Allow apps to control other apps on Mac",
  publisher: "Apple Support",
  url: "https://support.apple.com/en-au/guide/mac-help/mchl07817563/mac",
  accessed: publishedAt,
}
const audio: PageSource = {
  name: "Control access to screen and system audio recording on Mac",
  publisher: "Apple Support",
  url: "https://support.apple.com/en-am/guide/mac-help/mchld6aa7d23/mac",
  accessed: publishedAt,
}
const motion: PageSource = {
  name: "Change Motion settings for accessibility on Mac",
  publisher: "Apple Support",
  url: "https://support.apple.com/en-asia/guide/mac-help/mchla3c4f1da/mac",
  accessed: publishedAt,
}
const connect: PageSource = {
  name: "Spotify Connect",
  publisher: "Spotify Support",
  url: "https://support.spotify.com/us/article/spotify-connect/",
  accessed: publishedAt,
}

const p = (text: string): ContentBlock => ({ type: "p", text })
const h2 = (text: string): ContentBlock => ({ type: "h2", text })
const steps = (...items: string[]): ContentBlock => ({ type: "ol", items })
const table = (columns: string[], rows: string[][]): ContentBlock => ({
  type: "table",
  columns,
  rows,
})

export const listeningArticles: BlogArticleInput[] = [
  {
    slug: "music-wallpaper-mac",
    pathname: "/blog/music-wallpaper-mac",
    title: "Music Wallpapers for Mac That Follow Your Songs",
    headline: "How to Choose a Music Wallpaper for Your Mac",
    description:
      "Compare album covers, spinning vinyl, synced lyrics and animated scenes. Pick a Mac music wallpaper that fits your desk and the way you listen.",
    excerpt:
      "Do you want to recognize a record, read the next verse or see the bass? Each calls for a different desktop.",
    category: "guides",
    publishedAt,
    keywords: [
      "music wallpaper Mac",
      "now playing desktop Mac",
      "music sync backgrounds",
      "MacWall Music Studio",
    ],
    sections: [
      p(
        "**For a Mac wallpaper that changes with the song, start with Artwork Ambience in MacWall.** Choose Album to show the sleeve of the current record. If you want a turntable or a scene that responds to sound, open Desktop Stage instead. Lyric Stage puts the words over a background you choose."
      ),
      p(
        "Think about the moment you expect the picture to change. A cover might stay the same for an entire album. A lyric line might change every few seconds. A circle on a pool of water can spread with each kick drum. These effects use different information from your Mac."
      ),
      h2("Choose what changes on the screen"),
      table(
        ["What you want", "First setting to try", "A useful test"],
        [
          [
            "Recognize the album",
            "Artwork Ambience → Album",
            "Switch to a track from another album.",
          ],
          [
            "See a spinning record",
            "Desktop Stage → Turntable",
            "Pause and watch the tonearm.",
          ],
          [
            "Follow the rhythm",
            "Desktop Stage → Scene → Ripples",
            "Replay the first drum entrance.",
          ],
          [
            "Read along with a song",
            "Lyric Stage → Lyrics on the desktop",
            "Jump from the verse to the chorus.",
          ],
          [
            "Keep a favorite photo",
            "Edge Glow → Music under Motion",
            "Leave the other desktop effects off.",
          ],
        ]
      ),
      h2("Build a two-song test queue"),
      p(
        "Pick a recording with a quiet opening and an unmistakable first beat. Follow it with a song from another album whose cover has different colors. If the first cover is mostly black, try a bright second one. A playlist of songs from one album makes it surprisingly hard to tell if the picture is updating."
      ),
      steps(
        "Play your first song in the Music or Spotify app on your Mac. In [MacWall](/download), check the title and artist in **Music Studio → Now Playing**. If another player appears, [choose the music source](/blog/music-sources-mac) before adjusting the picture.",
        "Move a window aside so you can see the desktop. Turn on just the option you picked from the table. In Desktop Stage, picking a tile previews a look. You also need to turn on the switch.",
        "Play the quiet passage and skip to the second album. Check whether the change you chose actually happened. Then pause for a few seconds to check what stays behind."
      ),
      h2("Three ways to arrange a desk"),
      p(
        "**For work on one laptop**, keep your usual background. Use the [Notch Hub player](/blog/spotify-widget-mac) for the title and controls. If a spreadsheet covers the desktop most of the day, a large cover will spend most of its time out of sight."
      ),
      p(
        "**For a listening corner**, try the [record player layout](/blog/record-player-wallpaper-mac) with the main display clear. Choose Hold Still under When nothing plays if you like the look of a parked deck between tracks. Choose Hide if you want the original wallpaper back."
      ),
      p(
        "**For a second display across the room**, try [desktop lyrics](/blog/desktop-lyrics-wallpaper-mac) on a plain background. Stand where you normally listen and check that you can read the next line as well as the current one. For instrumental music, switch to [a scene that follows the sound](/blog/audio-reactive-wallpaper-mac)."
      ),
      ...sourcesBlocks([releaseNotes, audio]),
    ],
    faq: [
      {
        question: "Does a music wallpaper replace my saved video?",
        answer:
          "The music effects sit over the existing background. Turn off Desktop Stage and Artwork Ambience to reveal the wallpaper underneath.",
      },
      {
        question: "Can I try this with a browser player?",
        answer:
          "Enable Other apps in Music Sources. The available title, cover and playback controls depend on what that browser sends to macOS.",
      },
    ],
  },
  {
    slug: "spotify-wallpaper-mac",
    pathname: "/blog/spotify-wallpaper-mac",
    title: "Set a Spotify Wallpaper on Mac",
    headline: "How to Make Your Mac Wallpaper Follow Spotify",
    description:
      "Show the current Spotify cover on your Mac desktop. Check the playback device, choose a background and fix a picture that follows the wrong song.",
    excerpt:
      "A playlist can play through a speaker while your Mac acts as a remote. Check where the song is playing before setting up your background.",
    category: "guides",
    publishedAt,
    keywords: [
      "Spotify wallpaper Mac",
      "Spotify album art desktop",
      "Spotify Connect wallpaper",
      "Mac now playing background",
    ],
    sections: [
      p(
        "**Play a track in the Spotify desktop app, turn on Spotify in MacWall → Settings → Music Sources, then enable Artwork Ambience and choose Album.** Move Spotify to one side. The cover should appear behind your windows, with a soft version of the artwork filling the rest of the desktop."
      ),
      h2("Start with Spotify playing on this Mac"),
      p(
        "Spotify Connect lets you control a song from one device while another device plays it. You could choose a track on your Mac, hear it on a speaker in the kitchen and see a progress bar moving on both. That tells you the remote works. Your Mac may still have no local audio for a beat effect to analyze."
      ),
      p(
        "For the first test, open the device picker in Spotify and select the Mac you are using. Pause other music and close any browser tab that is also playing Spotify. Keep the desktop app open. Once the picture works locally, try your usual speaker arrangement and compare."
      ),
      h2("Connect the player to the desktop"),
      steps(
        "Start a song you recognize. Check that the album cover appears inside Spotify. Queue a second song from another record so you can test a visible change.",
        "Open [MacWall](/download) and enable **Spotify** in **Settings → Music Sources**. If macOS asks for Automation access, review the request for Spotify. MacWall uses it to communicate with the desktop player.",
        "Open **Music Studio → Now Playing**. Compare both the artist and the song with Spotify. If Music is also playing, choose **Spotify** under **When several play**.",
        "Open **Settings → Artwork Ambience**. Turn it on and choose **Album** under Look. Switch off Desktop Stage while checking the result. Leave **Move with the beat** off for this test.",
        "Skip to the next record. Check the square cover first. Then try **Silk** and **Album Colors** if you prefer a background without a large picture of the sleeve."
      ),
      h2("What if you use the Spotify web player?"),
      p(
        "Enable **Other apps** for a browser session. What reaches MacWall depends on what macOS can see from that tab. Open the system’s Now Playing controls and compare the title there before changing the Spotify desktop permission. The two routes are independent. The [music source guide](/blog/music-sources-mac) explains how to isolate them."
      ),
      h2("Separate the cover from the beat"),
      p(
        "If the cover changes between albums, you have already proved that the desktop is receiving track information. For movement that follows the drums, choose **Subtle** under Move with the beat. Check System Audio Recording in MacWall’s Permissions pane if the picture drifts without reacting. Try the [two-pass rhythm test](/blog/audio-reactive-wallpaper-mac) with local playback."
      ),
      p(
        "If the cover is right but you keep bringing Spotify forward to skip songs, keep the wallpaper and add [compact playback controls](/blog/spotify-widget-mac). When the point is to sing along, [floating lyrics](/blog/spotify-apple-music-lyrics-mac) stay in sight even when another window covers the art."
      ),
      ...sourcesBlocks([connect, automation, releaseNotes]),
    ],
    faq: [
      {
        question: "Can I use the cover from a Spotify playlist?",
        answer:
          "Artwork Ambience follows the track. The custom picture you chose for a playlist can differ from the artwork attached to each recording.",
      },
      {
        question: "Will changing my wallpaper edit Spotify?",
        answer:
          "Choosing the background changes how MacWall displays a track. Turning off Artwork Ambience leaves your Spotify playlists and artwork intact.",
      },
    ],
  },
  {
    slug: "apple-music-album-art-mac",
    pathname: "/blog/apple-music-album-art-mac",
    title: "Apple Music Album Art as Your Mac Wallpaper",
    headline: "How to Put Apple Music Album Art on Your Mac Desktop",
    description:
      "Display the current Apple Music cover on your Mac, match the background to its colors and trace missing artwork back to a song in your library.",
    excerpt:
      "The sleeve, the playlist image and the colors behind the song can all come from different places.",
    category: "guides",
    publishedAt,
    keywords: [
      "Apple Music wallpaper Mac",
      "album artwork desktop",
      "Apple Music cover art missing",
      "album colors wallpaper",
    ],
    sections: [
      p(
        "**To see the current Apple Music cover as a Mac wallpaper, play a track in Music and open MacWall → Settings → Artwork Ambience. Turn it on and select Album.** You’ll see the square cover over a blurred backdrop. The artwork can change automatically as your queue moves between records."
      ),
      h2("Check which picture belongs to the song"),
      p(
        "Open a playlist with a custom image at the top. Pick one track and compare what you see beside the playback controls with that playlist image. Now skip to a song from another album. The picture beside the controls is the useful reference for your desktop. A playlist can have its own photo while every song in it has different artwork."
      ),
      p(
        "In MacWall, enable **Apple Music** under **Settings → Music Sources**. Compare **Music Studio → Now Playing** with Music. If the artist is different, pause your other players and [check which source MacWall follows](/blog/music-sources-mac). If you see a record player instead of a square cover, turn off Desktop Stage."
      ),
      h2("Choose a treatment for the artwork"),
      table(
        ["Look", "What fills the screen", "Works well for"],
        [
          [
            "Album",
            "A sharp square over a softened copy of the cover",
            "Reading the sleeve from a desk",
          ],
          [
            "Silk",
            "Blended bands of flowing color",
            "A background behind documents",
          ],
          [
            "Orbs",
            "Soft points of drifting light",
            "A spare monitor in a dim room",
          ],
        ]
      ),
      p(
        "Try **Silk** with **Album Colors** on two records with very different sleeves. Then choose **Ocean** and switch between the same tracks. A fixed palette keeps the desk in the same family of colors through a varied playlist. Use **Show song details** to decide whether the track information belongs on screen."
      ),
      p(
        "For a closer look at the design of a cover, start with **Move with the beat → Off**. It makes it easier to judge a change of artwork without the distraction of a pulse. To display the cover beside a spinning disc instead, try [Sleeve in Desktop Stage](/blog/record-player-wallpaper-mac)."
      ),
      h2("Repair missing artwork on a local music file"),
      p(
        "If a song from your own library has a blank picture inside Music, start there. Check one file first so you can verify the result before editing a group of songs. Keep a copy of artwork you want to preserve."
      ),
      steps(
        "In Music, choose **Songs** in the sidebar. Select the exact recording, then choose **Song → Get Info → Artwork**.",
        "Use **Add Artwork** to choose a picture you own. A square JPEG or PNG is a practical starting point. Apple says WAV files need conversion before you can embed artwork.",
        "Play another song, then return to the edited one. Check Music first and Music Studio second. If only the desktop is stale, work through the [desktop refresh checks](/blog/music-wallpaper-stuck-mac)."
      ),
      p(
        "For a radio edit and a live performance with the same title, check the album and track length before applying a picture. That extra check prevents an entire queue of concert recordings from picking up the sleeve of a single."
      ),
      ...sourcesBlocks([
        {
          name: "Add artwork to content in Music on Mac",
          publisher: "Apple Support",
          url: "https://support.apple.com/en-by/guide/music/mus1c6803257/mac",
          accessed: publishedAt,
        },
        releaseNotes,
      ]),
    ],
    faq: [
      {
        question:
          "Can I use just the cover colors without showing song details?",
        answer:
          "Choose Silk with Album Colors and turn off Show song details. Check every display if you plan to share your screen.",
      },
      {
        question:
          "Why does the background stay the same when the song changes?",
        answer:
          "Two tracks on the same album often share their artwork. Compare songs from different records, then check whether Colors is set to a fixed palette.",
      },
    ],
  },
  {
    slug: "record-player-wallpaper-mac",
    pathname: "/blog/record-player-wallpaper-mac",
    title: "Record Player Wallpaper for Mac",
    headline: "How to Put a Spinning Vinyl Record on Your Mac Desktop",
    description:
      "Set up a turntable wallpaper for Spotify or Apple Music. Compare the deck, sleeve and vinyl close-up, then choose what happens when you pause.",
    excerpt:
      "A spinning record, a sleeve that opens when you press play and a close-up that responds to the beat.",
    category: "features",
    publishedAt,
    keywords: [
      "record player wallpaper Mac",
      "spinning vinyl desktop",
      "turntable Spotify Mac",
      "vinyl Apple Music wallpaper",
    ],
    sections: [
      p(
        "**Open MacWall → Settings → Desktop Stage, choose Turntable and switch on Desktop Stage.** Play a song in Music or Spotify. A vinyl record turns on the deck beside the current album sleeve, with the title, artist and playback progress underneath."
      ),
      p(
        "A video of a turntable can look convincing until you pause a song. The needle retraces the same path each time the video loops. MacWall draws the deck from the current track and its play state. You can check the difference by pausing half a verse, resuming, then changing albums."
      ),
      h2("Three ways to put vinyl on the desktop"),
      table(
        ["Look", "What you see", "Try it when"],
        [
          [
            "Turntable",
            "A deck, a tonearm and a smaller sleeve beside the disc",
            "You like the mechanics of a record player.",
          ],
          [
            "Sleeve",
            "A large square jacket with a disc that slides out",
            "You collect albums for their cover designs.",
          ],
          [
            "Scene → Vinyl Grooves",
            "A close view of the grooves with a cover at the center",
            "You want the music to move the light.",
          ],
        ]
      ),
      h2("Try a play, pause and skip test"),
      steps(
        "Choose a record with an asymmetric picture, such as a diagonal stripe or a bright spot near one corner. It makes the rotation easier to see than a plain black label.",
        "Confirm the title in **Music Studio → Now Playing**. In **Desktop Stage**, set **When nothing plays** to **Hold Still**. Make sure the display you’re looking at is included under **Displays**.",
        "Play the track. Watch the label for nine seconds. In MacWall 4.2.1 the Turntable disc makes one turn every 1.8 seconds, so that’s five turns at normal motion. The reflection on the surface stays in place.",
        "Pause. Look for the arm to lift away and the label to stop. Resume and check that it continues from that angle. Switch to a different album and look for a fresh sleeve."
      ),
      p(
        "That steady rotation is intentional. A fast dance track and a quiet piano piece both turn at 33⅓ rpm. The actual song plays at the speed you set in the player. To see movement that varies with the music, choose **Scene → Vinyl Grooves** and follow the [audio reaction setup](/blog/audio-reactive-wallpaper-mac)."
      ),
      h2("Arrange it around the rest of the desk"),
      p(
        "Try **External Displays** for a dedicated listening screen while keeping a laptop free for work. Move any full-screen app off the display you want to use. Desktop Stage sits behind other windows and the desktop icons, so it can disappear when a window fills the screen."
      ),
      p(
        "For a different [music wallpaper](/blog/music-wallpaper-mac), choose [Artwork Ambience](/blog/apple-music-album-art-mac) to keep the jacket and hide the record. If the sleeve updates but the vinyl stays still, check whether Reduce Motion is active. MacWall respects that preference. You can keep it and use Sleeve as a still cover. For other pause issues, see [what stays on the desktop after playback stops](/blog/music-wallpaper-stuck-mac)."
      ),
      ...sourcesBlocks([releaseNotes, motion]),
    ],
    faq: [
      {
        question: "Do I need to make a video of my album cover?",
        answer:
          "No. The Turntable and Sleeve looks use available artwork from the current track. There is no movie file to export or import.",
      },
      {
        question: "What if I want my normal background between records?",
        answer:
          "Choose Hide under Desktop Stage → When nothing plays. If you still see album colors, check whether Artwork Ambience is also on.",
      },
    ],
  },
  {
    slug: "spotify-widget-mac",
    pathname: "/blog/spotify-widget-mac",
    title: "Spotify Widget on Mac and Mini Player Options",
    headline: "How to Get Spotify Controls on Your Mac Desktop",
    description:
      "Check the Mac widget gallery for Spotify, find the desktop Miniplayer and set up compact playback controls by your MacBook camera or on a monitor.",
    excerpt:
      "Where should the controls live when you cover the desktop with a window? Try a desktop tile, a floating player or the top of the display.",
    category: "guides",
    publishedAt,
    keywords: [
      "Spotify widget Mac",
      "Spotify Miniplayer Mac",
      "Spotify controls MacBook notch",
      "desktop music widget macOS",
    ],
    sections: [
      p(
        "**Control-click an empty part of your Mac wallpaper, choose Edit Widgets and search for Spotify.** The gallery lists the widgets available on your setup. If the result is missing, or opens something on your phone, you can still control Spotify from a small player on your Mac."
      ),
      h2("Decide what the widget should do"),
      p(
        "Try this before rearranging your desktop. Start a playlist, open a browser at your usual window size and skip one track. Did you want to open a favorite playlist, pause without changing apps, or just glance at the current song? Each task fits a different place on the screen."
      ),
      table(
        ["Where", "What to try", "What covers it"],
        [
          [
            "Desktop or Notification Center",
            "A widget listed in Edit Widgets",
            "Open windows can hide a desktop tile.",
          ],
          [
            "A small movable window",
            "Spotify’s desktop Miniplayer",
            "You choose where to place the window.",
          ],
          [
            "Top of the display",
            "MacWall’s Notch Hub",
            "Its visibility depends on your full-screen and display settings.",
          ],
        ]
      ),
      h2("Check whether the tile comes from your iPhone"),
      p(
        "Apple allows the Mac to show eligible widgets from a nearby iPhone. Check **System Settings → Desktop & Dock → Widgets → Use iPhone widgets**. Apple requires iOS 17 or later, the same Apple Account on both devices and an iPhone nearby or on the same Wi-Fi network."
      ),
      p(
        "Search the gallery again. If you see a Spotify tile, drag it to the desktop and choose Done. Click the tile once with the Mac app playing. A request to continue on your iPhone tells you that action depends on the phone. If you need local playback controls, test one of the options below."
      ),
      h2("Keep the Spotify window small"),
      p(
        "Spotify documents a desktop Miniplayer for Premium listeners. In the desktop app, look at the lower right near the volume and full-screen controls. Open the Miniplayer if available, then position it beside your document. Try it with a large browser window and again with two apps side by side. Give it a corner that leaves your scroll bars and document controls free. The player remains a Spotify window, so look for it inside the app if you can’t find it in the widget gallery."
      ),
      h2("Use the space beside the camera"),
      steps(
        "Play music on your Mac. Open MacWall and enable **Spotify** in **Settings → Music Sources**. Confirm the track in **Music Studio → Now Playing**.",
        "Open **Settings → Notch Hub** and turn it on. On a screen without a camera cutout, enable **Displays without a notch**. Use the [external monitor setup](/blog/macbook-notch-external-monitor) to pick the display.",
        "Set **Open with** to **Click**. Return to your document, click the hub near the top and try pause and next. If the controls disappear when you open Spotify, review **Hide while its app is in front**."
      ),
      p(
        "If you only want a picture of the current album, close the extra window and try a [Spotify wallpaper](/blog/spotify-wallpaper-mac). For words that stay over a document, turn on the [floating lyrics window](/blog/spotify-apple-music-lyrics-mac) instead."
      ),
      ...sourcesBlocks([
        {
          name: "Add and customize widgets on Mac",
          publisher: "Apple Support",
          url: "https://support.apple.com/en-qa/guide/mac-help/mchl52be5da5/mac",
          accessed: publishedAt,
        },
        {
          name: "5 Spotify Premium Hacks You Need To Know",
          publisher: "Spotify",
          url: "https://newsroom.spotify.com/2024-04-11/spotify-premium-tips-tricks/",
          accessed: publishedAt,
        },
        {
          name: "Spotify moderator’s answer on finding the desktop Miniplayer",
          publisher: "Spotify Community",
          url: "https://community.spotify.com/forum/en/discussion/7507519/app",
          accessed: publishedAt,
        },
        releaseNotes,
      ]),
    ],
    faq: [
      {
        question: "Does the Notch Hub need a MacBook with a notch?",
        answer:
          "No. The floating pill can appear at the top of a regular monitor. Choose Displays without a notch in Notch Hub settings.",
      },
      {
        question: "Can I use the hub with Apple Music too?",
        answer:
          "Yes. Enable Apple Music in Music Sources. When both desktop players are enabled, When several play sets the preference for simultaneous playback.",
      },
    ],
  },
  {
    slug: "desktop-lyrics-wallpaper-mac",
    pathname: "/blog/desktop-lyrics-wallpaper-mac",
    title: "A Lyrics Wallpaper You Can Read Across the Room",
    headline: "How to Make a Readable Lyrics Wallpaper on a Mac",
    description:
      "Place synced lyrics on a Mac wallpaper or spare display. Compare six background choices and check contrast, line length and motion from your seat.",
    excerpt:
      "Test the longest verse, the brightest album cover and your actual viewing distance before choosing a lyric style.",
    category: "guides",
    publishedAt,
    keywords: [
      "lyrics wallpaper Mac",
      "synced words on Mac desktop",
      "Apple Music lyrics second display",
      "Spotify desktop lyrics",
    ],
    sections: [
      p(
        "**Open MacWall → Settings → Lyric Stage and turn on Lyrics on the desktop.** Start a song with timed lyrics, move your windows aside and set Background to Pure Black. This gives you a clean starting point for checking the size of the words before you bring your wallpaper back."
      ),
      h2("Find a line worth testing"),
      p(
        "A short chorus can look spectacular at almost any size. A long verse is more revealing. Open **Music Studio → Lyrics** and find a line with several long words followed by a quick change. Listen once while watching it on the desktop. If the active line is late here too, [fix the timing](/blog/spotify-apple-music-lyrics-mac) before changing fonts."
      ),
      p(
        "Now sit where you usually listen. Check whether you can pick out the first word of the upcoming line before the singer finishes the current one. If the end of the verse keeps surprising you, use a style that leaves more of the surrounding text visible."
      ),
      h2("Pick the backdrop for the room"),
      table(
        ["Background", "Where to try it", "What to check"],
        [
          [
            "Clear",
            "Over your usual wallpaper",
            "Does a bright detail fall under the next line?",
          ],
          [
            "Album Colors",
            "A listening desk",
            "Compare a dark record with a pale one.",
          ],
          [
            "Blurred Cover",
            "A screen beside the speakers",
            "Try a cover with a lot of lettering.",
          ],
          [
            "Pure Black",
            "A dim room",
            "Read the upcoming words from your seat.",
          ],
          [
            "Bright Paper",
            "A bright workspace",
            "Check glare on the glass at midday.",
          ],
          [
            "Live Scene",
            "An open second display",
            "Check whether movement competes with fast lines.",
          ],
        ]
      ),
      p(
        "Choose **Clear** over a dark, quiet part of a [wallpaper](/wallpapers). A static photo of a skyline can be easier to read over than waves that turn white every few seconds. If you want the color of the song to fill the room, try **Album Colors** with two contrasting covers before committing."
      ),
      h2("Compare the same verse in two styles"),
      steps(
        "Use **Settings → Lyric Stage → Style → Change in Music Studio** to explore looks. Start with **Scroll**. Check the current line and the dimmer text around it.",
        "Replay that verse with **Headline**. Compare the emphasis on a single phrase with the context you had in Scroll. Keep the one that makes it easier to pick up after looking away.",
        "If you use a second line for romanization or translation, repeat the test with that line visible. Two lines need more room. Try a smaller text size before changing the display scaling for the entire Mac."
      ),
      h2("Reserve a monitor for the words"),
      p(
        "Connect both displays before opening Lyric Stage. Under **Show lyrics on**, leave the screen beside the speakers enabled and turn off the work screen. Keep that second desktop clear of large windows. A [floating lyrics window](/blog/spotify-apple-music-lyrics-mac) can sit over an app, but it draws its own card and ignores the desktop background choice."
      ),
      p(
        "If you write music, test a verse of your own with a [timed LRC file](/blog/create-lrc-file-mac). Before a meeting, check [which displays show the song](/blog/music-display-privacy-mac), especially if the monitor doubles as a presentation screen."
      ),
      ...sourcesBlocks([
        releaseNotes,
        {
          name: "View and enter lyrics in Music on Mac",
          publisher: "Apple Support",
          url: "https://support.apple.com/en-ca/guide/music/musf438ffc97/mac",
          accessed: publishedAt,
        },
      ]),
    ],
    faq: [
      {
        question: "Can I leave my video wallpaper visible behind the words?",
        answer:
          "Yes. Choose Clear in the Background picker and turn off any other music backdrop obscuring the video. Test the brightest part of the loop.",
      },
      {
        question: "Why are there lyrics on the Lock Screen too?",
        answer:
          "The Lock Screen Player has a separate layout. In Settings → Lock Screen, choose Compact to keep a smaller player or Off to hide it.",
      },
    ],
  },
  {
    slug: "music-wallpaper-stuck-mac",
    pathname: "/blog/music-wallpaper-stuck-mac",
    title: "Music Wallpaper Stuck After You Pause on Mac?",
    headline: "How to Get Your Mac Wallpaper Back When Music Stops",
    description:
      "Find out why the last album, record or glow stays on your Mac after a pause. Test each layer and get your usual desktop back between songs.",
    excerpt:
      "A cover that lingers for four seconds and a turntable that stays all evening have different explanations.",
    category: "guides",
    publishedAt,
    keywords: [
      "music wallpaper stuck Mac",
      "album cover stays after pause",
      "restore wallpaper after Spotify",
      "MacWall desktop stage hide",
    ],
    sections: [
      p(
        "**If a record or scene stays on the Mac desktop after you pause, set MacWall → Settings → Desktop Stage → When nothing plays to Hide.** If a large album cover stays instead, wait about four seconds. In MacWall 4.2.1, Artwork Ambience briefly keeps the image visible so a short gap between tracks doesn’t flash your regular wallpaper."
      ),
      h2("Identify the part that stayed"),
      p(
        "Pause the song inside your music app. Turning down the volume leaves the song playing. Check the progress bar in **Music Studio → Now Playing**. If it still advances, compare the title there with the track you paused. A browser or second music app may have taken over."
      ),
      table(
        ["What stayed on screen", "Where to look", "What to change"],
        [
          [
            "A turntable, sleeve or animated scene",
            "Desktop Stage",
            "Set When nothing plays to Hide.",
          ],
          [
            "A large cover over a blur or a wash of color",
            "Artwork Ambience",
            "Wait through the short delay, then switch it off to test.",
          ],
          [
            "A light around the screen",
            "Edge Glow",
            "Check When Nothing Plays separately.",
          ],
          [
            "A card over your document",
            "Lyric Stage",
            "Turn off Floating lyrics window.",
          ],
        ]
      ),
      h2("Run a ten-second pause test"),
      steps(
        "Leave the desktop visible on one display. In MacWall, switch off Artwork Ambience, Edge Glow and desktop lyrics temporarily. Keep your usual wallpaper selected.",
        "Turn on **Desktop Stage → Turntable** and choose **Hide**. Start a track, watch for the record and press pause in the same app. Leave it paused for ten seconds. You should see your normal background again.",
        "Repeat with **Hold Still**. The deck should stay in view with the record at rest. If this looks like the original problem, you’ve found the preference that caused it.",
        "Turn off Desktop Stage, switch on **Artwork Ambience → Album** and repeat the test. Allow the cover a few seconds to clear. Then restore the effects you want, one by one."
      ),
      p(
        "**Keep Moving** provides a third behavior for scenes. A slow animation can continue between tracks even in a silent room. A record platter has its own playback behavior, so use a scene such as Rainfall if you want to compare this option with Hold Still."
      ),
      h2("What if the wrong song returns?"),
      p(
        "Pause every other player and start a recording from a different album. If the cover updates only now, [check the source preference](/blog/music-sources-mac). A switch from Spotify to Music, or from a desktop player to a browser video, can keep a music display active throughout the change."
      ),
      p(
        "If the album disappears and a familiar background is visible but motion has stopped, the music layer has already cleared. Check playback on the underlying wallpaper, including the battery and full-screen settings. If only the [vinyl record](/blog/record-player-wallpaper-mac) stays still during playback, check the Mac’s Reduce Motion preference before resetting any wallpaper settings."
      ),
      ...sourcesBlocks([releaseNotes, motion]),
    ],
    faq: [
      {
        question:
          "Why did the cover change to a moving scene when I hid the lyrics?",
        answer:
          "Desktop lyrics can cover a scene on the same display. Turn off Desktop Stage to see what’s underneath the scene, then check Artwork Ambience.",
      },
      {
        question: "Do I need to reapply my original wallpaper?",
        answer:
          "Normally you can leave it selected. Check which music layer remains visible and switch off that layer first. Reapplying the wallpaper underneath won’t hide an active stage.",
      },
    ],
  },
  {
    slug: "audio-reactive-wallpaper-mac",
    pathname: "/blog/audio-reactive-wallpaper-mac",
    title: "Set Up an Audio-Reactive Wallpaper on Mac",
    headline: "How to Match a Mac Wallpaper to Bass, Beats and Quiet Passages",
    description:
      "Make a Mac desktop scene respond to bass or drums. Compare all 12 MacWall scenes, tune reaction and speed separately, and test a quiet passage.",
    excerpt:
      "Try a bass line, a drum entrance and a quiet break to find out what actually moves a scene.",
    category: "features",
    publishedAt,
    keywords: [
      "audio reactive wallpaper Mac",
      "bass reactive desktop Mac",
      "music sync scenes Mac",
      "live beat wallpaper for Mac",
    ],
    sections: [
      p(
        "**In MacWall, turn on Settings → Desktop Stage, choose Scene and select Ripples.** Play a song with a clear kick drum. In Settings → Permissions, check System Audio Recording if the water moves at a steady pace through every beat. MacWall uses the sound to drive its visual effects."
      ),
      h2("Which scenes follow which sounds?"),
      p(
        "The twelve scenes in MacWall 4.2.1 listen for different parts of a track. If you want to see the difference, find a passage where the bass enters after the drums. Keep the track and the position the same each time you change the scene."
      ),
      table(
        ["Musical input", "Scenes", "Watch for"],
        [
          [
            "Beat",
            "Aurora, Starfield, Rainfall, Fireflies, Vinyl Grooves",
            "Changes in motion or light as the drums enter",
          ],
          ["Bass", "Ink Bloom", "Color spreading under sustained low notes"],
          [
            "Bass and beat",
            "Neon Tide, Vortex, Eclipse, Ripples, Cover Kaleidoscope",
            "The difference between a sharp hit and a low swell",
          ],
          [
            "Spectrum and beat",
            "Spectrum Horizon",
            "Different parts of the horizon moving as the arrangement fills out",
          ],
        ]
      ),
      p(
        "For a song with a sparse acoustic opening, start with Fireflies. For a long low synth note, compare Ink Bloom and Eclipse. For something that uses the actual picture from an album, choose Cover Kaleidoscope or Vinyl Grooves. You can also [put the cover beside a record player](/blog/record-player-wallpaper-mac) without analyzing the beat."
      ),
      h2("Tune one control at a time"),
      steps(
        "Set **Beat sensitivity** in **Music Sources** to **Normal**. Leave **Limit flashing** enabled. Return to Desktop Stage, choose Ripples and move **Scene speed** toward **Calm**.",
        "Play the same short section twice. For the first pass, set **Reaction** to 0%. For the second, raise it to 70%. Watch the rings at the first drum entrance. Those two values are comparison points, so keep the lower setting if you prefer it.",
        "Hold Reaction steady and try **Normal** followed by **Lively** under Scene speed. Listen through a quiet gap. This comparison shows how the scene moves between hits.",
        "If the whole desktop feels too busy, lower Beat sensitivity to **Low**. This setting also affects the other music effects. To change only Desktop Stage, adjust Reaction there."
      ),
      h2("A moving image can still be missing the beat"),
      p(
        "Check **Music Studio → Now Playing** and make sure the Mac is playing the recording locally. A remote speaker can play a song while Spotify on your Mac acts as a controller. Review the [Spotify playback device](/blog/spotify-wallpaper-mac) and try a local song before changing the audio permission."
      ),
      p(
        "If you need a clearer reference, try [Edge Glow in Spectrum mode](/blog/music-visualizer-mac) for one passage. Bars around the edge leave the center available for a document. If the bars react but the scene stays still, check whether the scene is visible on that display, whether Reaction is above zero and whether Reduce Motion is active."
      ),
      ...sourcesBlocks([audio, motion, releaseNotes]),
    ],
    faq: [
      {
        question:
          "Does a regular wallpaper video change tempo when the music changes?",
        answer:
          "The controls here apply to Desktop Stage scenes. To keep an existing video visible, turn off the stage and use a music-driven glow around the edges.",
      },
      {
        question: "Can I have a scene on just my laptop?",
        answer:
          "Choose Built-in Display in Desktop Stage → Displays. Check the display selections for lyrics and Edge Glow separately.",
      },
    ],
  },
  {
    slug: "music-sources-mac",
    pathname: "/blog/music-sources-mac",
    title: "Which Music App Does MacWall Follow?",
    headline:
      "How to Switch MacWall Between Spotify, Apple Music and a Browser",
    description:
      "Choose which player supplies the song, cover and lyrics on your Mac. Test Spotify, Music and a browser separately and fix a source that keeps changing.",
    excerpt:
      "A Mac can have several players open at once. Use one familiar song in each to see which title reaches Music Studio.",
    category: "guides",
    publishedAt,
    keywords: [
      "MacWall music sources",
      "Mac now playing wrong app",
      "switch Spotify Apple Music Mac",
      "browser music lyrics Mac",
    ],
    sections: [
      p(
        "**In MacWall → Settings → Music Sources, enable the players you use.** With both Apple Music and Spotify enabled, choose **When several play** to set a preference. Automatic follows the player macOS shows as playing when both are active. For a browser or Podcasts, use **Other apps**."
      ),
      h2("Look for the source of the title"),
      p(
        "Think of a desk with Music open on a paused album, Spotify playing a playlist and a browser with a video ready to start. Moving a window to the front tells you which app has your keyboard. It doesn’t settle which app supplies the song. Check the title in **Music Studio → Now Playing** after each change."
      ),
      table(
        ["Where the sound starts", "Music Sources switch", "What to check"],
        [
          [
            "Music app on this Mac",
            "Apple Music",
            "Automation for Music and the current song in the library",
          ],
          [
            "Spotify desktop app",
            "Spotify",
            "Automation for Spotify and the active playback device",
          ],
          [
            "A browser, Podcasts or another app",
            "Other apps",
            "The title this app shares with macOS",
          ],
        ]
      ),
      h2("Test the players in isolation"),
      steps(
        "Choose three recordings with different titles. A piano track, a podcast episode and a rock song are easier to distinguish than different mixes of the same single. Keep a note of which app plays each.",
        "Pause the browser and Spotify. Open Music yourself, play the first selection and check Music Studio. MacWall asks running players for information. Turning on Apple Music in Settings won’t open the app for you.",
        "Pause Music and start Spotify locally. Compare the title and artist again. Use the [Spotify setup guide](/blog/spotify-wallpaper-mac) if the Mac is controlling a remote speaker.",
        "Pause both desktop players. Start the browser video or podcast and check the system’s Now Playing controls. If the app supplies only a title, an empty cover or missing lyrics may reflect the details available for that recording."
      ),
      h2("Set a preference for the overlap"),
      p(
        "If Spotify is the soundtrack for your workday and you audition songs in Music, choose **Spotify** under **When several play**. If Music holds your main library, choose **Apple Music**. If you prefer the system’s current selection, use **Automatic**. The picker appears when both source switches are on. It governs the choice between those two players."
      ),
      p(
        "A browser can contain several tabs with audio. Pause a video in one tab before starting another. If you never want browser media on your wallpaper, turn off Other apps. This also removes other sources that rely on the same route, including Podcasts."
      ),
      h2("When the title is right but something else is missing"),
      p(
        "Check **Settings → Permissions** for the individual player. In macOS, Automation is under **Privacy & Security**. A permission for one app doesn’t cover the other. Separate the missing item before changing settings. For a blank sleeve, [check artwork in Music](/blog/apple-music-album-art-mac). For movement that ignores the sound, [check the beat input](/blog/audio-reactive-wallpaper-mac). For a lyric delay on just one recording, compare the album and duration with the version you hear."
      ),
      ...sourcesBlocks([automation, connect, releaseNotes]),
    ],
    faq: [
      {
        question: "Can I keep both apps installed and follow only one?",
        answer:
          "Yes. Leave the source you use enabled and turn off the other player in Music Sources. The switches control what MacWall follows.",
      },
      {
        question: "Why can I pause Spotify but can’t see its upcoming songs?",
        answer:
          "Transport controls and access to a queue are separate capabilities. MacWall’s Lock Screen Playing Next view uses Apple Music. Spotify shows the Full Art layout there.",
      },
    ],
  },
  {
    slug: "music-display-privacy-mac",
    pathname: "/blog/music-display-privacy-mac",
    title: "Hide Music and Lyrics on a Shared Mac Screen",
    headline:
      "How to Hide Song Titles, Covers and Lyrics Before Sharing a Mac Screen",
    description:
      "Check your desktop, menu bar, Notch Hub and Lock Screen before a meeting. Choose where MacWall shows a song and review lyric lookups and listening history.",
    excerpt:
      "A hidden album cover can leave a lyric in the menu bar or a player on the Lock Screen. Check each place before presenting.",
    category: "guides",
    publishedAt,
    keywords: [
      "hide music screen sharing Mac",
      "hide song title Mac",
      "MacWall lyrics privacy",
      "turn off listening history MacWall",
    ],
    sections: [
      p(
        "**Before sharing your Mac display, turn off the MacWall effects that show your song and check the preview in the meeting app.** Closing the Music or Spotify window can leave a cover behind your slides, a lyric in the menu bar or playback controls at the top of the screen."
      ),
      h2("Walk through the places a song appears"),
      table(
        ["Where to look", "MacWall setting", "What to change"],
        [
          [
            "Behind open windows",
            "Artwork Ambience and Desktop Stage",
            "Switch both off to reveal your usual wallpaper.",
          ],
          [
            "Words over the wallpaper",
            "Lyric Stage → Show lyrics on",
            "Deselect the shared monitor when you have two displays.",
          ],
          [
            "Words above a document",
            "Lyric Stage",
            "Turn off Floating lyrics window and Lyric line in the menu bar.",
          ],
          [
            "At the camera cutout or floating pill",
            "Notch Hub",
            "Turn the hub off for the presentation.",
          ],
          [
            "Above the password field",
            "Lock Screen → Lock Screen Player",
            "Choose Off before leaving your desk.",
          ],
        ]
      ),
      p(
        "If you want music controls on your own screen, try the Notch Hub’s **Hide from screen recordings** option and check what your actual sharing app shows. It applies to the hub. It cannot hide the player window itself or the rest of the desktop, and someone in the room can still see your physical display."
      ),
      h2("Rehearse the window change"),
      steps(
        "Play a harmless test track with recognizable artwork. Open your slides, then switch to the document or browser you expect to use during the meeting.",
        "Check the sharing preview with the slides in a window and again when they fill the screen. Minimize that window once. A backdrop can reappear the moment you expose the desktop.",
        "Check the display after connecting the projector. With mirroring, the audience sees the same desktop you see. For separate displays, review [the desktop lyrics selection](/blog/desktop-lyrics-wallpaper-mac) and the [Notch Hub display choice](/blog/macbook-notch-external-monitor).",
        "If you use a break slide, check what happens when the Mac locks. The [Lock Screen player](/blog/mac-lock-screen-music-player) has its own switch. Check the music app’s own notifications separately."
      ),
      h2("Decide what MacWall looks up and keeps"),
      p(
        "Screen visibility, online lyrics and listening history have separate controls. Under **Settings → Lyric Stage → Lyrics source**, choose **Only on this Mac** to use your own saved lyrics, local files and lyrics from Music. Online matching can send the song title, artist, album and length to LRCLIB. The local lyrics setting leaves artwork retrieval separate. For example, Spotify artwork can still come from Spotify’s servers."
      ),
      p(
        "Under **Settings → Music Sources**, review **Keep a listening journal**. The journal is optional and stored on your Mac. Switching off the feature stops new entries. Existing plays remain available in **Music Studio → Journal**, where you can review individual entries. Remember to check what a recap image contains before sharing it."
      ),
      p(
        "Finally, review **Settings → Permissions** if you only want [one player to supply track details](/blog/music-sources-mac). Automation lets MacWall communicate with supported desktop players. System Audio Recording is a different permission for music effects. MacWall analyzes the sound locally for those effects without saving the audio."
      ),
      ...sourcesBlocks([
        {
          name: "Privacy Policy",
          publisher: "MacWall",
          url: "https://macwall.app/legal/privacy",
          accessed: publishedAt,
        },
        audio,
        automation,
        releaseNotes,
      ]),
    ],
    faq: [
      {
        question: "Will pausing a song hide the album from the desktop?",
        answer:
          "That depends on the effect. A scene can remain visible while paused. Disable the backdrop if you need to be sure it won’t return as you switch windows.",
      },
      {
        question: "Can I keep the song playing without a full desktop cover?",
        answer:
          "Yes. Switch off Artwork Ambience and Desktop Stage. Leave the music app playing and choose a smaller display option in the [music wallpaper guide](/blog/music-wallpaper-mac) when you’re ready.",
      },
    ],
  },
]
