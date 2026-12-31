import { seoPageToMarkdown } from "@/lib/ai/markdown"
import { TAX_SENTENCE } from "@/lib/pricing/checkout-facts"
import type { ContentBlock, SeoContentPage } from "@/lib/content/types"
import {
  macwall,
  macwallBatteryPolicy,
  macwallCatalog,
  macwallImportFormatsLabel,
  macwallMinimumMacOSVersion,
  macwallPlaybackModes,
  macwallSupportedMacOS,
  macwallTrial,
} from "@/lib/macwall-site"
import { LICENSE_MAX_MACS, LICENSE_MIN_MACS } from "@/lib/ai/price-facts"
import {
  formatPriceCents,
  proPriceFor,
  saleLastDay,
  type SaleAwarePrice,
} from "@/lib/pricing/sale-aware-price"

/**
 * The FAQ answers, all on the /faq hub: each one is a section with the slug as
 * its element id, so `/faq#{slug}` links straight to it (the old one-page-per-
 * answer URLs `/faq/{slug}` redirect there, see next.config.mjs).
 *
 * Each answer leads with a 40 to 60 word direct answer (plain text: it is the
 * lead paragraph and the FAQPage answer), then details and links into the
 * docs. Product facts come from the constants in lib/macwall-site.ts, checked
 * against the shipped app (4.3.2); prices come from the sale-aware helper and
 * are computed when the page renders. A question whose answer is a whole docs
 * page (uninstalling, for one) links to that page instead of getting its own.
 */

export const FAQ_HUB_PATH = "/faq" as const

export type FaqTopic = "price" | "performance" | "wallpapers" | "compatibility"

export const FAQ_TOPIC_LABELS: Record<FaqTopic, string> = {
  price: "Price and licenses",
  performance: "Battery and performance",
  wallpapers: "Wallpapers, sound and the Lock Screen",
  compatibility: "Compatibility and safety",
}

export const FAQ_TOPIC_ORDER: readonly FaqTopic[] = [
  "price",
  "performance",
  "wallpapers",
  "compatibility",
] as const

/** A page that answers the question in more depth. Root-relative href. */
export type FaqLink = { href: string; label: string; description: string }

export type FaqAnswer = {
  slug: string
  pathname: string
  topic: FaqTopic
  /** The H1 and the FAQPage question. */
  question: string
  /** Short label for the breadcrumb. */
  navLabel: string
  /** `<title>` before the brand suffix. */
  title: string
  /**
   * 110 to 160 characters for the meta description, the hub list and
   * llms.txt. Never a price: the llms.txt index is built once per isolate.
   */
  description: string
  /** The direct answer: 40 to 60 words of plain text, no Markdown. */
  answer: string
  details: ContentBlock[]
  docLinks: FaqLink[]
  keywords: string[]
  /** True when the answer or details state a MacWall price. */
  quotesPrice: boolean
  /** YYYY-MM-DD. */
  publishedAt: string
  /** YYYY-MM-DD: the day this answer's text last changed. */
  updatedAt: string
}

/** `/faq#{slug}`: where an answer lives on the hub. */
export function faqAnswerPath(slug: string): string {
  return `${FAQ_HUB_PATH}#${slug}`
}

const name = macwall.name
const minMacs = LICENSE_MIN_MACS
const maxMacs = LICENSE_MAX_MACS
const refundDays = macwall.refundWindowDays
const supportEmail = macwall.supportEmail
const supportLink = `[${supportEmail}](mailto:${supportEmail})`
const power = macwallBatteryPolicy
const systemPlayback = macwallPlaybackModes.systemWallpaper
const appPlayback = macwallPlaybackModes.app
const playbackPath = macwallPlaybackModes.settingsPath
/** "The MacWall process uses 0% CPU after you quit; macOS still decodes the video." */
const systemPlaybackCpu = `${systemPlayback.cpu.charAt(0).toUpperCase()}${systemPlayback.cpu.slice(1)}`

/** "the Black Friday sale", "the Summer Sale". */
function saleName(label: string): string {
  return /\bsale$/i.test(label) ? `the ${label}` : `the ${label} sale`
}

/** "Dec 1, 2026": the banner's end date with its year. */
function saleEndsText(price: SaleAwarePrice): string | null {
  if (!price.endsAt || !price.endsLabel) return null
  return `${price.endsLabel}, ${saleLastDay(price.endsAt).slice(0, 4)}`
}

/** The answer's closing sentence on what Pro costs today. */
function proCostSentence(price: SaleAwarePrice): string {
  const current = formatPriceCents(price.currentCents)
  const ends = saleEndsText(price)
  if (price.saleCents === null || !price.label || !ends) {
    return `It costs ${current}.`
  }
  return `It costs ${current} in ${saleName(price.label)}, ${price.percentOff}% off until ${ends}.`
}

/** "These are Black Friday prices, 30% off until Dec 1, 2026. " while a sale runs. */
function salePricesNote(price: SaleAwarePrice): string {
  const ends = saleEndsText(price)
  if (price.saleCents === null || !price.label || !ends) return ""
  return `These are ${price.label} prices, ${price.percentOff}% off until ${ends}. `
}

const PUBLISHED = "2026-11-06"
/** Pricing by number of Macs, Unlink and lost keys, as the 4.2 app has them. */
const LICENSE_FACTS_UPDATED = "2026-12-12"
/** Checked against the 4.5.0 app: Intel Lock Screen, pauses, music, safety. */
const APP_FACTS_UPDATED = "2026-12-26"

