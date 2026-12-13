import { COUNTRY_COOKIE } from "@/lib/geo/country"
import { PRICING_CACHE_KEY } from "@/lib/pricing/pricing-cache"

/**
 * Runs before first paint and starts the visitor's `/api/pricing` request
 * before React loads, leaving the promise on `window.__mwPricingFetch` for
 * MarketingPricingProvider. Prices are never hidden: the Cloudflare Worker
 * writes the visitor's own price into every price slot of the HTML
 * (lib/pricing/price-slots.ts), and without it the US price shows until the
 * context swaps in (owner, 2026-12-13: a blank button was worse).
 *
 * The country comes from `<html data-country>` (the Worker) or the
 * `mw_country` cookie. US visitors and fresh caches skip the request.
 */
const PRICING_STATE = `(function(){try{
var d=document.documentElement;
var c=(d.getAttribute("data-country")||"").toUpperCase();
if(!/^[A-Z]{2}$/.test(c)){var m=document.cookie.match(/(?:^|; )${COUNTRY_COOKIE}=([A-Za-z]{2})/);c=m?m[1].toUpperCase():""}
if(c==="US")return;
var fresh=false;
try{var e=JSON.parse(localStorage.getItem(${JSON.stringify(PRICING_CACHE_KEY)})||"null");fresh=!!(e&&c&&e.pricing&&e.pricing.country===c&&Date.now()-e.at<864e5)}catch(x){}
if(!fresh&&window.fetch){window.__mwPricingFetch=fetch("/api/pricing"+(c?"?c="+c:""),{credentials:"same-origin",headers:{Accept:"application/json"},cache:"no-store"}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
}catch(e){}})()`

export function PricingStateScript() {
  return <script dangerouslySetInnerHTML={{ __html: PRICING_STATE }} />
}
