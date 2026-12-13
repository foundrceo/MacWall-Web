/**
 * AUTO-GENERATED — do not edit.
 * Built from public-safe website git commits by scripts/generate-changelog.mjs
 */
import type { ChangelogRelease } from "@/lib/changelog/types"

export const webAutoChangelogReleases: readonly ChangelogRelease[] = [
  {
    id: "web-2026-12-13",
    version: "2026.12.13",
    date: "2026-12-13T12:00:00.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "New app recordings on the home and download pages.",
          "New app screenshots across the home page.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "Public changelog page synced with shipping updates.",
          "Smoother animations, rounder cards, clearer plans and buy section.",
          "Faster landing page, app recording in the hero, floating buy pill.",
          "MacWall 4.2 site: rebuilt landing page, 3-99 Mac pricing, licensing copy.",
        ],
      },
    ],
  },
  {
    id: "web-2026-12-07",
    version: "2026.12.7",
    date: "2026-12-07T12:00:00.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "Add logging for skipped TikTok server events.",
          "Add TikTok click ID cookie synchronization on consent.",
        ],
      },
    ],
  },
  {
    id: "web-2026-12-05",
    version: "2026.12.5",
    date: "2026-12-05T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Stop sending custom text to Checkout so Managed Payments can open the session.",
        ],
      },
    ],
  },
  {
    id: "web-2026-12-04",
    version: "2026.12.4",
    date: "2026-12-04T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Meta Ads: send a Lead when a phone visitor emails themselves the link.",
        ],
      },
    ],
  },
  {
    id: "web-2026-12-03",
    version: "2026.12.3",
    date: "2026-12-03T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Drop the unrecorded-creator line from Terms and DMCA pages.",
          "ChatGPT Ads: send each paid checkout to the Conversions API.",
          "Navbar: read scroll position without setState in an effect.",
          "Count each sale once when a buyer reopens /activate.",
        ],
      },
    ],
  },
  {
    id: "web-2026-12-02",
    version: "2026.12.2",
    date: "2026-12-02T12:00:00.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "Add the Meta ads launch notes and the reel files used in the ads.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "Send the license key for any Mac count, including 100%-off orders.",
        ],
      },
    ],
  },
  {
    id: "web-2026-12-01",
    version: "2026.12.1",
    date: "2026-12-01T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Public changelog page synced with shipping updates.",
          "Sell Pro+ from 5 Macs and end Black Friday at the visitor's local midnight.",
        ],
      },
    ],
  },
  {
    id: "web-2026-11-30",
    version: "2026.11.30",
    date: "2026-11-30T12:00:00.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "Add a reviewed website wallpaper upload (#15).",
        ],
      },
      {
        kind: "improvements",
        items: [
          "Send each paid checkout to Meta as one server Purchase.",
        ],
      },
    ],
  },
  {
    id: "web-2026-11-28",
    version: "2026.11.28",
    date: "2026-11-28T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Public changelog page synced with shipping updates.",
        ],
      },
    ],
  },
  {
    id: "web-2026-11-27",
    version: "2026.11.27",
    date: "2026-11-27T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Public changelog page synced with shipping updates.",
          "Approving a community upload sets wallpapers.has_audio.",
        ],
      },
    ],
  },
  {
    id: "web-2026-11-26",
    version: "2026.11.26",
    date: "2026-11-26T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Lost your key?: the website's requests are trusted, and each visitor is limited on their own IP.",
          "Upload review: an earlier approved copy no longer blocks Approve in the Pending view.",
          "License server: Send My Key matches only the exact purchase email, and unlinks are limited per key.",
        ],
      },
    ],
  },
  {
    id: "web-2026-11-25",
    version: "2026.11.25",
    date: "2026-11-25T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Wallpaper page: Report wallpaper opens a short form with a required reason, sent to the support inbox.",
          "Upload review: every rejection gives the uploader a reason, approving flags doubtful rights, wrong categories and duplicates.",
          "License server: 'nothing paid yet' while the app polls after Buy is a 200, not a 404.",
          "Checkout: card-testing brakes (shared rate limit, Turnstile, close a session after repeated failed cards), all off until configured.",
          "Lost key: buyers can have their key emailed again, from the app or the contact page.",
          "License server: Unlink frees the Mac's slot; Settings can ask how many Macs use a key.",
          "License server: this copy matches the live v39 again (claim_checkout).",
        ],
      },
    ],
  },
  {
    id: "web-2026-11-15",
    version: "2026.11.15",
    date: "2026-11-15T12:00:00.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "Affiliate partner entry points in navigation and footer.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "Campaign sender: optional parallel sending for a fast campaign.",
        ],
      },
    ],
  },
  {
    id: "web-2026-11-14",
    version: "2026.11.14",
    date: "2026-11-14T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Reel refunds keep the license; real refunds still revoke it.",
          "Rebuild the email system on one shared layout.",
        ],
      },
    ],
  },
  {
    id: "web-2026-11-12",
    version: "2026.11.12",
    date: "2026-11-12T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Pro popup: shorter, tidier, above the banners.",
          "Bottom CTA: load the aurora ribbons before anyone scrolls there.",
          "Drop cached prices when the visitor's sale changes.",
        ],
      },
    ],
  },
  {
    id: "web-2026-11-07",
    version: "2026.11.7",
    date: "2026-11-07T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Public changelog page synced with shipping updates.",
        ],
      },
    ],
  },
  {
    id: "web-2026-11-06",
    version: "2026.11.6",
    date: "2026-11-06T12:00:00.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "Fill in copy for the new collections, trim long titles, say regular price in AI answers.",
          "SEO, AEO and GEO overhaul: redirects, media, facts, structured data, new hubs.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "Homepage: drop the link rows and What is MacWall block; catalog label 1,000+.",
          "Black Friday for checkout-only leads, wider Diwali audience, Nov 7 schedule.",
          "Black Friday email for trial users.",
        ],
      },
    ],
  },
  {
    id: "web-2026-11-05",
    version: "2026.11.5",
    date: "2026-11-05T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Refresh cached prices when a sale starts or ends.",
          "Black Friday sale: 30% off sitewide until Dec 1.",
        ],
      },
    ],
  },
  {
    id: "web-2026-10-30",
    version: "2026.10.30",
    date: "2026-10-30T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Report Send to my Mac to TikTok as CompleteRegistration.",
          "Rewrite legal pages and claims to match what MacWall does.",
        ],
      },
    ],
  },
  {
    id: "web-2026-10-28",
    version: "2026.10.28",
    date: "2026-10-28T12:00:00.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "Homepage redesign: PostMesh footer and CTA, testimonials, new bento.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "Playback modes as MacWall Native and MacWall Player.",
        ],
      },
    ],
  },
  {
    id: "web-2026-10-27",
    version: "2026.10.27",
    date: "2026-10-27T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Free tools: wallpaper resizer, screen resolution checker, colour palette.",
          "Share images cache for a year; allowlist the public IndexNow key in gitleaks.",
          "SEO, AEO and GEO pass: crawlable galleries, Markdown for agents, share cards.",
        ],
      },
    ],
  },
  {
    id: "web-2026-10-24",
    version: "2026.10.24",
    date: "2026-10-24T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Set on Mac: the \"MacWall didn't open?\" hint only when it really didn't.",
          "Wallpaper pages share their poster at 1200×630.",
        ],
      },
    ],
  },
  {
    id: "web-2026-10-23",
    version: "2026.10.23",
    date: "2026-10-23T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Site copy: macOS 15 requirement reads cleanly; Pro+ prices say one-time.",
          "Purchase_completed lands on the Mac that opened checkout, once per purchase.",
          "Installer downloads from cdn.macwall.app; the update feed keeps minimum_version.",
          "Support pushes work again: macwall-apns accepts verified server keys; replies keep the push alive on the Worker.",
          "Require patched Node.js 24.22.1 (October 2026 security release).",
        ],
      },
      {
        kind: "fixes",
        items: [
          "Audit fixes: a pinned installer version never gets another build; Auth hiccups don't lock out pushes.",
        ],
      },
    ],
  },
  {
    id: "web-2026-10-21",
    version: "2026.10.21",
    date: "2026-10-21T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Tidy comments and docs.",
          "Public changelog page synced with shipping updates.",
        ],
      },
    ],
  },
  {
    id: "web-2026-10-17",
    version: "2026.10.17",
    date: "2026-10-17T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Checkout stores the Mac install that opened it on the pending license.",
          "Send TikTok ad clicks to the full homepage.",
          "Cut Workers KV writes; a failed KV write no longer fails a request.",
          "Production-only Cloudflare Worker; cache the landing pages.",
          "Sharp catalog thumbs on Cloudflare: CatalogImage writes its own srcset.",
          "Route macwall.app and www to the Worker with zone routes.",
          "Serve macwall.app from Cloudflare: custom domains and Cron Triggers.",
          "Redirect www.macwall.app to the apex in next.config.",
          "Cloudflare: real visitor country and IP, preview hostname, /discord redirect.",
          "Deploy the Cloudflare Worker with wrangler instead of the cf CLI.",
        ],
      },
      {
        kind: "fixes",
        items: [
          "Fix TikTok conversion tracking end to end.",
        ],
      },
    ],
  },
  {
    id: "web-2026-10-16",
    version: "2026.10.16",
    date: "2026-10-16T12:00:00.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "Add paid Windows early-access waitlist and banner.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "Refund policy: one 7-day window for every license.",
          "Accurate product claims, honest comparison pages, one page per intent.",
          "Remove the Windows waitlist; MacWall is Mac-only for now.",
          "Windows waitlist: one Pro license for Mac and Windows.",
          "Set the money-back guarantee to 7 days.",
          "Public changelog page synced with shipping updates.",
        ],
      },
    ],
  },
  {
    id: "web-2026-10-14",
    version: "2026.10.14",
    date: "2026-10-14T12:00:00.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "Add 50% win-back email for trial users who never bought.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "Win-back subject leads with the 24-hour expiry; exact candidate counts.",
        ],
      },
    ],
  },
  {
    id: "web-2026-10-11",
    version: "2026.10.11",
    date: "2026-10-11T12:00:00.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "Increase gallery search shortcut touch target.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "Remove hidden pricing action from keyboard navigation.",
        ],
      },
    ],
  },
  {
    id: "web-2026-10-10",
    version: "2026.10.10",
    date: "2026-10-10T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Improve mobile previews and protect download email delivery.",
          "Clarify public asset licenses and improve download email feedback.",
        ],
      },
      {
        kind: "fixes",
        items: [
          "Fix SVG trace animation and footer text contrast.",
        ],
      },
    ],
  },
  {
    id: "web-2026-10-07",
    version: "2026.10.7",
    date: "2026-10-07T12:00:00.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "Gallery, category and collection pages: Download free button and sticky bar.",
          "Public wallpaper gallery with search, SEO, and app deep links.",
          "New share image: headline beside a Mac screen with a live wallpaper.",
          "Hero: new app video, 1080p on wide screens, played at 0.75x.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "Get Pro: money-back guarantee and key-by-email lines under every button.",
          "Wallpaper banner: free trial first for browsers that never downloaded.",
          "Install guide: step 4 shows where Try Free is on the first-run paywall.",
          "Send to my Mac: one button, the email field opens in a pop-up.",
          "Help center: topic cards, search, still-stuck contact; help in ⌘K.",
          "Clearer pricing cards, benefits, and upgrade prompts.",
          "Discord members get 10% off on the pricing page.",
          "Phones and Windows: email me the download link; Set on Mac per device.",
          "Hero video: play at 0.6x.",
        ],
      },
    ],
  },
  {
    id: "web-2026-10-06",
    version: "2026.10.6",
    date: "2026-10-06T12:00:00.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "Homepage: new hero, navbar, category strip and License pop-up.",
          "Homepage: every feature, one rhythm; support FAQ; new 404 and error pages.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "Install guide: double-click animation on the DMG in step 1.",
          "Install guide after download, CTA lab.",
          "Homepage: features as rows, Apple-style footer, design labs.",
          "Everything in the app: no scroll-in animation.",
          "Homepage: Playback as a moments table, cleaner feature grid, fewer sections.",
        ],
      },
    ],
  },
  {
    id: "web-2026-10-05",
    version: "2026.10.5",
    date: "2026-10-05T12:00:00.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "New MacWall icon on the site: favicons, touch icons, email logo.",
        ],
      },
    ],
  },
  {
    id: "web-2026-10-03",
    version: "2026.10.3",
    date: "2026-10-03T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Set on Mac opens the app: top-level macwall:// link, not a hidden iframe.",
          "App update email: send-app-update-emails function.",
        ],
      },
    ],
  },
  {
    id: "web-2026-10-02",
    version: "2026.10.2",
    date: "2026-10-02T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "License email: restore the original footnote.",
          "Cashfree: email the key only for orders whose email the buyer typed.",
          "Rights declaration, moderation log and honest attribution on the website.",
          "Wallpaper pages: credit real uploaders only, drop the MacWall catalog label.",
          "Stop asking customers to wait before disputing a charge.",
        ],
      },
    ],
  },
  {
    id: "web-2026-10-01",
    version: "2026.10.1",
    date: "2026-10-01T12:00:00.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "Add cookie consent for EEA/UK/CH and honor Global Privacy Control.",
          "Add a Contact page with support, billing and company details.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "Fill remaining legal gaps: trial, submissions, cookies, vendors, DMCA agent.",
          "Complete the legal pages and show terms at the point of sale.",
          "Show only real social proof and true catalog numbers.",
        ],
      },
    ],
  },
  {
    id: "web-2026-09-28",
    version: "2026.9.28",
    date: "2026-09-28T12:00:00.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "Performance: static gallery, lazy palette/modal, leaner preloads.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "Pricing: never show a bare $ for non-US currencies.",
          "Send phones and Windows to the send-to-Mac hero instead of the DMG.",
          "Set on Mac opens the app in place, never redirects or auto-downloads.",
          "Player: LCP poster fetchpriority + stuck-timer master fallback.",
          "Checkout hygiene: keep bots out, prune dead pending licenses.",
          "Faster checkout when upgrading to Pro.",
          "Stop serving full-res wallpaper masters; show ≈ USD beside local price (#2).",
          "Pricing page redesign, prerendered with full content.",
          "Limited-time sale banner with responsive layout.",
          "SEO/AEO/GEO: 45 wallpaper collections, richer wallpaper pages, answer-first guides (#1).",
          "Checkout: stop prefilling customer_email so every buyer gets the local-currency option.",
          "Checkout: look up the visitor's country by IP when geo headers are missing.",
          "Stop queueing legacy checkout_started recovery rows.",
          "Use discount@macwall.app for reel refund email.",
          "Reply-To support on license emails.",
        ],
      },
      {
        kind: "fixes",
        items: [
          "Fix wallpaper previews, Set on Mac deep link, dev preview headers.",
        ],
      },
    ],
  },
  {
    id: "web-2026-09-26",
    version: "2026.9.26",
    date: "2026-09-26T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Tighten conversion email CTAs and attribute checkout clicks.",
        ],
      },
    ],
  },
  {
    id: "web-2026-09-20",
    version: "2026.9.20",
    date: "2026-09-20T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Allowlist WALL50 so the 50% email offer auto-applies at checkout.",
          "Capture known emails on checkout so abandoned sessions can be recovered.",
        ],
      },
    ],
  },
  {
    id: "web-2026-09-19",
    version: "2026.9.19",
    date: "2026-09-19T12:00:00.000Z",
    sections: [
      {
        kind: "fixes",
        items: [
          "Creators tracker, skeleton reveal system, grouped nav, portal popup fix.",
        ],
      },
    ],
  },
  {
    id: "web-2026-09-18",
    version: "2026.9.18",
    date: "2026-09-18T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Creator rebuild, instant pricing, capsule buttons, docs polish.",
        ],
      },
    ],
  },
  {
    id: "web-2026-09-15",
    version: "2026.9.15",
    date: "2026-09-15T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "MacWall Assist live support chat improvements.",
        ],
      },
    ],
  },
  {
    id: "web-2026-09-14",
    version: "2026.9.14",
    date: "2026-09-14T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Restore throttled email crons after Resend Pro backfill.",
          "Pause trial and recovery mail crons until license keys catch up.",
          "Scan newest paid licenses when backfilling missing key emails.",
          "Mail trial-ended conversion offers only to people who did not buy.",
          "Tighten pricing hero copy to a one-line conversion pitch.",
          "Ship the Geist marketing site with shared dashed chrome.",
        ],
      },
      {
        kind: "fixes",
        items: [
          "Fix license key emails failing behind Resend 429s.",
        ],
      },
    ],
  },
  {
    id: "web-2026-09-12",
    version: "2026.9.12",
    date: "2026-09-12T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Ship landing refresh, Bend, Stealth CTA, and pricing polish.",
        ],
      },
    ],
  },
  {
    id: "web-2026-09-08",
    version: "2026.9.8",
    date: "2026-09-08T12:00:00.000Z",
    sections: [
      {
        kind: "fixes",
        items: [
          "Fix conversion funnel: checkout errors, CTAs, copy, and performance.",
        ],
      },
    ],
  },
  {
    id: "web-2026-09-06",
    version: "2026.9.6",
    date: "2026-09-06T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Remove website visitor chat and public wallpaper upload so support stays in the app.",
        ],
      },
    ],
  },
  {
    id: "web-2026-08-30",
    version: "2026.8.30",
    date: "2026-08-30T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Public changelog page synced with shipping updates.",
          "Align the site catalog with the nine app categories.",
        ],
      },
    ],
  },
  {
    id: "web-2026-08-27",
    version: "2026.8.27",
    date: "2026-08-27T12:00:00.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "Feat: add canonical AI GEO content.",
        ],
      },
    ],
  },
  {
    id: "web-2026-08-09",
    version: "2026.8.9",
    date: "2026-08-09T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Raise site minimum to macOS 15 for MacWall 3.5.",
          "Overhaul marketing copy, pricing UX, and hero assets for conversion.",
        ],
      },
    ],
  },
  {
    id: "web-2026-08-08",
    version: "2026.8.8",
    date: "2026-08-08T12:00:00.000Z",
    sections: [
      {
        kind: "fixes",
        items: [
          "Fix checkout recovery mail for failed and abandoned payments.",
        ],
      },
    ],
  },
  {
    id: "web-2026-08-07",
    version: "2026.8.7",
    date: "2026-08-07T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Remove one-off recovery backfill artifacts now that sends are automatic.",
          "Ship Apple-style license and recovery emails end-to-end.",
          "Call macwall-apns with an explicit service-role fetch.",
        ],
      },
      {
        kind: "fixes",
        items: [
          "Fix checkout recovery so conversion mail actually sends.",
        ],
      },
    ],
  },
  {
    id: "web-2026-08-06",
    version: "2026.8.6",
    date: "2026-08-06T12:00:00.000Z",
    sections: [
      {
        kind: "improvements",
        items: [
          "Show one social-proof toast at a time instead of stacking.",
          "Public changelog page synced with shipping updates.",
        ],
      },
    ],
  },
  {
    id: "web-2026-08-04",
    version: "2026.8.4",
    date: "2026-08-04T12:00:00.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "Public wallpaper gallery with search, SEO, and app deep links.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "Clearer pricing cards, benefits, and upgrade prompts.",
        ],
      },
      {
        kind: "fixes",
        items: [
          "Fix blank wallpaper player caused by expired ISR signed URLs.",
          "Fix gallery Back wiping Show more and jumping to the footer.",
        ],
      },
    ],
  },
  {
    id: "web-2026-08-03",
    version: "2026.8.3",
    date: "2026-08-03T12:00:00.000Z",
    sections: [
      {
        kind: "features",
        items: [
          "Add legal hub and policy pages.",
          "Add social proof popups.",
        ],
      },
      {
        kind: "improvements",
        items: [
          "MacWall Assist live support chat improvements.",
          "Remove copyrighted wallpaper from catalog.",
          "Update license.",
          "Cleanup site copy.",
          "Speed up the site a bit.",
          "Public changelog page synced with shipping updates.",
          "Tweak social proof toasts.",
          "Tweak social proof timing.",
          "Tweak license modal.",
          "Tweak hero license modal.",
        ],
      },
      {
        kind: "fixes",
        items: [
          "Fix pricing review avatar build by using name in alt text.",
          "Fix marketing links.",
          "Fix blog thumbs.",
        ],
      },
    ],
  },
]