function buildFaqAnswers(now: number): FaqAnswer[] {
  const pro = proPriceFor("default", now)
  // Only the starting price is quoted; bigger licenses are priced on /pricing.
  const startLine = `Pro starts at **${formatPriceCents(pro.currentCents)} for ${minMacs} Macs**, and one license goes up to ${maxMacs} Macs.`
  const saleNote = salePricesNote(pro)

  const entries: Omit<FaqAnswer, "pathname">[] = [
    {
      slug: "is-macwall-free",
      topic: "price",
      question: `Is ${name} free?`,
      navLabel: `Is ${name} free?`,
      title: `Is ${name} Free? Free Trial and One-Time Price`,
      description: `No. ${name} has a free ${macwallTrial.days}-day trial on every Mac, then Pro is a one-time payment for ${minMacs} Macs or more. There is no subscription.`,
      answer: `No. ${name} is a paid app with a free ${macwallTrial.days}-day trial. The trial needs an email address and no card. Afterward the whole app, synced lyrics and Notch Hub included, needs Pro, a one-time purchase for ${minMacs} or more Macs. ${proCostSentence(pro)}`,
      details: [
        { type: "h2", text: "What the free trial covers" },
        {
          type: "p",
          text: `${macwallTrial.summary} The catalog has ${macwallCatalog.liveCountLabel} live wallpapers, most in 4K.`,
        },
        {
          type: "p",
          text: `When the ${macwallTrial.days} days are up, ${name} stops the desktop and Lock Screen wallpapers until you activate Pro. Nothing is charged. Pro covers the whole app, synced lyrics and the Notch Hub included.`,
        },
        { type: "h2", text: "What Pro costs" },
        {
          type: "p",
          text: `${startLine} Each extra Mac costs less.`,
        },
        {
          type: "p",
          text: `${saleNote}Every license is one payment with free updates, and every size has the same features: only the number of Macs changes.`,
        },
        {
          type: "p",
          text: `The price [depends on your country](/faq#why-macwall-price-differs-by-country). [Pricing](/pricing) shows yours, in your own currency when it can.`,
        },
        { type: "h2", text: "Getting your money back" },
        {
          type: "p",
          text: `Every license has a ${refundDays}-day money-back guarantee, no reason needed ([Refund Policy](/legal/refund)).`,
        },
      ],
      docLinks: [
        {
          href: "/pricing",
          label: `${name} pricing`,
          description: "Today's price for Pro, for any number of Macs.",
        },
        {
          href: "/docs/license-and-activation",
          label: "License and activation",
          description:
            "How the license key works, how to activate it and how to move it to another Mac.",
        },
      ],
      keywords: [
        "is macwall free",
        "macwall price",
        "macwall free trial",
        "live wallpaper mac free",
      ],
      quotesPrice: true,
      publishedAt: PUBLISHED,
      updatedAt: APP_FACTS_UPDATED,
    },
    {
      slug: "how-many-macs-per-license",
      topic: "price",
      question: `How many Macs can I use ${name} on?`,
      navLabel: "Macs per license",
      title: `How Many Macs Can One ${name} License Cover?`,
      description: `One ${name} Pro license covers any number of your Macs from ${minMacs} to ${maxMacs}, paid once. Each extra Mac costs less, and every size has the same features.`,
      answer: `One ${name} Pro license covers as many of your Macs as you choose, from ${minMacs} to ${maxMacs}, with every Pro feature on each. You pay once, and the more Macs you add, the less each one costs. There is no account to sign in to.`,
      details: [
        { type: "h2", text: "What it costs" },
        {
          type: "p",
          text: `${saleNote}${startLine} Each extra Mac costs less, and it is a one-time payment for one license key. [Pricing](/pricing) shows the price for every size from ${minMacs} to ${maxMacs} Macs.`,
        },
        { type: "h2", text: "Adding or moving a Mac" },
        {
          type: "ul",
          items: [
            "Under the limit, use the same key on the next Mac: click **Activate** in the license email, or paste the key in Settings → MacWall Pro → **Enter License Key…**.",
            "Before you sell or erase a Mac, open Settings → MacWall Pro and click **Unlink**. That frees its place at once and removes the key from that Mac; to use Pro there again, enter the key again.",
            `Lost the key? Click **Email Me My Key** in Settings → MacWall Pro, or use the [lost-key form](/contact#resend-key). If the key is on every Mac it covers and you no longer have an old one, email ${supportLink} with your key and we free a place.`,
          ],
        },
      ],
      docLinks: [
        {
          href: "/docs/license-and-activation",
          label: "License and activation",
          description:
            "Activate a key, find a lost one and move a license to a new Mac.",
        },
        {
          href: "/pricing",
          label: `${name} pricing`,
          description:
            "Today's price for every license size, from 3 to 99 Macs.",
        },
      ],
      keywords: [
        "macwall license how many macs",
        "macwall price per mac",
        "macwall multiple macs",
        "transfer macwall license",
      ],
      quotesPrice: true,
      publishedAt: PUBLISHED,
      updatedAt: LICENSE_FACTS_UPDATED,
    },
    {
      slug: "why-macwall-price-differs-by-country",
      topic: "price",
      question: `Why does the price of ${name} differ by country?`,
      navLabel: "Price by country",
      title: `Why Does the ${name} Price Differ by Country?`,
      description: `${name} sets the price of Pro by country, to suit local prices and incomes. The pricing page shows yours, and you see the total before you pay.`,
      answer: `${name} sets the price of Pro by country, to suit local prices and incomes. The pricing page shows the price for where you are, in your own currency when it can. The app is the same everywhere: every feature, one payment and free updates. You always see the total before you confirm.`,
      details: [
        { type: "h2", text: "Currency, tax and bank fees" },
        {
          type: "p",
          text: `Prices are set in US dollars. [Pricing](/pricing) may show an estimate in your currency, and ${macwall.paymentProcessor} Checkout may charge you in it at its own exchange rate, which includes a conversion fee. ${TAX_SENTENCE} Your bank may add a fee for a foreign payment ([Terms](/legal/terms#payment)).`,
        },
      ],
      docLinks: [
        {
          href: "/pricing",
          label: `${name} pricing`,
          description: "Today's price where you are, for any number of Macs.",
        },
        {
          href: "/legal/terms",
          label: "Terms of Service",
          description: "How payment, currency and taxes work.",
        },
      ],
      keywords: [
        "macwall price by country",
        "macwall price",
        "macwall local currency",
      ],
      quotesPrice: false,
      publishedAt: APP_FACTS_UPDATED,
      updatedAt: APP_FACTS_UPDATED,
    },
    {
      slug: "macwall-refund-policy",
      topic: "price",
      question: `Can I get a refund for ${name}?`,
      navLabel: "Refunds",
      title: `${name} Refund Policy: ${refundDays}-Day Money-Back Guarantee`,
      description: `Yes. Every ${name} license has a ${refundDays}-day money-back guarantee, no reason needed: email support within ${refundDays} days for a full refund to your original payment method.`,
      answer: `Yes. Every ${name} license, whatever its number of Macs, has a ${refundDays}-day money-back guarantee, and you don't need to give a reason. Email ${supportEmail} within ${refundDays} days of purchase and you get a full refund to your original payment method. A full refund deactivates the license key.`,
      details: [
        { type: "h2", text: "How to ask for a refund" },
        {
          type: "p",
          text: `Email ${supportLink} with the subject "Refund request", from the address you paid with if you can, and include your license key or roughly when you bought. We reply within 1 to 2 business days.`,
        },
        {
          type: "p",
          text: `Refunds go back through ${macwall.paymentProcessor} in the currency you paid, and banks usually show them within 5 to 10 business days.`,
        },
        { type: "h2", text: `After ${refundDays} days` },
        {
          type: "p",
          text: "Billing problems are put right at any time: a duplicate charge, a charge you don't recognize or a license key that never arrived.",
        },
      ],
      docLinks: [
        {
          href: "/legal/refund",
          label: "Refund Policy",
          description:
            "The full policy: what qualifies and how refunds are paid.",
        },
        {
          href: "/contact",
          label: `Contact ${name}`,
          description: "Email support about refunds, billing and license keys.",
        },
      ],
      keywords: [
        "macwall refund",
        "macwall refund policy",
        "macwall money back guarantee",
      ],
      quotesPrice: false,
      publishedAt: PUBLISHED,
      updatedAt: LICENSE_FACTS_UPDATED,
    },
    {
      slug: "does-macwall-drain-battery",
      topic: "performance",
      question: `Does ${name} drain your battery or use a lot of CPU?`,
      navLabel: "Battery and CPU use",
      title: `Does ${name} Drain Battery or Use a Lot of CPU?`,
      description: `${name} decodes video in hardware, pauses behind full-screen apps while it's open, and ${power.pauseOnBattery.label} holds the wallpaper when you unplug.`,
      answer: `A playing live wallpaper uses some battery, because your Mac decodes video while the desktop is visible. ${name} decodes on the media hardware rather than the CPU. While open, it pauses behind full-screen apps by default. Playback stops while displays sleep. Turn on ${power.pauseOnBattery.label} and it holds a still frame whenever your Mac is unplugged.`,
      details: [
        { type: "h2", text: "Where the decoding happens" },
        {
          type: "p",
          text: `${name} plays wallpapers through Apple's video frameworks, which decode H.264 and HEVC on the Mac's media hardware instead of on the CPU. While ${name} is open, it stops decoding for a display that a full-screen app covers. Nothing is decoded while the displays sleep.`,
        },
        { type: "h2", text: "Playback mode makes a difference" },
        {
          type: "ul",
          items: [
            `**${systemPlayback.setting}** (${systemPlayback.minimumMacOS}+): macOS plays the wallpaper, so ${name} can stay closed. ${systemPlaybackCpu}.`,
            `**${appPlayback.setting}**: ${name} plays the video itself and stays open while it does.`,
          ],
        },
        {
          type: "p",
          text: `Switch between them in ${playbackPath}.`,
        },
        { type: "h2", text: `The battery settings in ${name}` },
        {
          type: "p",
          text: `All of these are in ${power.settingsPath}. A paused wallpaper keeps its last frame and starts again on its own.`,
        },
        {
          type: "ul",
          items: [
            `**${power.pauseBehindFullScreen.label}** (on by default): while ${name} is open, a display covered by a full-screen app stops decoding until the wallpaper can be seen again.`,
            `**${power.pauseWhenDesktopCovered.label}** is off by default. Enable it if you want regular windows that hide most of a display to pause that wallpaper too.`,
            `**${power.pauseOnBattery.label}** (off by default): ${power.pauseOnBattery.detail}, even while ${name} is closed.`,
            `**${power.lowerQualityOnBattery.label}** (off by default): ${power.lowerQualityOnBattery.detail}.`,
            `**${power.pauseWhenBusy.label}** (off by default): ${power.pauseWhenBusy.detail}. Turn it on for games, exports and builds in a window.`,
          ],
        },
        { type: "h2", text: "What uses more or less" },
        {
          type: "ul",
          items: [
            "**The video**: a higher resolution or frame rate means more decoding. An 8K or 60 fps file of your own takes far more work than a 4K loop at 30 fps, so export at your display's resolution and 24 to 30 fps.",
            "**The codec**: ProRes, AV1 or VP9 inside your own video is converted when you set it, which takes a while. H.264 and HEVC play as they are.",
            `**Displays**: each display with its own wallpaper adds decoding work. With ${systemPlayback.setting} playback, displays showing the same wallpaper share one player.`,
            `**The Lock Screen**: with ${systemPlayback.setting} playback the Lock Screen plays the wallpaper unless you choose **Desktop only** in Settings → Lock Screen → Wallpaper moves. Once the display sleeps, nothing is decoded.`,
          ],
        },
        { type: "h2", text: "Measure it on your own Mac" },
        {
          type: "p",
          text: "We haven't published a measured battery or CPU test, so we don't quote a figure. To see what your setup costs:",
        },
        {
          type: "ol",
          items: [
            "Open **Activity Monitor** and choose the **CPU** tab.",
            `Search for **${name}** and watch **% CPU** with a wallpaper playing.`,
            "Switch to **Energy** and watch **Energy Impact** for a few minutes.",
            `Pause from the ${name} menu bar icon and compare.`,
          ],
        },
        {
          type: "p",
          text: `With ${systemPlayback.setting} playback macOS decodes the video in its own wallpaper process, so compare the whole Mac, not just ${name}'s row.`,
        },
      ],
      docLinks: [
        {
          href: "/docs/performance-and-battery",
          label: "Performance and battery",
          description: `Every pause rule in ${name} and how to measure CPU and energy use yourself.`,
        },
        {
          href: "/blog/live-wallpaper-cpu-usage-mac",
          label: "Live wallpaper CPU and battery use",
          description:
            "What a live wallpaper costs in power, what a paused one costs, and how to measure it.",
        },
        {
          href: "/blog/hardware-video-decode",
          label: "Hardware video decode",
          description:
            "Why video wallpapers decode on the Mac's media hardware instead of the CPU.",
        },
        {
          href: "/blog/video-formats-and-codecs",
          label: "Video formats and codecs",
          description:
            "H.264, HEVC, ProRes and AV1: which decode in hardware and which cost more.",
        },
      ],
      keywords: [
        "does live wallpaper drain battery mac",
        "macwall battery",
        "live wallpaper battery macbook",
        "pause on battery",
        "macwall cpu usage",
        "live wallpaper cpu usage mac",
        "does live wallpaper slow down mac",
      ],
      quotesPrice: false,
      publishedAt: PUBLISHED,
      updatedAt: APP_FACTS_UPDATED,
    },
    {
      slug: "live-wallpaper-on-mac-lock-screen",
      topic: "wallpapers",
      question: "Can you put a live wallpaper on the Mac Lock Screen?",
      navLabel: "Live Lock Screen",
      title: "Live Lock Screen Wallpaper on Mac: Tahoe and 27",
      description: `Yes, on macOS 26 Tahoe and macOS 27. ${name} plays your wallpaper on the Lock Screen and as the screen saver, with Pro or during the free trial.`,
      answer: `Yes, on macOS 26 Tahoe and macOS 27 Golden Gate. ${name} plays a moving wallpaper on the Lock Screen and as the screen saver, with Pro or during the free ${macwallTrial.days}-day trial. On macOS 15 Sequoia only the desktop moves and the Lock Screen shows a still. Without an app, macOS animates only Apple's own aerials there.`,
      details: [
        { type: "h2", text: "How it works in each playback mode" },
        {
          type: "ul",
          items: [
            `**${systemPlayback.setting}** (${systemPlayback.marketing}) keeps playing even while ${name} is closed. Choose **Settings → Lock Screen → Wallpaper moves → Only when locked** to keep the desktop still.`,
            `**${appPlayback.setting}** (${appPlayback.marketing}) converts the Lock Screen video for macOS to play. The first conversion can take a moment.`,
            "On an Intel Mac, choose System Wallpaper: Lock Screen video doesn't work there with MacWall App playback.",
            "In either mode, set the desktop first. To give the Lock Screen its own video, open a second wallpaper, click the arrow beside **Set Wallpaper** and choose **Lock Screen Only**.",
          ],
        },
        { type: "h2", text: "Your song and its lyrics" },
        {
          type: "p",
          text: "While music plays, your music scene and its lyrics can fill the Lock Screen behind the password field. Turn it on with the lock button on the Music page, or in Settings → Lock Screen. It has no playback buttons.",
        },
        {
          type: "p",
          text: `Switch modes in ${playbackPath}. On macOS 15, ${name} always uses ${appPlayback.setting} and the Lock Screen shows a still from your wallpaper.`,
        },
        { type: "h2", text: "If the Lock Screen doesn't move" },
        {
          type: "ol",
          items: [
            "Check you're on macOS 26 or later: Apple menu → About This Mac.",
            `Check that Pro or the trial is active in ${name} → Settings → MacWall Pro.`,
            `With ${appPlayback.setting} playback, turn on **Show on Lock Screen and screen saver** in Settings → Lock Screen.`,
            `Open System Settings → Wallpaper → Screen Saver: a screen saver you picked after ${name} set its own is the one macOS shows.`,
          ],
        },
      ],
      docLinks: [
        {
          href: "/docs/live-lock-screen-and-screen-saver",
          label: "Live Lock Screen and screen saver",
          description:
            "Turn it on, pick a separate Lock Screen wallpaper and see what to check when motion doesn't appear.",
        },
        {
          href: "/blog/how-to-change-lock-screen-on-mac#how-lock-screen-video-works",
          label: "How Lock Screen video works on Tahoe",
          description:
            "What macOS 26 opened up for third-party apps, and what it still keeps to itself.",
        },
        {
          href: "/blog/dynamic-wallpaper-vs-live-wallpaper-mac",
          label: "Live vs dynamic vs aerial",
          description:
            "The three kinds of moving wallpaper on a Mac, and which one plays where.",
        },
      ],
      keywords: [
        "live wallpaper mac lock screen",
        "macos tahoe lock screen wallpaper",
        "macos 27 lock screen live wallpaper",
        "animated lock screen mac",
      ],
      quotesPrice: false,
      publishedAt: PUBLISHED,
      updatedAt: APP_FACTS_UPDATED,
    },
    {
      slug: "use-your-own-video-as-mac-wallpaper",
      topic: "wallpapers",
      question: "Can I use my own video as a wallpaper on Mac?",
      navLabel: "Your own video",
      title: "Can You Set a Video as Your Mac Wallpaper?",
      description: `Import a video from your Mac as a private live wallpaper in ${name}. Try ${macwallImportFormatsLabel} files during the free trial or with Pro.`,
      answer: `Yes. Use ${name} → Add Wallpaper → Private to set one of your own videos as wallpaper. Supported formats include ${macwallImportFormatsLabel}. Private files stay on your Mac. H.264 and HEVC play best. ${macwallTrial.imports}`,
      details: [
        { type: "h2", text: "Add a video in three steps" },
        {
          type: "ol",
          items: [
            `In ${name}, click **Add Wallpaper** and choose **Private**, or press **⌘O**.`,
            "Drag in up to 10 videos at a time, or click **Choose Files**.",
            "Click **Add to Library**, then open a video and click **Set Wallpaper**.",
          ],
        },
        {
          type: "p",
          text: "You can also add JPG, PNG and HEIC pictures privately. To keep an animated GIF moving, [convert the GIF to MP4](/tools/gif-to-video-wallpaper) first.",
        },
        { type: "h2", text: "Export settings that play best" },
        {
          type: "ul",
          items: [
            "**Codec**: H.264 or HEVC. ProRes, AV1 or VP9 inside is converted when you set the wallpaper, and it can look black until that finishes.",
            "**Resolution**: your display's own, or 3840×2160 for a 4K display. Anything larger costs decoding with no visible gain.",
            "**Frame rate**: 24 to 30 fps is plenty for ambient motion.",
            "**Loop**: pick footage whose first and last frames are close, so the loop point doesn't jump.",
          ],
        },
        { type: "h2", text: "Private or public" },
        {
          type: "p",
          text: "Videos added under **Private** stay on your Mac and only you see them. **Public** submits a video to the community catalog: every upload is reviewed before it appears, and public videos need at least 1080p and at most 300 MB.",
        },
      ],
      docLinks: [
        {
          href: "/docs/import-your-own-videos",
          label: "Import your own videos",
          description:
            "The full import guide, with encoding settings and answers on file size and GIFs.",
        },
        {
          href: "/blog/video-formats-and-codecs",
          label: "Video formats and codecs",
          description:
            "MP4 and MOV containers, H.264 and HEVC inside, and why the codec decides the cost.",
        },
        {
          href: "/blog/macbook-wallpaper-size#resolution-and-displays",
          label: "Wallpaper resolution and displays",
          description:
            "Which resolution to export for each Mac display, and when 4K is worth it.",
        },
      ],
      keywords: [
        "use video as wallpaper mac",
        "set video as wallpaper mac",
        "mp4 wallpaper mac",
        "custom live wallpaper mac",
      ],
      quotesPrice: false,
      publishedAt: PUBLISHED,
      updatedAt: APP_FACTS_UPDATED,
    },
    {
      slug: "do-live-wallpapers-have-sound",
      topic: "wallpapers",
      question: "Do live wallpapers have sound?",
      navLabel: "Wallpaper sound",
      title: "Do Live Wallpapers Have Sound on a Mac?",
      description: `Some do. In ${name}, sound is off until you turn it on, and only a wallpaper whose file has a sound track can play any. Many are silent.`,
      answer: `Some do, but many are silent. In ${name}, sound is off until you turn it on, and it plays only when the wallpaper's file has a sound track. In a random sample of 145 wallpapers from our catalog, 81 (56%) had none. ${name} remembers your choice for each wallpaper.`,
      details: [
        { type: "h2", text: "Turn the sound on or off" },
        {
          type: "ul",
          items: [
            `Click the speaker in the player bar, or click the ${name} menu bar icon and use the speaker there. It shows only for a wallpaper with sound.`,
            "Set the level in **Settings → Wallpaper**, under **Sound**. If the wallpaper is silent, the volume is grayed out and a line says so.",
            "**Mute when other audio plays**, in the same place, silences the wallpaper while music, a call or a video plays in another app.",
          ],
        },
        { type: "h2", text: "Find a wallpaper with sound" },
        {
          type: "p",
          text: `Use the sound filter in Explore. For your own video, keep the sound track when you export it.`,
        },
        { type: "h2", text: "Where the number comes from" },
        {
          type: "p",
          text: "We read the file headers of 145 wallpapers picked at random from our catalog on December 26, 2026. For the whole catalog, the share with no sound track is likely between 48% and 64%. The [full counts and method](/blog/live-wallpaper-data) are on the blog.",
        },
      ],
      docLinks: [
        {
          href: "/docs/set-a-live-wallpaper",
          label: "Set a live wallpaper",
          description:
            "The player bar and menu bar controls, sound and shortcuts included.",
        },
        {
          href: "/docs/import-your-own-videos",
          label: "Import your own videos",
          description:
            "When to keep a video's sound track and when to strip it.",
        },
      ],
      keywords: [
        "live wallpaper with sound",
        "live wallpaper with sound mac",
        "do live wallpapers have sound",
      ],
      quotesPrice: false,
      publishedAt: APP_FACTS_UPDATED,
      updatedAt: APP_FACTS_UPDATED,
    },
    {
      slug: "live-wallpaper-on-multiple-monitors",
      topic: "wallpapers",
      question: `Does ${name} work with multiple monitors?`,
      navLabel: "Multiple monitors",
      title: "Live Wallpaper on Multiple Monitors on Mac",
      description: `Yes. ${name} plays on every connected display, one wallpaper in sync everywhere or a different one per display, and remembers each monitor setup.`,
      answer: `Yes. ${name} plays on every connected display. Set Wallpaper puts one wallpaper on all of them, in sync, or you can give each display its own with the arrow next to Set Wallpaper. ${name} remembers each display's wallpaper for every monitor setup, so a docked or undocked MacBook gets its wallpapers back.`,
      details: [
        { type: "h2", text: "One wallpaper, or one per display" },
        {
          type: "ul",
          items: [
            "Choose **All Displays** from the Set Wallpaper menu to synchronize one loop across your screens.",
            "**One display**: open a wallpaper, click the arrow next to **Set Wallpaper** and pick a display under Display.",
            "**Same wallpaper on all displays** in **Settings → Wallpaper** decides whether Set Wallpaper changes every display or just the one with the MacWall window. Shuffle and Playlists change them all.",
          ],
        },
        { type: "h2", text: "Ultrawide and mixed sizes" },
        {
          type: "p",
          text: "**Screen fit** is in Settings → Wallpaper. **Fill** crops the edges so the wallpaper fills each display; **Fit** shows the whole wallpaper. For 21:9 and 32:9 monitors, Explore in the app has an Ultrawide filter, and the web gallery has [ultrawide live wallpapers](/wallpapers/display/ultrawide).",
        },
        { type: "h2", text: "Pausing with several displays" },
        {
          type: "p",
          text: `While ${name} is open, a full-screen app pauses only the display it covers, and the others keep playing. Each display with its own wallpaper adds decoding work; with ${systemPlayback.setting} playback, displays showing the same wallpaper share one player and stay on the same frame.`,
        },
      ],
      docLinks: [
        {
          href: "/docs/set-a-live-wallpaper",
          label: "Set a live wallpaper",
          description:
            "Set a wallpaper on every display or just one, plus Shuffle and Playlists.",
        },
        {
          href: "/wallpapers/display/ultrawide",
          label: "Ultrawide live wallpapers",
          description: "Loops sized for 3440 × 1440 and 5120 × 1440 monitors.",
        },
        {
          href: "/blog/macbook-wallpaper-size#resolution-and-displays",
          label: "Wallpaper resolution and displays",
          description:
            "How resolution, aspect ratio and scaling decide what you see on each screen.",
        },
      ],
      keywords: [
        "live wallpaper multiple monitors mac",
        "dual monitor live wallpaper mac",
        "different wallpaper each display mac",
      ],
      quotesPrice: false,
      publishedAt: PUBLISHED,
      updatedAt: APP_FACTS_UPDATED,
    },
    {
      slug: "does-macwall-work-on-macos-27",
      topic: "compatibility",
      question: `Does ${name} work on macOS 27?`,
      navLabel: "macOS 27",
      title: `Does ${name} Work on macOS 27 Golden Gate?`,
      description: `Yes. ${name} runs on macOS 27 Golden Gate with live desktop, Lock Screen and screen saver wallpapers. macOS 27 itself needs an Apple silicon Mac.`,
      answer: `Yes. ${name} runs on macOS 27 Golden Gate, as well as macOS 15 Sequoia and macOS 26 Tahoe. On macOS 27 you get live desktop, Lock Screen and screen saver wallpapers, with ${systemPlayback.setting} or ${appPlayback.setting} playback. macOS 27 itself needs an Apple silicon Mac, so Intel Macs stay on macOS 26 or earlier.`,
      details: [
        { type: "h2", text: "What each macOS version gets" },
        {
          type: "ul",
          items: [
            "**macOS 15 Sequoia**: live desktop wallpapers; the Lock Screen shows a still.",
            "**macOS 26 Tahoe**: live desktop, Lock Screen and screen saver.",
            "**macOS 27 Golden Gate**: live desktop, Lock Screen and screen saver, on Apple silicon Macs.",
          ],
        },
        { type: "h2", text: "After you upgrade to macOS 27" },
        {
          type: "ol",
          items: [
            `Update ${name}: Settings → Help & About → **Check Now**, or download the current build from [macwall.app/download](/download).`,
            `If the desktop is black, check that ${name} is running (its icon is in the menu bar) and click **Set Wallpaper** again.`,
            `If the Lock Screen or screen saver stopped moving, open System Settings → Wallpaper → Screen Saver: a screen saver picked after ${name} set its own replaces it.`,
          ],
        },
        {
          type: "p",
          text: `The current version is ${name} ${macwall.currentVersion}, released ${macwall.currentVersionReleasedLabel}. Fixes for new macOS releases are listed in [the changelog](/changelog).`,
        },
      ],
      docLinks: [
        {
          href: "/docs/install-macwall",
          label: `Install ${name}`,
          description: `Download, install and set a first wallpaper on macOS 15, 26 or 27.`,
        },
        {
          href: "/docs/live-lock-screen-and-screen-saver",
          label: "Live Lock Screen and screen saver",
          description:
            "Lock Screen and screen saver motion on macOS 26 and 27, and which playback mode your Mac needs.",
        },
        {
          href: "/docs/troubleshooting",
          label: "Fix common issues",
          description:
            "A black desktop after a macOS update, a frozen frame or downloads that fail.",
        },
      ],
      keywords: [
        "macwall macos 27",
        "live wallpaper macos 27",
        "macos golden gate live wallpaper",
      ],
      quotesPrice: false,
      publishedAt: PUBLISHED,
      updatedAt: PUBLISHED,
    },
    {
      slug: "does-macwall-work-on-intel-macs",
      topic: "compatibility",
      question: `Does ${name} work on Intel Macs?`,
      navLabel: "Intel Macs",
      title: `Does ${name} Work on Intel Macs?`,
      description: `Yes. ${name} is a universal app for ${macwallSupportedMacOS.architectures} on ${macwallMinimumMacOSVersion} or later. macOS 27 needs Apple silicon, so Intel Macs use 15 or 26.`,
      answer: `Yes. ${name} ships as a universal app for ${macwallSupportedMacOS.architectures} and needs macOS 15 Sequoia or later. Apple's macOS 27 runs only on Apple silicon, so an Intel Mac uses ${name} on macOS 15 or macOS 26. On macOS 26 Tahoe it also gets the live Lock Screen, with ${systemPlayback.setting} playback.`,
      details: [
        { type: "h2", text: "What an Intel Mac gets on each macOS" },
        {
          type: "ul",
          items: [
            `**macOS 15 Sequoia**: live desktop wallpapers with ${appPlayback.setting} playback; the Lock Screen shows a still.`,
            `**macOS 26 Tahoe**: live desktop, Lock Screen and screen saver with ${systemPlayback.setting} playback. With ${appPlayback.setting} playback only the desktop moves.`,
            "**macOS 27 Golden Gate**: Apple silicon only, per [Apple's list of compatible Macs](https://support.apple.com/en-us/127255).",
          ],
        },
        { type: "h2", text: "What needs Apple silicon" },
        {
          type: "p",
          text: "[Bend](/bend), which frosts and dims the desktop as you close the lid, reads the lid angle of Apple silicon MacBooks, so it isn't offered on Intel Macs.",
        },
        { type: "h2", text: "Playback on Intel" },
        {
          type: "p",
          text: `${name} decodes video in hardware on Intel Macs too. For your own videos, H.264 and HEVC play best; ProRes, AV1 and VP9 are converted when you set them.`,
        },
      ],
      docLinks: [
        {
          href: "/docs/install-macwall",
          label: `Install ${name}`,
          description:
            "Download the universal build, install it and set a first wallpaper.",
        },
        {
          href: "/blog/hardware-video-decode",
          label: "Hardware video decode",
          description:
            "How Macs decode video in hardware, on Apple silicon and Intel.",
        },
        {
          href: "/download",
          label: `Download ${name}`,
          description: "The current signed and notarized build, for every Mac.",
        },
      ],
      keywords: [
        "macwall intel mac",
        "live wallpaper intel mac",
        "macwall apple silicon",
      ],
      quotesPrice: false,
      publishedAt: PUBLISHED,
      updatedAt: APP_FACTS_UPDATED,
    },
    {
      slug: "is-there-a-windows-version",
      topic: "compatibility",
      question: `Is there a Windows version of ${name}?`,
      navLabel: "Windows",
      title: `Is There a ${name} for Windows?`,
      description: `No. ${name} is a Mac app and needs ${macwallMinimumMacOSVersion} or later. There is no Windows, iPhone or iPad version. You can still preview the catalog in a browser.`,
      answer: `No. ${name} is made only for the Mac and needs ${macwallMinimumMacOSVersion} or later, on Apple silicon or Intel. There is no version for Windows, Linux, iPhone or iPad. On those devices you can preview the wallpapers on this website, but setting one as a live wallpaper needs the Mac app.`,
      details: [
        { type: "h2", text: "What works without a Mac" },
        {
          type: "p",
          text: "The [wallpaper gallery](/wallpapers) plays previews in any current browser. The [image and video tools](/tools) run in the browser too and are free to use.",
        },
      ],
      docLinks: [
        {
          href: "/download",
          label: `Download ${name} for Mac`,
          description: "The current build and what your Mac needs to run it.",
        },
        {
          href: "/docs/install-macwall",
          label: `Install ${name}`,
          description: "Setup steps for macOS 15, 26 and 27.",
        },
      ],
      keywords: ["macwall windows", "macwall for windows", "macwall for pc"],
      quotesPrice: false,
      publishedAt: APP_FACTS_UPDATED,
      updatedAt: APP_FACTS_UPDATED,
    },
    {
      slug: "which-languages-does-macwall-support",
      topic: "compatibility",
      question: `Which languages does ${name} support?`,
      navLabel: "Languages",
      title: `Which Languages Does ${name} Support?`,
      description: `English only. ${name}'s menus and settings, this website and email support are all in English. The app still runs on a Mac set to another language.`,
      answer: `English only. ${name}'s menus and settings, this website and email support are all in English. The app still runs on a Mac set to another language, but its own text stays in English. Our guides use the English names of macOS menus, so the names on your Mac may be different.`,
      details: [
        {
          type: "p",
          text: `When you write to ${supportLink}, please write in English and include your macOS version and Mac model.`,
        },
      ],
      docLinks: [
        {
          href: "/docs/install-macwall",
          label: `Install ${name}`,
          description: "Setup steps, with the English menu names.",
        },
        {
          href: "/contact",
          label: `Contact ${name}`,
          description: "Email support, in English.",
        },
      ],
      keywords: [
        "macwall languages",
        "macwall language support",
        "macwall english",
      ],
      quotesPrice: false,
      publishedAt: APP_FACTS_UPDATED,
      updatedAt: APP_FACTS_UPDATED,
    },
    {
      slug: "is-macwall-safe",
      topic: "compatibility",
      question: `Is ${name} safe?`,
      navLabel: `Is ${name} safe?`,
      title: `Is ${name} Safe to Install on a Mac?`,
      description: `Yes. ${name} is signed and notarized by Apple. It has no account, asks for no card in the trial, and needs no special permission to set a wallpaper.`,
      answer: `Yes. ${name} is signed with an Apple Developer ID and notarized, which means Apple checked it for malicious software and found none. There is no account to create, and the trial asks for an email address but no card. Setting a wallpaper needs no Full Disk Access, Accessibility or Screen Recording permission.`,
      details: [
        { type: "h2", text: "Where to download it" },
        {
          type: "p",
          text: `Get ${name} only from [macwall.app/download](/download). It is not on the Mac App Store. The first time you open it, macOS shows its usual question about an app from the internet. Apple explains [what signing and notarization check](https://support.apple.com/en-us/102445).`,
        },
        { type: "h2", text: "Check it yourself" },
        {
          type: "p",
          text: "With MacWall in Applications, open Terminal and run `spctl -a -vv /Applications/MacWall.app`. The answer should say `accepted`, `Notarized Developer ID` and `OG APPS LLC`.",
        },
        { type: "h2", text: "Permissions and your files" },
        {
          type: "p",
          text: `Some optional features ask for a permission when you turn them on, such as the camera for Mirror in the Notch Hub. You can review them in Settings → Privacy & Permissions. Videos you add under **Private** stay on your Mac.`,
        },
      ],
      docLinks: [
        {
          href: "/docs/install-macwall",
          label: `Install ${name}`,
          description: "The install steps, and what each permission is for.",
        },
        {
          href: "/legal/privacy",
          label: "Privacy Policy",
          description: `What data ${name} collects and why.`,
        },
        {
          href: "/docs/uninstall-macwall",
          label: `Uninstall ${name}`,
          description: "Remove the app, its downloads and its settings.",
        },
      ],
      keywords: ["is macwall safe", "is macwall app safe", "macwall notarized"],
      quotesPrice: false,
      publishedAt: APP_FACTS_UPDATED,
      updatedAt: APP_FACTS_UPDATED,
    },
    {
      slug: "does-macwall-work-offline",
      topic: "compatibility",
      question: `Does ${name} work offline?`,
      navLabel: "Offline use",
      title: `Does ${name} Work Offline?`,
      description: `Yes, for wallpapers you've downloaded. New downloads and activating a key need internet, and Pro pauses after 7 days without a license check.`,
      answer: `Yes, for wallpapers you've already downloaded: ${name} keeps each one on your Mac after the first download and plays it with no connection. Downloading new wallpapers and activating a license need internet. Pro keeps working for 7 days after its last online license check, then pauses until you reconnect.`,
      details: [
        { type: "h2", text: "What needs a connection" },
        {
          type: "ul",
          items: [
            "**Downloading** a wallpaper the first time, in the app or with **Set on Mac** on the web.",
            "**Starting the free trial** and **activating** a license key.",
            `**New wallpapers**: offline, Home and Explore show the catalog ${name} last loaded.`,
            `**Updates**: ${name} looks for new versions while it's open.`,
          ],
        },
        { type: "h2", text: "What works offline" },
        {
          type: "ul",
          items: [
            "Every wallpaper you've downloaded or added yourself, on the desktop, the Lock Screen and the screen saver.",
            "Shuffle and Playlists, with wallpapers already on your Mac. A scheduled one that isn't downloaded yet waits until you're back online.",
          ],
        },
        { type: "h2", text: "Going offline for a while" },
        {
          type: "p",
          text: `Before a trip, open the wallpapers you want and choose **Save to Library**, which downloads them without changing your desktop. If Pro pauses after a week offline, ${name} shows **Reconnect to Restore Pro**: the license is fine, and Pro comes back by itself once your Mac is online. There's nothing to buy again.`,
        },
      ],
      docLinks: [
        {
          href: "/docs/license-and-activation",
          label: "License and activation",
          description: "How activation works and what the license check does.",
        },
        {
          href: "/docs/set-a-live-wallpaper",
          label: "Set a live wallpaper",
          description:
            "Download and set wallpapers, and save them to your Library for later.",
        },
        {
          href: "/docs/troubleshooting",
          label: "Fix common issues",
          description:
            "Downloads that fail or stall behind a VPN, proxy or content filter.",
        },
      ],
      keywords: [
        "macwall offline",
        "live wallpaper offline mac",
        "macwall without internet",
      ],
      quotesPrice: false,
      publishedAt: PUBLISHED,
      updatedAt: APP_FACTS_UPDATED,
    },
  ]

  const byTopic = (entry: Omit<FaqAnswer, "pathname">) =>
    FAQ_TOPIC_ORDER.indexOf(entry.topic)
  return entries
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => byTopic(a.entry) - byTopic(b.entry) || a.index - b.index)
    .map(({ entry }) => ({ ...entry, pathname: faqAnswerPath(entry.slug) }))
}

