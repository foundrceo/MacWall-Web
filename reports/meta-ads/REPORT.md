# MacWall Meta ads: setup and scale

Date: 30 November 2026
Site: https://macwall.app
Repo: MacWall-Web (marketing site, gallery, checkout, licensing). The Mac app is a separate private repo.
Scope: what the website already does for Meta, what is still missing, and the order of work before ad spend.

This folder is the working record for that plan. Secrets (pixel access tokens, CAPI tokens) stay in environment variables. Do not paste them into this file or into chat.

## Product the ads have to pay for

MacWall is a native Mac app for live wallpapers. The site sells one-time licenses. There is no subscription to recover an expensive click later. Annual checkout links are retired and resolve to the one-time Pro license.

| Pack | Devices | Global | India |
| --- | --- | --- | --- |
| Pro | 3 Macs | $12.99 | $4.99 |
| Pro+ | 5 Macs | $19.99 | $7.99 |
| Pro+ plus add-on | 10 Macs | $34.99 | $12.99 |

Prices are set in USD. Stripe Adaptive Pricing can charge another currency. India prices are stored in USD cents and shown on the site in INR.

Paid Meta only works if a purchase costs clearly less than the price after Stripe fees. A workable cost-per-purchase target is about **$4–8** on the global Pro price, and lower wherever the India price is the one being paid. The 5-Mac and 10-Mac packs give more room, so the pixel must send the real order value, not a flat $12.99.

## What the site already does

The browser pixel and the standard funnel events are in the repo. They run only when `NEXT_PUBLIC_META_PIXEL_ID` is a numeric id (5–30 digits). An empty env var turns the pixel off. The id is public by design and is not hardcoded in the tree.

Consent: `AdPixelsGate` in `app/layout.tsx` holds the pixel until cookie consent in the EEA, UK, and Switzerland, and it stays off when the browser sends Global Privacy Control.

| Piece | Where | What it does |
| --- | --- | --- |
| Pixel loader | `components/analytics/meta-pixel.tsx` | Loads `fbevents.js`, calls `fbq('init')`, fires `PageView`. |
| Pixel id | `lib/analytics/meta-config.ts` | Reads `NEXT_PUBLIC_META_PIXEL_ID`. |
| Event names and purchase params | `lib/analytics/meta-shared.ts` | `PageView`, `ViewContent`, `AddToCart`, `InitiateCheckout`, `Purchase`. Value, currency, content id `macwall-pro`. |
| Browser events | `lib/analytics/meta-client.ts` | Fires those events through `fbq`, each with its own random `eventID`. |
| Click id | `lib/analytics/meta-client.ts`, called from `components/analytics/page-view-tracker.tsx` | Saves `fbclid` from the landing URL into `sessionStorage` under `macwall_fbclid`. |
| View content | `components/analytics/page-view-tracker.tsx` | `ViewContent` on marketing page views. |
| Add to cart | `lib/analytics/retargeting.ts` | `AddToCart` for checkout retargeting. |
| Initiate checkout | `components/analytics/tracked-link.tsx`, `components/command-palette/command-palette-dialog.tsx` | `InitiateCheckout` when a buy control is used. |
| Purchase | `components/analytics/purchase-conversion-tracker.tsx` | Browser `Purchase` once per visit on `/activate` and `/thank-you`. A Stripe `session_id` only counts when the server has verified the payment. |
| CAPI env readers | `lib/analytics/meta-server.ts` | Reads `META_CAPI_ACCESS_TOKEN` and `META_CAPI_TEST_EVENT_CODE`. Nothing sends them anywhere. |
| Env names | `.env.example` | Documents the three Meta variables above. |

TikTok is the pattern Meta should follow. Checkout already accepts TikTok match signals (`ttclid`, `_ttp` cookie, IP, user agent) on `CreateMacWallCheckoutInput.tiktok` and stores them on the Stripe session. The Stripe webhook in `supabase/functions/stripe-license-email/index.ts` then sends one server `Purchase` to TikTok, one to X, and one to PostHog. The TikTok browser event and the webhook event share the id `<checkout session id>_Purchase`, so TikTok keeps a single sale.

## What is still missing

Meta cannot optimize toward paying customers with the current wiring.

1. **No Conversions API call.** `META_CAPI_ACCESS_TOKEN` is loaded and unused. The Stripe webhook reports the sale to TikTok and X. It does not report it to Meta. `lib/analytics/meta-server.ts` has no request to `graph.facebook.com`.
2. **The browser Purchase cannot be deduped.** `trackMetaPurchase` mints a random UUID. The TikTok path uses the checkout session id. A later server event needs that same id or Meta will count the sale twice, or drop the match.
3. **The ad click never reaches checkout.** `macwall_fbclid` stays in `sessionStorage`. Checkout metadata has TikTok fields (`tt_ttclid`, `tt_ttp`, `tt_ip`, `tt_ua`) and no Meta fields (`fbc`, `fbp`). The webhook cannot tell Meta which ad click became the buyer.
4. **Match quality is thin.** A reliable Purchase needs the hashed email (the webhook already has it for the license email), the `fbc` click id, the `_fbp` browser cookie, and the client IP and user agent. Email alone rarely matches an ad click.

