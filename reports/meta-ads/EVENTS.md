# Events Manager dataset

Created from the Integrations screen on 30 November 2026. The account had no data connected. Partner cards for Google Tag Manager, Shopify, and WooCommerce stay unused.

## Create dataset

| Field | Value |
| --- | --- |
| Data source | Web |
| Name | MacWall |
| Conversions API checkbox | On. Connects the dataset so server events can sit next to the pixel. |
| Categories | None. MacWall is not a restricted category. |

## After Create

- On "Connect your web data": **Set up Meta pixel**. Leave Conversions API unselected on this step.
- Uncheck **Automatic events**. The site already sends PageView, ViewContent, AddToCart, InitiateCheckout, and Purchase. Automatic events would add a second copy.
- Website: `https://macwall.app`
- Install path: Meta pixel, manual. The site already loads the pixel from `NEXT_PUBLIC_META_PIXEL_ID` in `components/analytics/meta-pixel.tsx`. Do not paste a second base snippet into the repo.
- Pixel id from the wizard: `1688865359614608`. Production build variable and Worker secret `NEXT_PUBLIC_META_PIXEL_ID` were updated on 30 November 2026. The previous build value `1429593925675330` was replaced. Workers build `7cffcc01-2be1-46a0-9bf6-e3c3d03d382c` on `main` succeeded. Do not paste the wizard's base snippet into the site. The loader is already in `components/analytics/meta-pixel.tsx`.
- Step 3, automatic advanced matching: leave **off**, then Done. It scans email and phone fields on the site. Checkout email is typed on Stripe, so the scan does not see the buyer, and the privacy page does not describe that scan.
- A generated Conversions API token goes in `META_CAPI_ACCESS_TOKEN`. Do not write the token into this folder.
- The Conversions API token is stored on the `macwall` Worker as the secret `META_CAPI_ACCESS_TOKEN` (saved 30 November 2026, 23:21). The value is not written in this folder. The Stripe webhook still does not send Purchase to Meta, and that function reads Supabase secrets, not the Worker secret.

## Conversions API wizard

Category: **E-commerce and retail**. Events: Purchase, Initiate checkout, Add to cart, View content. Parameters: value, currency, content_ids, content_type, content_name, email, IP address, user agent, fbc, fbp. Do not select Subscribe, Schedule, Complete registration, or Start trial.