/** Every answer, grouped by topic in FAQ_TOPIC_ORDER, priced for `now`. */
export function faqAnswers(now: number = Date.now()): FaqAnswer[] {
  return buildFaqAnswers(now)
}

export function getFaqAnswer(
  slug: string,
  now: number = Date.now()
): FaqAnswer | undefined {
  return buildFaqAnswers(now).find((answer) => answer.slug === slug)
}

export function getAllFaqSlugs(): string[] {
  return buildFaqAnswers(0).map((answer) => answer.slug)
}

/** The pages that state a MacWall price in an answer (the hub), to revalidate when a sale starts or ends. */
export function faqPricePaths(): string[] {
  return buildFaqAnswers(0).some((answer) => answer.quotesPrice)
    ? [FAQ_HUB_PATH]
    : []
}

/** The newest `updatedAt` across the answers, for the hub. */
export function faqLastUpdated(): string {
  return buildFaqAnswers(0)
    .map((answer) => answer.updatedAt)
    .sort()
    .at(-1)!
}

export function faqAnswersByTopic(
  now: number = Date.now()
): { topic: FaqTopic; label: string; answers: FaqAnswer[] }[] {
  const answers = buildFaqAnswers(now)
  return FAQ_TOPIC_ORDER.map((topic) => ({
    topic,
    label: FAQ_TOPIC_LABELS[topic],
    answers: answers.filter((answer) => answer.topic === topic),
  })).filter((group) => group.answers.length > 0)
}

