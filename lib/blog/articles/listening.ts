import { sourcesBlocks, type PageSource } from "@/lib/content/sources"
import type { BlogArticleInput, ContentBlock } from "@/lib/content/types"

const publishedAt = "2026-12-15"
/** Last checked against the app: MacWall 4.3.2. */
const updatedAt = "2026-12-20"

const releaseNotes: PageSource = {
  name: "MacWall updates and release history",
  publisher: "MacWall",
  url: "https://macwall.app/changelog",
  accessed: updatedAt,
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
      "Compare eight music scenes for the Mac desktop: album covers, spinning records and colors, each with synced lyrics for Spotify and Apple Music.",
    excerpt:
      "Do you want to recognize a record, read the next verse or watch vinyl turn? Each calls for a different scene.",
    category: "guides",
    publishedAt,
    updatedAt: "2026-12-26",
    keywords: [
      "music wallpaper Mac",
      "now playing desktop Mac",
      "album cover wallpaper Mac",
      "lyrics wallpaper Mac",
    ],
    sections: [
      p(
        "**For a Mac wallpaper that changes with the song, open Music in MacWall, pick a scene and a lyric style, and click Show on Desktop.** Play a song in Spotify or Apple Music, and it fills the desktop behind your windows. When the music stops, your own wallpaper comes back."
      ),
      p(
        "The Music page plays a built-in demo song, so you can look at every scene before you choose. A click on a card applies it at once. You need [MacWall](/download) 4.3 or later."
      ),
      h2("Eight scenes, and what each one is for"),
      table(
        ["Scene", "What it does", "Try it when"],
        [
          [
            "Melt",
            "The cover fills one side and melts into its own colors.",
            "You want the art and room for the words.",
          ],
          [
            "Full Cover",
            "The cover fills your whole screen, edge to edge.",
            "The picture is the point.",
          ],
          [
            "Cover",
            "The cover on its own colors, with the words beside it.",
            "You want to recognize a record from your chair.",
          ],
          [
            "Colors",
            "Only the colors of the cover, drifting slowly.",
            "You work in front of it all day.",
          ],
          [
            "Sleeve",
            "The record slides out of its sleeve and spins.",
            "You like a little motion. New Macs start here.",
          ],
          [
            "Turntable",
            "A record player that plays what you play.",
            "You like the mechanics.",
          ],
          [
            "Big Record",
            "One huge record turning at the edge of your screen.",
            "You have a wide display.",
          ],
          [
            "My Wallpaper",
            "Your wallpaper stays. Only the words are added.",
            "You already love your wallpaper.",
          ],
        ]
      ),
      h2("Add the words, or leave them out"),
      p(
        "There are 21 lyric styles: Flow, Drift, Icons, Lens, Big Word, Typewriter, Stars, Vine, Web, Chat, Receipts, Alerts, Map, Neon, Rise, Liquid, Decode, Hop, Glitch, Shine and Split Flap. Every one lights up the words as they are sung. Choose **No Lyrics** if you only want the picture and the song’s name. **Size**, **Font** and **Colors** are at the top of the page, and [a readable lyrics wallpaper](/blog/desktop-lyrics-wallpaper-mac) shows how to test them from your seat."
      ),
      p(
        "If you play from the Music app, [Apple Music album art on your desktop](/blog/apple-music-album-art-mac) compares the cover scenes and shows how to fix missing artwork."
      ),
      h2("Set it up with two songs"),
      p(
        "Pick two songs from different albums, with covers that look nothing alike. A playlist of songs from one album makes it surprisingly hard to tell if the picture is updating."
      ),
      steps(
        "Play your first song in the Music or Spotify app on your Mac. If macOS asks whether MacWall may control the player, allow it: that is how MacWall sees the song.",
        "Open **Music** in MacWall, choose a scene and click **Show on Desktop**. Move a window aside so you can see the desktop.",
        "Skip to the second album. The cover and the colors change. If the wrong song shows, [choose which player MacWall follows](/blog/music-sources-mac).",
        "Pause. The scene holds still for about a minute, in case you come straight back, then [your wallpaper returns](/blog/music-wallpaper-stuck-mac)."
      ),
      h2("Three ways to arrange a desk"),
      p(
        "**For work on one laptop**, try Colors with no lyrics, or keep your wallpaper and use the [Notch Hub player](/blog/spotify-widget-mac) for the title and controls. If a spreadsheet covers the desktop most of the day, a large cover will spend most of its time out of sight."
      ),
      p(
        "**For a listening corner**, use [Turntable or Big Record](/blog/record-player-wallpaper-mac) on a clear display. With two displays, **Settings → Music → More options → Show music on** picks which one gets the song."
      ),
      p(
        "**For a screen across the room**, pair Cover with Big Word or Drift and raise the lyric size. To add light in time with the beat, turn on [Edge Glow](/blog/audio-reactive-wallpaper-mac)."
      ),
      ...sourcesBlocks([releaseNotes, automation]),
    ],
    faq: [
      {
        question: "Does a music wallpaper replace my saved video?",
        answer:
          "No. The scene covers it while music plays, and the video underneath stops decoding. It comes back when the music stops or you click Show on Desktop again to turn it off.",
      },
      {
        question: "Can I try this with a browser player?",
        answer:
          "Yes. Keep Other apps on in Settings → Music. The title, the cover and the timing depend on what that browser sends to macOS.",
      },
    ],
  },
  {
    slug: "spotify-wallpaper-mac",
    pathname: "/blog/spotify-wallpaper-mac",
    title: "Set a Spotify Wallpaper on Mac",
    headline: "How to Make Your Mac Wallpaper Follow Spotify",
    description:
      "Show the current Spotify cover on your Mac desktop. Check the playback device, choose a scene and fix a picture that follows the wrong song.",
    excerpt:
      "A playlist can play through a speaker while your Mac acts as a remote. Check where the song is playing before setting up your background.",
    category: "guides",
    publishedAt,
    updatedAt: "2026-12-26",
    keywords: [
      "Spotify wallpaper Mac",
      "Spotify album art desktop",
      "Spotify Connect wallpaper",
      "Mac now playing background",
    ],
    sections: [
      p(
        "**Play a track in the Spotify desktop app, open Music in MacWall, choose the Cover scene and click Show on Desktop.** Move Spotify to one side. The cover appears behind your windows on a background made from its own colors, with the lyrics beside it when the song has them."
      ),
      h2("Start with Spotify playing on this Mac"),
      p(
        "Spotify Connect lets you control a song from one device while another device plays it. You could choose a track on your Mac, hear it on a speaker in the kitchen and see a progress bar moving on both. That tells you the remote works. Your Mac may still have no local audio for a beat effect to follow."
      ),
      p(
        "For the first test, open the device picker in Spotify and select the Mac you are using. Pause other music and close any browser tab that is also playing Spotify. Keep the desktop app open. Once the picture works locally, try your usual speaker arrangement and compare."
      ),
      h2("Connect the player to the desktop"),
      steps(
        "Start a song you recognize. Queue a second song from another record so you can test a visible change.",
        "Open [MacWall](/download), go to **Settings → Music** and check that **Spotify** is on. If macOS asks for Automation access, review the request for Spotify. MacWall reads the song and its position, and sends the controls you press.",
        "Click the MacWall icon in the menu bar. Compare the artist and the song with Spotify. If Music is also playing, choose **Spotify** under **When several play** in **Settings → Music**.",
        "Open **Music** in MacWall, choose **Cover** under Scenes and click **Show on Desktop**. For a cover without words, choose **No Lyrics**.",
        "Skip to the next record and watch the cover change. Then try **Full Cover** for the art edge to edge, **Melt** for art that fades into its colors, or **Colors** for a background without a picture of the sleeve."
      ),
      h2("What if you use the Spotify web player?"),
      p(
        "Keep **Other apps** on in **Settings → Music** for a browser session. What reaches MacWall depends on what macOS can see from that tab. Open the system’s Now Playing controls and compare the title there before changing the Spotify desktop permission. The two routes are independent. The [music source guide](/blog/music-sources-mac) explains how to isolate them."
      ),
      h2("Separate the cover from the beat"),
      p(
        "If the cover changes between albums, you have already proved that the desktop is receiving track information. The scenes follow the song, not the sound. For light that rises with the beat, turn on **Edge Glow** on the Music page and allow System Audio Recording when macOS asks. The [beat walkthrough](/blog/audio-reactive-wallpaper-mac) has a short test with local playback."
      ),
      p(
        "If the cover is right but you keep bringing Spotify forward to skip songs, keep the wallpaper and add [compact playback controls](/blog/spotify-widget-mac). When the point is to sing along, [floating lyrics](/blog/spotify-apple-music-lyrics-mac) stay in sight even when another window covers the art. For the same setup with the Music app, see [Apple Music album art as a wallpaper](/blog/apple-music-album-art-mac)."
      ),
      ...sourcesBlocks([connect, automation, releaseNotes]),
    ],
    faq: [
      {
        question: "Can I use the cover from a Spotify playlist?",
        answer:
          "MacWall follows the track. The custom picture you chose for a playlist can differ from the artwork attached to each recording.",
      },
      {
        question: "Will changing my wallpaper edit Spotify?",
        answer:
          "No. The scene only changes how MacWall shows a track. Your Spotify playlists and artwork stay as they are.",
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
    updatedAt: "2026-12-26",
    keywords: [
      "Apple Music wallpaper Mac",
      "album artwork desktop",
      "Apple Music cover art missing",
      "album colors wallpaper",
    ],
    sections: [
      p(
        "**To see the current Apple Music cover as a Mac wallpaper, play a track in Music, open the Music page in MacWall, choose the Cover scene and click Show on Desktop.** You’ll see the cover over a background made from its own colors. It changes by itself as your queue moves between records. The scene needs [MacWall](/download) with the 24-hour trial or Pro."
      ),
      h2("Check which picture belongs to the song"),
      p(
        "Open a playlist with a custom image at the top. Pick one track and compare what you see beside the playback controls with that playlist image. Now skip to a song from another album. The picture beside the controls is the useful reference for your desktop. A playlist can have its own photo while every song in it has different artwork."
      ),
      p(
        "In MacWall, check that **Apple Music** is on in **Settings → Music**. Then click the MacWall icon in the menu bar and compare the song there with the one in Music. If the artist is different, pause your other players and [check which source MacWall follows](/blog/music-sources-mac)."
      ),
      h2("Choose a treatment for the artwork"),
      table(
        ["Scene", "What fills the screen", "Works well for"],
        [
          [
            "Cover",
            "The sharp cover on its own colors",
            "Reading the sleeve from a desk",
          ],
          [
            "Full Cover",
            "The cover, edge to edge",
            "A spare monitor across the room",
          ],
          [
            "Melt",
            "The cover on one side, melting into its colors",
            "Art on one half, words on the other",
          ],
          [
            "Colors",
            "Only the colors, drifting slowly",
            "A background behind documents",
          ],
        ]
      ),
      p(
        "Try **Colors** on two records with very different sleeves, then switch to **Cover** on the same two. **No Lyrics** leaves only the picture and the song’s name. To display the cover beside a spinning disc instead, try the [Sleeve scene](/blog/record-player-wallpaper-mac). All eight scenes are in the [music wallpaper guide](/blog/music-wallpaper-mac), and Spotify has [its own setup steps](/blog/spotify-wallpaper-mac)."
      ),
      h2("Repair missing artwork on a local music file"),
      p(
        "If a song from your own library has a blank picture inside Music, start there. Check one file first so you can verify the result before editing a group of songs. Keep a copy of artwork you want to preserve."
      ),
      steps(
        "In Music, choose **Songs** in the sidebar. Select the exact recording, then choose **Song → Get Info → Artwork**.",
        "Use **Add Artwork** to choose a picture you own. A square JPEG or PNG is a practical starting point. Apple says WAV files need conversion before you can embed artwork.",
        "Play another song, then return to the edited one. Check Music first and the desktop second. If only the desktop is stale, clear **Lyrics and covers** in **Settings → Storage & Reset → Caches** and play the song again. MacWall looks the cover up again, and your own lyrics stay."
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
        question: "Can I use just the cover colors without the cover?",
        answer:
          "Yes. Choose the Colors scene. With No Lyrics, only the colors and the song’s name stay on screen. Check every display if you plan to share your screen.",
      },
      {
        question:
          "Why does the background stay the same when the song changes?",
        answer:
          "Two tracks on the same album often share their artwork. Compare songs from different records. If it still doesn’t change, check that MacWall shows the new title in its menu bar window.",
      },
    ],
  },
  {
    slug: "record-player-wallpaper-mac",
    pathname: "/blog/record-player-wallpaper-mac",
    title: "Record Player Wallpaper for Mac",
    headline: "How to Put a Spinning Vinyl Record on Your Mac Desktop",
    description:
      "Set up a turntable wallpaper for Spotify or Apple Music. Compare the Sleeve, Turntable and Big Record scenes, and see what happens when you pause.",
    excerpt:
      "A sleeve that opens when you press play, a deck with a moving arm, and one huge record at the edge of the screen.",
    category: "features",
    publishedAt,
    updatedAt,
    keywords: [
      "record player wallpaper Mac",
      "spinning vinyl desktop",
      "turntable Spotify Mac",
      "vinyl Apple Music wallpaper",
    ],
    sections: [
      p(
        "**Open Music in MacWall, choose the Turntable scene and click Show on Desktop.** Play a song in Music or Spotify. The arm comes down, and a record with the cover on its label turns on the deck, with the title and artist underneath."
      ),
      p(
        "A video of a turntable can look convincing until you pause a song. The needle retraces the same path each time the video loops. MacWall draws the record from the current track and its play state. You can check the difference by pausing half a verse, resuming, then changing albums."
      ),
      h2("Three ways to put vinyl on the desktop"),
      table(
        ["Scene", "What you see", "Try it when"],
        [
          [
            "Sleeve",
            "A large cover with a record that slides out of it and spins",
            "You collect albums for their cover designs. New Macs start here.",
          ],
          [
            "Turntable",
            "A record player that plays what you play, arm and all",
            "You like the mechanics of a record player.",
          ],
          [
            "Big Record",
            "One huge record turning at the edge of your screen",
            "You have a wide display and want the lyrics beside it.",
          ],
        ]
      ),
      h2("Try a play, pause and skip test"),
      steps(
        "Choose a record with an asymmetric picture, such as a diagonal stripe or a bright spot near one corner. It makes the rotation easier to see than a plain black label.",
        "Play the track. The record turns at 33⅓ rpm, like an LP. The light on the vinyl stays in place while the label goes around.",
        "Pause. The record stops where it is, and the arm lifts away. Resume within a minute and it carries on. Leave it longer and [your wallpaper comes back](/blog/music-wallpaper-stuck-mac).",
        "Skip to a different album. In Sleeve, the record slides back in, the sleeve turns over and the next one comes out."
      ),
      p(
        "That steady rotation is intentional. A fast dance track and a quiet piano piece both turn at the same speed. For something that follows the sound, turn on [Edge Glow](/blog/audio-reactive-wallpaper-mac) next to it: light runs around the screen and is brightest on the beat."
      ),
      h2("Add the words"),
      p(
        "Each of the three scenes keeps room for lyrics. Pick a style under All Styles on the Music page, or **No Lyrics** for the record alone. New Macs start with Drift, whose words land one by one while the view follows them. If the line is early or late, [fix the timing](/blog/spotify-apple-music-lyrics-mac) once and MacWall remembers it for that song."
      ),
      h2("Arrange it around the rest of the desk"),
      p(
        "For a dedicated listening screen, keep the laptop free for work: with two displays, choose where the song shows in **Settings → Music → More options → Show music on**. The scene sits behind your windows and desktop icons, so it disappears when a window fills the screen."
      ),
      p(
        "Want the cover without the vinyl? See [album art as a wallpaper](/blog/apple-music-album-art-mac). If the sleeve updates but the record stays still, check whether Reduce Motion is on in System Settings. MacWall respects it, so the record rests and the cover stays."
      ),
      ...sourcesBlocks([releaseNotes, motion]),
    ],
    faq: [
      {
        question: "Do I need to make a video of my album cover?",
        answer:
          "No. The record scenes use the artwork of the current track. There is no movie file to export or import.",
      },
      {
        question: "What if I want my normal background between records?",
        answer:
          "You get it back by itself about a minute after you pause. To see it at once, click Show Wallpaper in MacWall’s menu bar window, or turn off Show on Desktop on the Music page.",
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
    updatedAt,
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
        "Play music on your Mac. Open MacWall and check that **Spotify** is on in **Settings → Music**.",
        "Open **Settings → Notch Hub** and turn it on. On a screen without a camera cutout, choose **Floating pill** or **Notch** under **Displays without a notch**. Use the [external monitor setup](/blog/macbook-notch-external-monitor) to pick the display.",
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
          "No. A floating pill, or a drawn notch, can appear at the top of a regular monitor. Choose one under Displays without a notch in Settings → Notch Hub.",
      },
      {
        question: "Can I use the hub with Apple Music too?",
        answer:
          "Yes. Turn on Apple Music in Settings → Music. When both desktop players are enabled, When several play sets the preference for simultaneous playback.",
      },
    ],
  },
  {
    slug: "desktop-lyrics-wallpaper-mac",
    pathname: "/blog/desktop-lyrics-wallpaper-mac",
    title: "A Lyrics Wallpaper You Can Read Across the Room",
    headline: "How to Make a Readable Lyrics Wallpaper on a Mac",
    description:
      "Place synced lyrics on a Mac wallpaper or spare display. Compare lyric styles and scenes, then check size, contrast and motion from your seat.",
    excerpt:
      "Test the longest verse, the brightest album cover and your actual viewing distance before choosing a lyric style.",
    category: "guides",
    publishedAt,
    updatedAt,
    keywords: [
      "lyrics wallpaper Mac",
      "synced words on Mac desktop",
      "Apple Music lyrics second display",
      "Spotify desktop lyrics",
    ],
    sections: [
      p(
        "**Open Music in MacWall, choose a lyric style, choose the My Wallpaper scene and click Show on Desktop.** Start a song with timed lyrics and move your windows aside. Your wallpaper stays, and the words appear over it as they are sung. This is the plainest setup, so it is the best one to test size and contrast with."
      ),
      h2("Find a line worth testing"),
      p(
        "A short chorus can look spectacular at almost any size. A long verse is more revealing. Find a line with several long words followed by a quick change, and listen once while watching it on the desktop. If the line is late, [fix the timing](/blog/spotify-apple-music-lyrics-mac) before changing fonts. To see all the words of a song at once, choose **Read Lyrics** in the **…** menu on the Music page."
      ),
      p(
        "Now sit where you usually listen. Check whether you can pick out the first word of the upcoming line before the singer finishes the current one. If the end of the verse keeps surprising you, use a style that leaves more of the surrounding text visible."
      ),
      h2("Pick a style by how you read"),
      table(
        ["Style", "How the words arrive", "Good for"],
        [
          [
            "Flow",
            "Lines glide up one by one, each word filling as it is sung.",
            "Reading along with the next lines in view",
          ],
          [
            "Big Word",
            "One word at a time, as large as the space allows.",
            "The far side of a room",
          ],
          [
            "Drift",
            "Words land one by one on a wall, and the view follows them.",
            "A large display",
          ],
          [
            "Typewriter",
            "Each line is typed letter by letter as it is sung.",
            "Slow songs",
          ],
          [
            "Chat",
            "The song as a conversation, in bubbles.",
            "Duets and fast verses",
          ],
        ]
      ),
      p(
        "Those are five of 13. The others are Icons, Lens, Stars, Vine, Web, Receipts, Alerts and Map. The demo at the top of the Music page plays each one the moment you click it."
      ),
      h2("Pick the backdrop for the room"),
      p(
        "**My Wallpaper** works best over a dark, quiet part of a [wallpaper](/wallpapers). A still skyline can be easier to read over than waves that turn white every few seconds. **Colors** puts the words on the cover’s own colors, which keeps them readable on any wallpaper. **Cover** and **Melt** give one side to the art and the other to the words."
      ),
      h2("Compare the same verse twice"),
      steps(
        "Choose **Flow** and play the verse. Look at the sung line and the dimmer text around it.",
        "Click **Size** at the top of the page and raise it until you can read the line from your chair. Then try another **Font**.",
        "Replay the verse with **Big Word**. Keep the one that makes it easier to pick up after looking away.",
        "Under **Colors**, leave **Match the Cover** on, or turn it off to choose your own colors for the text, the sung words and the other lines.",
        "If you use **Under each line** for romanization or translation, test with it on. Two lines need more room."
      ),
      h2("Reserve a monitor for the words"),
      p(
        "Connect both displays, then open **Settings → Music → More options**. Under **Show music on**, leave the screen beside the speakers on and turn off the work screen. Keep that second desktop clear of large windows. A [floating lyrics window](/blog/spotify-apple-music-lyrics-mac) can sit over an app, but it draws its own card."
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
          "Yes. Choose the My Wallpaper scene. Only the words are added. Test the brightest part of the loop.",
      },
      {
        question: "Can the lyrics show on the Lock Screen too?",
        answer:
          "Yes. Click the lock button on the Music page. The same scene and style then show on the Lock Screen while a song plays. It is off until you turn it on.",
      },
    ],
  },
  {
    slug: "music-wallpaper-stuck-mac",
    pathname: "/blog/music-wallpaper-stuck-mac",
    title: "Music Wallpaper Stuck After You Pause on Mac?",
    headline: "How to Get Your Mac Wallpaper Back When Music Stops",
    description:
      "Find out why the last album or record stays on your Mac desktop after a pause, get your usual wallpaper back at once and stop it from returning.",
    excerpt:
      "A cover that lingers for a minute is doing its job. One that stays all evening has a different explanation.",
    category: "guides",
    publishedAt,
    updatedAt,
    keywords: [
      "music wallpaper stuck Mac",
      "album cover stays after pause",
      "restore wallpaper after Spotify",
      "turn off music wallpaper Mac",
    ],
    sections: [
      p(
        "**Wait a minute. When you pause a song, MacWall holds the scene still for about 60 seconds in case you come straight back, then your wallpaper returns by itself.** To get it back at once, click the MacWall icon in the menu bar and choose **Show Wallpaper**."
      ),
      p(
        "The pause is there so a phone call or a short break between songs doesn’t flash your wallpaper and take it away again. There is no setting for it. If the picture is still there after a couple of minutes, something is still playing or a different window is in front of you."
      ),
      h2("Check that the song really stopped"),
      p(
        "Pause the song inside your music app. Turning down the volume leaves it playing. Then click the MacWall icon in the menu bar. If the song’s progress bar still moves, compare the title with the track you paused. A browser tab, a podcast or a second music app may have taken over."
      ),
      h2("Identify the part that stayed"),
      table(
        ["What stayed on screen", "What it is", "What to do"],
        [
          [
            "A cover, a record or a wash of color",
            "The music scene",
            "Click **Show on Desktop** on the Music page to turn it off.",
          ],
          [
            "A light around the screen",
            "Edge Glow",
            "Turn off **Edge Glow** on the Music page. It normally goes when the music stops.",
          ],
          [
            "A small card over your document",
            "The floating lyrics window",
            "Turn off **Floating lyrics window** in **Settings → Music**.",
          ],
          [
            "A player at the top of the screen",
            "The Notch Hub",
            "It stays on purpose, with Play ready for the app you used last.",
          ],
        ]
      ),
      h2("Run a two-minute pause test"),
      steps(
        "Leave the desktop visible on one display. Start a track and watch the scene appear.",
        "Press pause in the same app. The record stops, or the cover rests.",
        "Wait. After about a minute your own wallpaper should come back, still or moving, as you left it.",
        "If it doesn’t, quit every other app that can play sound, including browser tabs, and repeat the test."
      ),
      h2("What if the wrong song returns?"),
      p(
        "Pause every other player and start a recording from a different album. If the cover updates only now, [check the source preference](/blog/music-sources-mac). A switch from Spotify to Music, or from a desktop player to a browser video, can keep a music scene on the desktop throughout the change. Turning off **Other apps** in **Settings → Music** keeps browser videos out of it."
      ),
      h2("If your wallpaper is back but doesn’t move"),
      p(
        "Then the music is already gone, and the wallpaper itself is paused. Press Play in the menu bar window. If it pauses again, a rule is holding it: check **Settings → Battery** and the [frozen wallpaper checks](/blog/live-wallpaper-freezing-mac). If only the [vinyl record](/blog/record-player-wallpaper-mac) stays still while a song plays, check the Mac’s Reduce Motion preference."
      ),
      ...sourcesBlocks([releaseNotes, motion]),
    ],
    faq: [
      {
        question: "Can I make my wallpaper come back faster?",
        answer:
          "There is no setting for the delay. Click Show Wallpaper in MacWall’s menu bar window, or the music button in the player bar, and the scene goes at once.",
      },
      {
        question: "Do I need to set my wallpaper again?",
        answer:
          "No. It stays selected under the music and comes back by itself. While a scene covers it, the video underneath stops decoding.",
      },
    ],
  },
  {
    slug: "audio-reactive-wallpaper-mac",
    pathname: "/blog/audio-reactive-wallpaper-mac",
    title: "Set Up an Audio-Reactive Wallpaper on Mac",
    headline:
      "How to Make Your Mac Desktop React to Bass, Beats and Quiet Passages",
    description:
      "Make light run around your Mac screen on the beat of Spotify or Apple Music. Compare four Edge Glow looks, tune the reaction and fix a missing beat.",
    excerpt:
      "Try a drum entrance and a quiet break to find out what actually moves the light.",
    category: "features",
    publishedAt,
    updatedAt: "2026-12-26",
    keywords: [
      "audio reactive wallpaper Mac",
      "bass reactive desktop Mac",
      "beat reactive light Mac",
      "live beat wallpaper for Mac",
    ],
    sections: [
      p(
        "**Open Music in MacWall and turn on Edge Glow. The light around your screen reacts to the sound; the wallpaper video does not.** Play a song with a clear kick drum and allow System Audio Recording when macOS asks. A band of light in the cover’s colors runs around your screen. It rises as the beat comes and is brightest the moment you hear it."
      ),
      p(
        "The wallpaper behind the light can be anything: your usual video, a still picture, or a [music scene with lyrics](/blog/music-wallpaper-mac). The scenes follow the song, the cover and the words, not the drums. This guide uses [MacWall](/download) 4.3.2 or later."
      ),
      h2("Choose one of four looks"),
      p(
        "Click **Glow** at the top of the Music page. The four tiles change what the light draws:"
      ),
      table(
        ["Look", "What you see", "Best with"],
        [
          [
            "Glow",
            "A band of light that runs around your screen",
            "Almost anything. New Macs start here.",
          ],
          [
            "Comet",
            "Bright heads that travel around the screen with fading tails",
            "Electronic music on a dark wallpaper",
          ],
          [
            "Spectrum",
            "The music’s frequencies as bars rising from the edges",
            "Hearing and seeing the difference between bass and treble",
          ],
          [
            "Aurora",
            "Curtains of color drifting along the edges",
            "Slow songs and a dim room",
          ],
        ]
      ),
      h2("Tune one control at a time"),
      steps(
        "Pick a passage where the drums come in after a quiet opening. Play the same twenty seconds each time you change something.",
        "Move **Thickness** until you notice the light without looking at it.",
        "Choose **Over Everything** to keep the light in front of your apps, or **Desktop Only** to keep it behind your windows.",
        "Open **Settings → Music → More options** and compare **Beat sensitivity** at Low, Normal and High. It sets how strongly the light moves with the music.",
        "Leave **Limit flashing** on. It keeps flashes to three a second at most, which matters if flashing light affects anyone watching."
      ),
      h2("The light moves, but not on the beat"),
      p(
        "The song’s title and its sound reach MacWall through two different permissions. If the colors change with every cover but the light drifts through a drum break, the sound is missing. Open **Settings → Privacy & Permissions** in MacWall and check **System Audio Recording**. Nothing is recorded or kept, and the screen is never captured."
      ),
      p(
        "Then check where the song plays. A remote speaker can play a track while Spotify on your Mac acts as a controller, and your Mac never hears it. Review the [Spotify playback device](/blog/spotify-wallpaper-mac) and try again with the song on this Mac."
      ),
      p(
        "It follows the beat on speakers and on Bluetooth headphones. If Reduce Motion is on in System Settings, the light stays calm on purpose."
      ),
      h2("Where the light shows"),
      p(
        "Edge Glow follows the notch on a MacBook and shows only while music plays. If you turned on [music on the Lock Screen](/blog/mac-lock-screen-music-player), it runs around the edges there too. The middle of the screen stays free for a document, or for [floating lyrics](/blog/spotify-apple-music-lyrics-mac)."
      ),
      ...sourcesBlocks([audio, motion, releaseNotes]),
    ],
    faq: [
      {
        question: "Does a wallpaper video change tempo when the music changes?",
        answer:
          "No. A video wallpaper plays at the speed you set for it. Edge Glow adds light around it that follows the beat, and the video stays visible.",
      },
      {
        question: "Can the whole desktop move with the bass?",
        answer:
          "No. MacWall’s music scenes show the cover, the record and the lyrics of the song. The light around the screen is the part that reacts to the sound.",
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
      "A Mac can have several players open at once. Use one familiar song in each to see which title reaches MacWall.",
    category: "guides",
    publishedAt,
    updatedAt,
    keywords: [
      "MacWall music sources",
      "Mac now playing wrong app",
      "switch Spotify Apple Music Mac",
      "browser music lyrics Mac",
    ],
    sections: [
      p(
        "**In MacWall → Settings → Music, turn on the players you use.** With both Apple Music and Spotify on, choose **When several play** to set a preference. Automatic follows the player macOS shows as playing when both are active. For a browser or Podcasts, use **Other apps**."
      ),
      h2("Look for the source of the title"),
      p(
        "Think of a desk with Music open on a paused album, Spotify playing a playlist and a browser with a video ready to start. Moving a window to the front tells you which app has your keyboard. It doesn’t settle which app supplies the song. Click the MacWall icon in the menu bar after each change: the song it shows is the one every scene, lyric and light follows."
      ),
      p(
        "The Music page itself always plays a demo song, so don’t judge by its picture. The small pill with a player’s name at the top of the page opens **Music Sources**, a list of what MacWall can see from each app, and why not when it can’t."
      ),
      table(
        [
          "Where the sound starts",
          "Switch in Settings → Music",
          "What to check",
        ],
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
        "Pause the browser and Spotify. Open Music yourself, play the first selection and check MacWall’s menu bar window. MacWall asks running players for information. It never opens a music app for you.",
        "Pause Music and start Spotify locally. Compare the title and artist again. Use the [Spotify setup guide](/blog/spotify-wallpaper-mac) if the Mac is controlling a remote speaker.",
        "Pause both desktop players. Start the browser video or podcast and check the system’s Now Playing controls. If the app supplies only a title, an empty cover or missing lyrics may reflect the details available for that recording."
      ),
      h2("Set a preference for the overlap"),
      p(
        "If Spotify is the soundtrack for your workday and you audition songs in Music, choose **Spotify** under **When several play**. If Music holds your main library, choose **Apple Music**. If you prefer the system’s current selection, use **Automatic**. The picker appears when both source switches are on. It governs the choice between those two players."
      ),
      p(
        "A browser can contain several tabs with audio. Pause a video in one tab before starting another. If you never want browser media on your desktop, turn off Other apps. This also removes other sources that rely on the same route, including Podcasts."
      ),
      h2("When the title is right but something else is missing"),
      p(
        "Check **Settings → Privacy & Permissions** for the individual player. In macOS, Automation is under **Privacy & Security**. A permission for one app doesn’t cover the other. Separate the missing item before changing settings. For a blank sleeve, [check artwork in Music](/blog/apple-music-album-art-mac). For light that ignores the sound, [check the beat input](/blog/audio-reactive-wallpaper-mac). For a lyric delay on just one recording, compare the album and duration with the version you hear."
      ),
      ...sourcesBlocks([automation, connect, releaseNotes]),
    ],
    faq: [
      {
        question: "Can I keep both apps installed and follow only one?",
        answer:
          "Yes. Leave the source you use on and turn off the other player in Settings → Music. The switches control what MacWall follows.",
      },
      {
        question: "Why does a podcast or a video show up as my song?",
        answer:
          "Other apps is on, and that app tells macOS what it plays. Pause it, or turn Other apps off if you only want Spotify and Apple Music.",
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
      "A hidden album cover can leave a lyric in the menu bar or a song on the Lock Screen. Check each place before presenting.",
    category: "guides",
    publishedAt,
    updatedAt: "2026-12-26",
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
            "Music → Show on Desktop",
            "Turn it off to reveal your usual wallpaper.",
          ],
          [
            "On a second display",
            "Settings → Music → More options → Show music on",
            "Turn off the shared monitor and keep your own.",
          ],
          [
            "Words above a document",
            "Settings → Music",
            "Turn off Floating lyrics window and Lyric line in the menu bar.",
          ],
          [
            "At the camera cutout or floating pill",
            "Settings → Notch Hub",
            "Turn the hub off for the presentation.",
          ],
          [
            "On the Lock Screen, behind the clock",
            "Settings → Lock Screen → Music on the Lock Screen",
            "Turn it off before leaving your desk. The song and its words can be read without unlocking.",
          ],
        ]
      ),
      p(
        "If you want music controls on your own screen, try the Notch Hub’s **Hide from screen recordings** option and check what your actual sharing app shows. It applies to the hub. It cannot hide the player window itself or the rest of the desktop, and someone in the room can still see your physical display."
      ),
      h2("Rehearse the window change"),
      steps(
        "Play a harmless test track with recognizable artwork. Open your slides, then switch to the document or browser you expect to use during the meeting.",
        "Check the sharing preview with the slides in a window and again when they fill the screen. Minimize that window once. The song’s cover can be right behind it.",
        "Check the display after connecting the projector. With mirroring, the audience sees the same desktop you see. For separate displays, review [the desktop lyrics selection](/blog/desktop-lyrics-wallpaper-mac) and the [Notch Hub display choice](/blog/macbook-notch-external-monitor).",
        "If you use a break slide, check what happens when the Mac locks. [Music on the Lock Screen](/blog/mac-lock-screen-music-player) has its own switch, and it is off unless you turned it on. Check the music app’s own notifications separately."
      ),
      h2("Decide what MacWall looks up and keeps"),
      p(
        "Screen visibility, online lyrics and listening history have separate controls. Under **Settings → Music → More options → Where lyrics come from**, choose **Only on this Mac** to use your own saved lyrics, local files and lyrics from Music. Online matching can send the song title, artist, album and length to LRCLIB. The local lyrics setting leaves artwork retrieval separate. For example, Spotify artwork can still come from Spotify’s servers."
      ),
      p(
        "In the same place, review **Keep a listening journal**. The journal is optional and stored on your Mac. Switching off the feature stops new entries. Earlier plays stay in **Listening Journal**, in the **…** menu on the Music page, where you can remove single entries or clear them all. Check what a recap picture contains before sharing it."
      ),
      p(
        "Finally, review **Settings → Privacy & Permissions** if you only want [one player to supply track details](/blog/music-sources-mac). Automation lets MacWall communicate with supported desktop players. System Audio Recording is a different permission, for light that follows the beat. MacWall analyzes the sound on your Mac without saving it. The same page has **Share anonymous usage data**, which you can turn off."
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
          "Not at once. The scene stays for about a minute after a pause. Turn off Show on Desktop if you need to be sure it won’t show as you switch windows.",
      },
      {
        question: "Can I keep the song playing without a full desktop cover?",
        answer:
          "Yes. Turn off Show on Desktop and leave the music app playing. The menu bar window and the Notch Hub still control the song. The [music wallpaper guide](/blog/music-wallpaper-mac) has quieter scenes for later.",
      },
    ],
  },
]
