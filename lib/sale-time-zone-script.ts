import { SALE_TIME_ZONE_COOKIE } from "@/lib/sale.shared"

/**
 * Inline script for the top of <body>: stores the visitor's IANA time zone
 * in the `mw_tz` cookie before first paint, so checkout can end a sale on
 * the visitor's own clock.
 */
export const SALE_TIME_ZONE_SCRIPT = `(function(){try{var z=Intl.DateTimeFormat().resolvedOptions().timeZone;if(z)document.cookie=${JSON.stringify(`${SALE_TIME_ZONE_COOKIE}=`)}+encodeURIComponent(z)+";path=/;max-age=86400;samesite=lax"}catch(e){}})()`
