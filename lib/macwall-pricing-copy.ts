import {
  LICENSE_MAX_MACS,
  LICENSE_MIN_MACS,
  macsRegularPriceText,
} from "@/lib/ai/price-facts"
import {
  CURRENCY_SENTENCE,
  PAYMENT_METHODS_SENTENCE,
  TAX_SENTENCE,
  TOTAL_SENTENCE,
} from "@/lib/pricing/checkout-facts"
import { AFFONSO_COOKIE_DURATION_DAYS } from "@/lib/macwall-affiliate"
import { AFFILIATE_COMMISSION_PERCENT } from "@/lib/macwall-affiliate-copy"
import {
  macwall,
  macwallBatteryPolicy,
  macwallLockScreenMacOSVersion,
  macwallMinimumMacOSVersion,
  macwallMinimumMacOSRequirement,
  macwallCatalog,
  macwallPlaybackModes,
  macwallSupportedMacOS,
  macwallTrial,
} from "@/lib/macwall-site"
const systemPlayback = macwallPlaybackModes.systemWallpaper
const appPlayback = macwallPlaybackModes.app
const battery = macwallBatteryPolicy
const minMacs = LICENSE_MIN_MACS
const maxMacs = LICENSE_MAX_MACS
/** Regular prices from the seat pricing checkout uses (lib/pricing/mac-seats.ts). */
const regular = (macs: number) => macsRegularPriceText(macs, "default")

/**
 * Lyric styles the Mac app offers: LyricStyleRegistry.galleryIDs, counted in
 * 4.5.0. /pricing and the home page both read it from here.
 */
export const LYRIC_STYLE_COUNT = 21

export type ReelRefundStepIcon = "video" | "tag" | "views" | "email"

export type PricingReview = {
  quote: string
  name: string
  context: string
  avatarSrc?: string
  featured?: boolean
}

