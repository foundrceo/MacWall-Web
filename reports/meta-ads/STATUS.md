# Where the Meta setup stands

Updated: 30 November 2026, after Account overview showed every check green.
Account: MacWall Ads (`act=1440439521411288`). Currency: USD. Page, email, phone, and payment method are confirmed.

## Done

- Facebook Page
- Ad account country United States, currency USD
- Payment method saved
- Page access confirmed
- Email verified
- Phone verified
- Account can publish a campaign

## Do not click

- **Set up auto-apply** / automatic adjustments. That lets Meta change budgets and audiences on its own. Leave it off until a campaign has real purchase data.

## Still left before spending

1. Events Manager: a pixel for macwall.app, domain verified.
2. The website still does not send Purchase through the Conversions API. The browser pixel events exist. The Stripe webhook tells TikTok and X about a sale, and it does not tell Meta. `fbclid` is saved in the browser and never reaches checkout.
3. Pixel id and Conversions API token go in production env, not in this folder and not in chat.
4. A test purchase must show in Events Manager as one Purchase, with the real amount, before the daily budget goes up.
5. First campaign, only after that test: Sales, optimized for Purchase, attribution **7-day click**, one ad set, about $30–50/day. Landing URL `https://macwall.app`.

## Cost target

Pro is a one-time $12.99 (India $4.99). A workable cost per purchase on the global price is about $4–8. Stop an ad set that is not near that after a few dozen checkouts.