Until those four are true in Events Manager, extra budget buys clicks the algorithm cannot learn from.

## Order of work

### 1. Finish conversion tracking in this repo

Mirror the TikTok purchase path.

- On the browser, when ad consent allows it, read `fbclid` (and build `fbc` as `fb.1.<timestamp>.<fbclid>`), read the `_fbp` cookie, and send them with checkout the same way TikTok sends `ttclid` and `ttp`.
- Store them on the Stripe Checkout Session metadata (`meta_fbc`, `meta_fbp`, `meta_ip`, `meta_ua`, or the same shape as the TikTok keys).
- Give the browser `Purchase` the event id `<checkout session id>_Purchase`.
- From `supabase/functions/stripe-license-email`, after a paid checkout, POST one `Purchase` to the Conversions API:
  - Graph endpoint: `https://graph.facebook.com/v21.0/<PIXEL_ID>/events`
  - `event_name`: `Purchase`
  - `event_id`: `<checkout session id>_Purchase`
  - `event_time`: unix seconds
  - `action_source`: `website`
  - `user_data`: SHA-256 email, `fbc`, `fbp`, `client_ip_address`, `client_user_agent`
  - `custom_data`: real amount and currency the buyer paid, content id `macwall-pro`
  - `test_event_code` only while `META_CAPI_TEST_EVENT_CODE` is set
- Skip the call when the token or pixel id is missing, and log that skip. Do not fail license email delivery if Meta is down.
- Keep the browser pixel event so Meta can dedupe pixel + server into one purchase.

Production env, set by hand (not in git, not in this report):

- `NEXT_PUBLIC_META_PIXEL_ID` on the website
- `META_CAPI_ACCESS_TOKEN` on the website if any server route sends events, and on the Supabase function that sends the webhook Purchase
- `META_PIXEL_ID` on the Supabase function if the pixel id is not already available there
- `META_CAPI_TEST_EVENT_CODE` only during testing, then remove it

### 2. Confirm the pixel in Meta before spending

In Meta Events Manager, on the MacWall ad account:

- Pixel created, id matches `NEXT_PUBLIC_META_PIXEL_ID`.
- Domain `macwall.app` verified.
- Test Events shows `PageView`, `ViewContent`, `AddToCart`, `InitiateCheckout`, and a server `Purchase` with the same event id as the browser hit.
- Purchase value matches the Stripe amount (12.99, 19.99, or 34.99, or the India price), in the currency charged.
- Aggregated Event Measurement / priority: `Purchase` first.

### 3. Spend only after test purchases show up

Campaign shape for a one-time Mac app:

- Objective: Sales, optimized for `Purchase`.
- One campaign, one ad set to start. Broad people who use Macs, English first, countries where the global price applies. Keep India in its own ad set later so the $4.99 price is not mixed into the $12.99 cost target.
- Creative: the moving desktop itself. Short screen recording, the price on screen, and the line that it is one-time with no subscription.
- Starting budget about **$30–50 per day**. Enough to leave the learning phase, small enough to stop.
- Kill rule: after a few dozen checkouts, stop anything that is not near the $4–8 cost per purchase. Do not raise budget on an ad set that cannot show a matched `Purchase` in Events Manager.

Landing URL is the normal site, `https://macwall.app`, so `fbclid` is on the first page view and the existing page tracker can store it. UTM tags (`utm_source=meta`, `utm_medium=paid`, `utm_campaign=...`) should ride along. Checkout already copies `utm_*` onto the Stripe session.

## Files to change when implementation starts

- `lib/analytics/meta-client.ts` — stable purchase event id, read `_fbp`, build `fbc`, expose match params for checkout.
- `lib/stripe/create-macwall-checkout-session.ts` — accept Meta match signals and write them to session metadata, next to the TikTok block.
- Checkout callers that already pass `tiktok` — pass the Meta payload the same way.
- `supabase/functions/stripe-license-email/index.ts` — `sendMetaPurchase`, called beside `sendTikTokPurchase`.
- `lib/analytics/meta-server.ts` — either grow this into a real sender for Next.js routes, or keep the webhook sender inside the Supabase function (TikTok does both).
- Privacy copy already mentions Meta cookies (`app/(marketing)/legal/cookies/page.tsx`, privacy page). Update it if the server event starts sending hashed email and click ids and the current text does not say that.

## What this folder is for

Save follow-up notes here as the work lands: Events Manager screenshots described in text, test-event results, campaign names, daily spend, cost per purchase, and any change to the kill rule. Keep tokens out.