export const macwallPricingCopy = {
  pageTitle: "MacWall Pricing: One-Time License, No Subscription",
  /** The page's H1: names the brand and the query, not just a mood line. */
  heroH1: `${macwall.name} pricing: pay once, keep it`,

  plans: {
    pro: {
      title: "Pro",
      subtitle: `One license for ${minMacs} Macs`,
      badge: "Most Popular",
      featuresPrefix: "Includes:",
      ctaPermanent: "Get Pro",
    },
    /** The same Pro license for more Macs ("Pro+" is only the old slug name). */
    proPlus: {
      title: "More Macs",
      subtitle: `One Pro license for up to ${maxMacs} Macs`,
      badge: "Multi-Mac",
      featuresPrefix: "Everything in Pro, plus:",
      cta: "Get Pro",
    },
  },

  heroTitle: "Pay once. Keep Pro.",
  heroLead: `One license for ${minMacs} to ${maxMacs} Macs. Free updates. No subscription.`,

  affiliateHook: {
    title: `Earn ${AFFILIATE_COMMISSION_PERCENT}% on every sale you refer`,
    body: `Join the affiliate program and share one link. ${AFFONSO_COOKIE_DURATION_DAYS}-day tracking, free to join, no follower minimum.`,
    cta: "See how it works",
    href: "/affiliate",
  },

  /**
   * The short Pro list. The whole app is paid (owner, 2026-12-20): lyrics, the
   * music scenes, Bend and the Notch Hub are part of Pro too, and nothing may
   * be described as free after the trial.
   */
  pro: {
    features: [
      `Catalog of ${macwallCatalog.liveCountLabel} live wallpaper entries, most labeled 4K`,
      `Live Lock Screen & Screen Saver (${systemPlayback.minimumMacOS}+)`,
      `Depth Effect clock on the Lock Screen (${systemPlayback.minimumMacOS}+, ${systemPlayback.setting} playback)`,
      "Import your own videos and pictures, up to 10 at once",
      "Share your wallpapers with the community",
      "Multi-display, hardware decoded",
      "Pauses behind full-screen apps while MacWall is open",
      "One payment, free updates",
    ],
  },

  multiMac: {
    title: "Got more than one Mac?",
    lead: `One license covers any number of Macs from ${minMacs} to ${maxMacs}, and each extra Mac costs less. Same Pro features on every Mac.`,
    cta: "Choose your Macs",
  },

  faqTitle: "FAQ",

  faq: [
    {
      q: "How many Macs does one license cover?",
      a: `As many as you choose, from ${minMacs} to ${maxMacs}. The regular US price is ${regular(minMacs)} for ${minMacs} Macs, before tax. It is lower in many countries, and the pricing page shows yours. Each extra Mac costs less. Every license has the same features.`,
    },
    {
      q: "Is it really a one-time payment?",
      a: "Yes. You pay once and keep Pro forever, including every future update. It's not a subscription and nothing renews.",
    },
    {
      q: "Is tax added at checkout?",
      a: `Yes, where it applies. ${TAX_SENTENCE} In the UK, the EU and India, for example, expect it on top of the price here. ${TOTAL_SENTENCE}`,
    },
    {
      q: "Why is the price at checkout a little different?",
      a: `${CURRENCY_SENTENCE} Tax is then added where it applies. Your bank may charge its own fee for a foreign payment.`,
    },
    {
      q: "How can I pay?",
      a: `${PAYMENT_METHODS_SENTENCE} Checkout runs on Stripe, which takes the payment as the merchant of record through its Link service, so your receipt and card statement can say Link.`,
    },
    {
      q: "Where is my license key?",
      a: `We email it to the address you enter at checkout, usually within seconds. Check Spam or Promotions if you don't see it. Lost it later? Click Email Me My Key in Settings → MacWall Pro, or use the lost-key form on the Contact page, and we send it to the address you paid with.`,
    },
    {
      q: "What can I do for free?",
      a: `${macwallTrial.summary} After the trial, the whole app needs Pro: wallpapers, the Lock Screen, your own videos, synced lyrics and the Notch Hub.`,
    },
    {
      q: "I have 4 or 5 Macs. What do I buy?",
      a: `One Pro license for that many Macs: choose 4 or 5 when you buy, and the price updates as you pick. Every Mac gets the same features, and you pay once.`,
    },
    {
      q: "How do I move my license to a new Mac?",
      a: "On the old Mac, open Settings → MacWall Pro and click Unlink. That frees its place and removes the key from that Mac. Then enter the same key on the new Mac. To use Pro on the old Mac again later, enter the key there again.",
    },
    {
      q: "Do I need to be online to use Pro?",
      a: "Not all the time. Pro keeps working for 7 days after its last online license check, then pauses. It comes back by itself when your Mac reconnects, with nothing to buy again. Wallpapers you've downloaded play offline; activating a key and downloading new wallpapers need internet.",
    },
    {
      q: "I'm on my phone. Can I still buy it?",
      a: `Yes. Buy on your phone and your license key is emailed straight away. Install ${macwall.name} on your Mac whenever you sit down at it.`,
    },
    {
      q: "Does Lock Screen video work on every macOS version?",
      a: `Live Lock Screen and Screen Saver need ${macwallLockScreenMacOSVersion} or later. Live desktop wallpapers work on ${macwallMinimumMacOSVersion} and up. On Intel Macs, Lock Screen video needs ${systemPlayback.setting} playback.`,
    },
    {
      q: "Which macOS versions are supported?",
      a: macwallSupportedMacOS.summary,
    },
    {
      q: "Can I get a refund?",
      a: `Yes. Every license has a ${macwall.refundWindowDays}-day money-back guarantee, no reason needed. Email ${macwall.supportEmail} within ${macwall.refundWindowDays} days of purchase and we'll refund you in full, tax included. A refund turns the license key off.`,
    },
    {
      q: "Where do I get help?",
      a: `Email ${macwall.supportEmail} with your macOS version, Mac model, and a short screen recording if something looks off, or ask on our Discord, where other people answer too.`,
    },
  ] as const,

  /** Questions support gets most, answered as the app works today. */
  supportFaq: [
    {
      q: "Will I be charged when the free trial ends?",
      a: `No. The trial asks for your email address but never a card, so nothing is charged. It lasts ${macwallTrial.days} days, once per Mac, and needs an internet connection to start. After it ends, the app needs Pro.`,
    },
    {
      q: "Do I need an account to use my license?",
      a: "No. There's no account or login. Click Activate in the license email on your Mac, or paste the key into Settings → MacWall Pro.",
    },
    {
      q: "Can the desktop and Lock Screen have different wallpapers?",
      a: `Yes. Set your desktop wallpaper, then open another one, click the arrow next to Set Wallpaper and choose Lock Screen Only. That works with ${appPlayback.setting} playback (${appPlayback.marketing}) and, since ${macwall.name} 4.1.1, with ${systemPlayback.setting} playback (${systemPlayback.marketing}), where Shuffle on the Lock Screen can also show a different wallpaper each time you lock. On an Intel Mac, Lock Screen video needs ${systemPlayback.setting} playback. Choose the mode in ${macwallPlaybackModes.settingsPath}.`,
    },
    {
      q: "Does the wallpaper keep playing if I quit MacWall or restart?",
      a: `Yes, with ${systemPlayback.setting} playback (${systemPlayback.marketing}) on ${systemPlayback.minimumMacOS} or later: macOS plays it itself, even after a restart, and ${systemPlayback.cpu}. With ${appPlayback.setting} playback (${appPlayback.marketing}) the desktop holds a still frame until MacWall opens again.`,
    },
    {
      q: "Will installing MacWall change my wallpaper?",
      a: "No. Your desktop stays as it is until you pick a wallpaper and click Set Wallpaper. To get your own back, choose Stop Wallpaper in MacWall's Wallpaper menu.",
    },
    {
      q: "Do wallpapers have sound?",
      a: "Some do, but many are silent. Sound is off until you turn it on from the player bar or the MacWall menu bar icon. Set the level in Settings → Wallpaper. MacWall remembers on or off for each wallpaper.",
    },
    {
      q: "Why did my wallpaper stop moving?",
      a: `While it's open, MacWall pauses behind full-screen apps, and, if you turn them on, whenever your Mac is unplugged (${battery.pauseOnBattery.label}) or busy (${battery.pauseWhenBusy.label}). Change these in ${battery.settingsPath}.`,
    },
    {
      q: "Can I use a different wallpaper on each display?",
      a: "Yes. On a wallpaper's page, click the arrow next to Set Wallpaper and pick a display.",
    },
    {
      q: "I clicked Set Wallpaper and nothing changed. What now?",
      a: `Update to the latest ${macwall.name}, make sure it's in your Applications folder and opened from there, then set it again. If the message mentions System Wallpaper, one click switches to MacWall App playback. Still stuck? Ask on our Discord or email ${macwall.supportEmail}.`,
    },
    {
      q: "Will it slow down my Mac or drain the battery?",
      a: `Wallpapers are hardware-decoded, and pause behind full-screen apps while MacWall is open. You can also turn on ${battery.pauseOnBattery.label}, which ${battery.pauseOnBattery.detail}, ${battery.lowerQualityOnBattery.label}, or ${battery.pauseWhenBusy.label}.`,
    },
    {
      q: "Can I download the video files?",
      a: `No. Wallpapers stay inside ${macwall.name}. Each one downloads once, then plays offline.`,
    },
    {
      q: "Is there a Windows or iPad version?",
      a: `No. ${macwall.name} is made only for the Mac.`,
    },
    {
      q: "How do I remove MacWall?",
      a: "Open Settings → Storage & Reset and click Uninstall next to Uninstall MacWall. Your own wallpaper comes back, MacWall's downloads and settings are removed, and the app moves to the Trash. Keep your license key to use Pro again later.",
    },
  ] as const,

  bottomTitle: "Unlock every wallpaper.",
  bottomDesc: "One payment. License emailed instantly.",
  bottomCtaPro: "Get Pro",

  cardFooter: {
    tryFreeLabel: "Free to try",
    macOSLabel: macwallMinimumMacOSRequirement.replace(/^Minimum /, ""),
    updatesLabel: "Free updates",
  },

  reviews: {
    eyebrow: "Trusted by Mac users",
    title: "Mac users, in their own words",
    subtitle: "Real messages from people running MacWall.",
    items: [
      // Support feedback: retain the original first-name-only attribution.
      {
        quote:
          "I like that the wallpaper still works when the app is closed. That's the best thing I like.",
        name: "Om",
        context: "MacBook Air · M5",
        featured: true,
      },
      {
        quote:
          "Hats off to you, man! I really loved it. Thank you so much, keep working like this.",
        name: "Dev Sharma",
        context: "MacBook Air · M2",
        featured: true,
      },
      {
        quote: "Hey, I love the app and the wallpapers.",
        name: "Lakshay",
        context: "Mac · M5",
        featured: true,
      },
      {
        quote: "Thank you so much. Take all the time you need. Appreciated.",
        name: "Kranthi Kalyan",
        context: "MacBook Air · M4",
      },
      {
        quote:
          "I want to share with the community as much as possible. I'll be submitting many videos over time.",
        name: "Dishan Shrestha",
        context: "MacBook Air · M1",
        featured: true,
      },
      // From support chats; first names only for people who haven't been asked.
      {
        quote: "All the wallpapers are good.",
        name: "Shreyas",
        context: "MacBook Air · M4",
        featured: true,
      },
      {
        quote: "Good luck with your updates. Very excited.",
        name: "Sonit",
        context: "Mac · M5",
      },
    ] as readonly PricingReview[],
  },
} as const

