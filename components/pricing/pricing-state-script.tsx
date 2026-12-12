import { COUNTRY_COOKIE } from "@/lib/geo/country"
import {
  PRICING_CACHE_KEY,
  PRICING_REVEAL_FALLBACK_MS,
} from "@/lib/pricing/pricing-cache"

/**
 * Runs before first paint, so no visitor ever sees a price that isn't theirs.
 *
 * The HTML always carries the US price ($12.99), which is what crawlers
 * index. A visitor whose country is known to be the US sees it at once.
 * Everyone else gets `<html data-pricing="pending">`: every price is
 * `price-pending:invisible` (space kept, nothing jumps) until
 * MarketingPricingProvider has put the visitor's own price, in their own
 * currency, into the page and sets `data-pricing="ready"`.
 *
 * The country comes from `<html data-country>` (stamped per request by the
 * Cloudflare Worker from `request.cf.country`) or the `mw_country` cookie.
 * Without a fresh cached price for that country, the script starts the
 * `/api/pricing` request now, before React loads, and leaves the promise on
 * `window.__mwPricingFetch` for the provider. A timer reveals whatever is
 * there after a few seconds, so a failed request never hides prices for good.
 */
const PRICING_STATE = `(function(){try{
var d=document.documentElement;
var c=(d.getAttribute("data-country")||"").toUpperCase();
if(!/^[A-Z]{2}$/.test(c)){var m=document.cookie.match(/(?:^|; )${COUNTRY_COOKIE}=([A-Za-z]{2})/);c=m?m[1].toUpperCase():""}
if(c==="US"){d.setAttribute("data-pricing","ready");return}
d.setAttribute("data-pricing","pending");
setTimeout(function(){if(d.getAttribute("data-pricing")==="pending")d.setAttribute("data-pricing","ready")},${PRICING_REVEAL_FALLBACK_MS});
var fresh=false;
try{var e=JSON.parse(localStorage.getItem(${JSON.stringify(PRICING_CACHE_KEY)})||"null");fresh=!!(e&&c&&e.pricing&&e.pricing.country===c&&Date.now()-e.at<864e5)}catch(x){}
if(!fresh&&window.fetch){window.__mwPricingFetch=fetch("/api/pricing"+(c?"?c="+c:""),{credentials:"same-origin",headers:{Accept:"application/json"},cache:"no-store"}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
}catch(e){}})()`

export function PricingStateScript() {
  return <script dangerouslySetInnerHTML={{ __html: PRICING_STATE }} />
}
