/**
 * State of the strip above the marketing navbar (sale or announcement
 * banner), kept as attributes on <html> so CSS (app/globals.css) can lay out
 * the banner and the navbar before React hydrates.
 *
 * - `data-site-banner="dismissed"`: closed this browser session
 *   (sessionStorage), so no strip and no space for it.
 * - `data-site-banner-away`: the page has scrolled, so below 1024px the strip
 *   slides away and the navbar moves up into its place.
 */
export const SITE_BANNER_ATTRIBUTE = "data-site-banner"
export const SITE_BANNER_DISMISSED = "dismissed"
export const SITE_BANNER_AWAY_ATTRIBUTE = "data-site-banner-away"
export const SITE_BANNER_STORAGE_KEY = "mw:site-banner-dismissed"

/**
 * Inline script for the top of <body>: restores a dismissal before first
 * paint, so a closed banner never flashes in and pushes the page down.
 */
/**
 * Before first paint: keep a closed banner closed, and hide it once
 * 12:00am on 1 Dec has passed on this device's clock.
 */
export const SITE_BANNER_RESTORE_SCRIPT = `(function(){try{var z=Intl.DateTimeFormat().resolvedOptions().timeZone;if(z)document.cookie="mw_tz="+encodeURIComponent(z)+";path=/;max-age=86400;samesite=lax"}catch(e){}try{if(sessionStorage.getItem(${JSON.stringify(SITE_BANNER_STORAGE_KEY)})){document.documentElement.setAttribute(${JSON.stringify(SITE_BANNER_ATTRIBUTE)},${JSON.stringify(SITE_BANNER_DISMISSED)});return}}catch(e){}try{var fmt=new Intl.DateTimeFormat("en-US",{timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"});function parts(ms){var o={};fmt.formatToParts(new Date(ms)).forEach(function(p){if(p.type!=="literal")o[p.type]=p.value});return o}var desired=Date.UTC(2026,11,1,0,0,0),utc=desired;for(var i=0;i<3;i++){var p=parts(utc),h=+p.hour;if(h===24)h=0;var asUtc=Date.UTC(+p.year,+p.month-1,+p.day,h,+p.minute,+p.second);var next=desired-(asUtc-utc);if(next===utc)break;utc=next}if(Date.now()>=utc)document.documentElement.setAttribute(${JSON.stringify(SITE_BANNER_ATTRIBUTE)},${JSON.stringify(SITE_BANNER_DISMISSED)})}catch(e){}})()`

export function isSiteBannerDismissed(): boolean {
  try {
    return window.sessionStorage.getItem(SITE_BANNER_STORAGE_KEY) !== null
  } catch {
    return false
  }
}

/** Hides the banner now and for the rest of this browser session. */
export function dismissSiteBanner() {
  document.documentElement.setAttribute(
    SITE_BANNER_ATTRIBUTE,
    SITE_BANNER_DISMISSED
  )
  try {
    window.sessionStorage.setItem(SITE_BANNER_STORAGE_KEY, "1")
  } catch {
    // Private mode or storage blocked: it stays closed until the next load.
  }
}