const pricingFaqByQuestion = new Map<string, { q: string; a: string }>(
  macwallPricingCopy.faq.map((item) => [item.q, item])
)
const supportFaqByQuestion = new Map<string, { q: string; a: string }>(
  macwallPricingCopy.supportFaq.map((item) => [item.q, item])
)

function faqItems(
  source: Map<string, { q: string; a: string }>,
  questions: readonly string[]
) {
  return questions.map((q) => {
    const item = source.get(q)
    if (!item) throw new Error(`Missing FAQ: ${q}`)
    return item
  })
}

/** Home page FAQ: what people ask support most, then buying questions. */
export const macwallHomeFaq: readonly { q: string; a: string }[] = [
  ...faqItems(pricingFaqByQuestion, [
    "What can I do for free?",
    "Is it really a one-time payment?",
  ]),
  ...faqItems(supportFaqByQuestion, [
    "Will I be charged when the free trial ends?",
    "Will installing MacWall change my wallpaper?",
  ]),
  ...faqItems(pricingFaqByQuestion, ["Where is my license key?"]),
  ...faqItems(supportFaqByQuestion, [
    "Do I need an account to use my license?",
  ]),
  ...faqItems(pricingFaqByQuestion, [
    "How many Macs does one license cover?",
    "Does Lock Screen video work on every macOS version?",
  ]),
  ...faqItems(supportFaqByQuestion, [
    "Can the desktop and Lock Screen have different wallpapers?",
    "Does the wallpaper keep playing if I quit MacWall or restart?",
    "Do wallpapers have sound?",
    "Why did my wallpaper stop moving?",
    "Can I use a different wallpaper on each display?",
    "I clicked Set Wallpaper and nothing changed. What now?",
    "Will it slow down my Mac or drain the battery?",
    "Can I download the video files?",
    "Is there a Windows or iPad version?",
  ]),
  ...faqItems(pricingFaqByQuestion, [
    "How do I move my license to a new Mac?",
    "Can I get a refund?",
  ]),
  ...faqItems(supportFaqByQuestion, ["How do I remove MacWall?"]),
]