/** The /faq hub. Its HTML shows every answer; `faqHubSeoPage` adds them for Markdown. */
export const faqHubPage: SeoContentPage = {
  slug: "faq",
  pathname: FAQ_HUB_PATH,
  title: `${name} FAQ: Is It Free, Safe, and Which macOS?`,
  headline: `${name} questions, answered`,
  description: `Short, direct answers about ${name}: the free trial and price, battery and CPU use, the Lock Screen, macOS 27, Intel Macs, multiple displays and refunds.`,
  keywords: [
    "macwall faq",
    "macwall questions",
    "live wallpaper mac questions",
  ],
  publishedAt: PUBLISHED,
  sections: [
    {
      type: "p",
      text: `Each answer covers one question about ${name} in a few sentences, then links to the documentation for the steps. For how-to guides see [the docs](/docs); for how live wallpapers work on a Mac see [the blog](/blog).`,
    },
  ],
}

/** An answer for the hub's Markdown: under an H3 question, its sub-headings become bold lines. */
function answerMarkdownBlocks(answer: FaqAnswer): ContentBlock[] {
  return [
    { type: "p", text: answer.answer },
    ...answer.details.map((block): ContentBlock =>
      block.type === "h2" || block.type === "h3"
        ? { type: "p", text: `**${block.text}**` }
        : block
    ),
    {
      type: "p",
      text: `Go deeper: ${answer.docLinks.map((link) => `[${link.label}](${link.href})`).join(", ")}.`,
    },
  ]
}

