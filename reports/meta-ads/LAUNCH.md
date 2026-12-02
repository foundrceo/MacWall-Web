# Meta Reels campaign: launch state

Updated 1 December 2026. Account MacWall Ads (`act=1440439521411288`).

## Update, 2 December 2026

- Events Manager, dataset MacWall: **Conversions API with Meta** (Meta-hosted) connected and active, next to the existing Supabase webhook CAPI. **Automatic events** turned off, so Meta no longer guesses button clicks as events.
- Code `a8947d9`: the ad pixels (Meta, TikTok, X, GA, Affonso) no longer load or fire on URLs that carry a license key, email or token (`/activate?key=`, `/checkout/continue`, `/unsubscribe`, `/auth`, `/thank-you`, `/open`, `/support`). `/activate?session_id=cs_…` still fires the browser Purchase. PageView now carries an event ID for dedup; in-app navigations send their own PageView.
- Privacy and cookie policies (effective 2 December 2026) say the Meta Pixel may send a hashed email typed into a site form. That covers **Automatic advanced matching, email only**.
- Promo code PRINCEDISC100 (100% off, unlimited): owner chose to keep it active (2 Dec).
- Ads: all Active since 06:30 ET 1 Dec, $0 spend and 0 impressions as of 01:04 ET 2 Dec. No account issues, billing OK. Recheck around noon ET; contact Meta support if still $0.

## Update, later on 1 December 2026

- All 10 ads published, Reel 07 included. Advantage+ placements on (all placements).
- Each ad uses the original 9:16 reel for Reels/Stories and a 4:5 centre crop (`reels/feed-4x5/`) for the Feeds group. Reel 07 is the reverse: original 4:5 for feeds, a 9:16 blurred-fill version (`reels/stories-9x16/`) for Stories/Reels.
- Identity: Facebook Page MacWall, Instagram @macwallapp_ (linked to the Page and the MacWall Ads ad account in Business settings), Threads "Use Instagram account". A separate Threads account was not added (owner skipped it).
- Enhancements per ad: Enhance CTA on; Add video effects, Video touch-ups and Text improvements off; Flex media, Relevant comments and Add details to ad layout on.
- Engage-through attribution could not be applied: Meta locks attribution after an ad set is created. It needs a new ad set if wanted later.
- Fixed two mismatched ads: the ad named Reel 01 now plays 01-btw, and Reel 03 plays 03-bmw.

## Published 1 December 2026 (first publish)

Campaign, ad set and 9 ads published at $40/day after owner approval; they were in Meta ad review ("Processing") at publish time. `Reel 07 — F1 cars 4:5` stays in draft: its 4:5 video fails the Stories placement. Placements were narrowed to Instagram and Facebook Stories and Reels plus WhatsApp Status, because Meta rejected 9:16 video for feed placements.

## Built in Ads Manager

| Level | Setting |
| --- | --- |
| Campaign | `MacWall — Purchase — Reels — tier 1`. Sales, auction, ad set budget. |
| Ad set | `Mac — English — tier 1 — broad`. Website, Maximise conversions, dataset MacWall `1688865359614608`, event **Purchase**. |
| Attribution | 7-day click only. Engage-through and view-through set to None. |
| Budget | $40/day (owner confirmed). |
| Locations | US, CA, AU, NZ, AE. EEA, UK and CH wait for the consent fix. Singapore needs advertiser verification. |
| Audience | Advantage+ audience on, min age 18. Locations stay a hard limit. |
| Placements | Manual: Instagram Stories, Instagram Reels, Facebook Stories, Facebook Reels, WhatsApp Status. Feeds, in-stream, search and Audience Network off. AI creative enhancements off, no AI-generated images. |
| Ads | 10, one per reel: `Reel 01` … `Reel 11` (no 05, it is landscape). CTA Download, URL `https://macwall.app/?utm_source=meta&utm_medium=paid&utm_campaign=purchase_tier1`, URL params `utm_content={{ad.name}}&utm_term={{adset.name}}`. |

Primary text: `Your MacBook, but alive. 1,000+ live 4K wallpapers for your desktop, Lock Screen and screen saver. Try it free for 24 hours, then $12.99 once. No subscription.`
Headline: `Live wallpapers for Mac`. Description: `One-time license. No subscription.`

All 10 vertical reels are uploaded to the ad account media library. `05-bmw` is landscape (1660×1078) and was not uploaded.

## Still open before Publish

1. **Reel 07.** Re-export it at 9:16 (pad the 4:5 frame) and publish it, or leave it in draft.
2. **EEA, UK and CH consent, before adding Europe.** The Supabase webhook sends the hashed email to Meta for every buyer, ignoring the cookie choice (`supabase/functions/stripe-license-email/index.ts:236-238,1027`). Store consent in Stripe metadata and skip `em` without it. The EU ad set also needs a public advertiser and payer name.
3. **Purchase double count: fixed and deployed** in `fa55fec` (Workers Builds succeeded 1 Dec). The license email's Activate link and `/thank-you` no longer fire a browser Purchase. Run one test purchase and confirm Events Manager shows one deduplicated Purchase.
4. **Typeable promo codes.** `allow_promotion_codes: true`. PRINCEDISC100 (100% off, unlimited, 33 uses), INDIA50 (50% off forever, no country limit), BLACKFRIDAY (valid until 2 Dec 08:00 UTC). Deactivate or cap in Stripe before paid traffic.
5. **Third-party IP in every reel.** BMW, Red Bull F1, Warner Bros Harry Potter, Rockstar GTA 6, Demon Slayer. Meta review can reject them, and rights-holder reports can restrict the ad account. Keep each reel in its own ad so one takedown does not stop the rest.
6. **Instagram account not connected** to the ad account. Connecting it lets ads run as @macwall instead of the Facebook Page, and lets existing reels run with their likes and comments.

## Kill rule

Stop an ad that is not near $4–8 cost per purchase after a few dozen checkouts. Do not raise the budget more than 20% a day while the ad set is learning.