/**
 * The hub as one Markdown-ready page: the intro, then every question by
 * topic with its full answer. Build it per request so the prices are current.
 */
export function faqHubSeoPage(now: number = Date.now()): SeoContentPage {
  const sections: ContentBlock[] = [...faqHubPage.sections]
  for (const group of faqAnswersByTopic(now)) {
    sections.push({ type: "h2", text: group.label })
    for (const answer of group.answers) {
      sections.push(
        { type: "h3", text: answer.question },
        ...answerMarkdownBlocks(answer)
      )
    }
  }
  return { ...faqHubPage, updatedAt: faqLastUpdated(), sections }
}

/**
 * Entry for lib/ai/site-content.ts (add `group: "faq"`): the hub with every
 * answer, for its `.md` twin, llms.txt and llms-full.txt. The summary carries
 * no price; `render` reads the answers again so prices match the moment it runs.
 */
export function faqMarkdownDocuments(): {
  path: string
  title: string
  summary: string
  updatedAt: string
  includeInFullText: boolean
  render: () => string
}[] {
  return [
    {
      path: FAQ_HUB_PATH,
      title: faqHubPage.title,
      summary: faqHubPage.description,
      updatedAt: faqLastUpdated(),
      includeInFullText: true,
      render: () => seoPageToMarkdown(faqHubSeoPage()),
    },
  ]
}
