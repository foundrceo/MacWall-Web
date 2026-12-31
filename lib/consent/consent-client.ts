import { getVisitorCountry } from "@/lib/geo/country-client"

/**
 * Ad / analytics pixel consent.
 *
 * EEA, UK and Swiss visitors (GDPR + ePrivacy) must opt in before ad pixels
 * load. Everyone else gets them by default, except browsers sending Global
 * Privacy Control, which California treats as an opt-out of "sharing".
 */
const STORAGE_KEY = "mw_cookie_consent"
const CHANGE_EVENT = "mw-consent-change"

export type ConsentChoice = "granted" | "denied"

/**
 * EU/EEA members plus the UK and Switzerland, and the parts of Finland and
 * France that Cloudflare reports under a code of their own.
 */
const CONSENT_COUNTRIES = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
  "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK",
  "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
  "AX", "GF", "GP", "MF", "MQ", "RE", "YT",
])

/** Time zones of those countries that don't start with "Europe/". */
const OTHER_EUROPEAN_ZONES = new Set([
  "Atlantic/Azores",
  "Atlantic/Canary",
  "Atlantic/Faroe",
  "Atlantic/Madeira",
  "Atlantic/Reykjavik",
  "Asia/Nicosia",
  "Asia/Famagusta",
  "Africa/Ceuta",
  "Arctic/Longyearbyen",
])

/** Cloudflare's country, written on every page by the Worker (<html data-country>). */
function pageCountry(): string | null {
  const code = document.documentElement.dataset.country?.trim().toUpperCase()
  return code && /^[A-Z]{2}$/.test(code) && code !== "XX" ? code : null
}

/**
 * Without a country on the page or in the cookie, fall back to the browser
 * time zone. Over-asking (e.g. a non-EU European zone) is safe.
 */
export function requiresConsent(): boolean {
  const country = pageCountry() ?? getVisitorCountry()
  if (country && country !== "XX") return CONSENT_COUNTRIES.has(country)
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? ""
    return zone.startsWith("Europe/") || OTHER_EUROPEAN_ZONES.has(zone)
  } catch {
    return false
  }
}

export function globalPrivacyControl(): boolean {
  return (
    typeof navigator !== "undefined" &&
    (navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl === true
  )
}

export function readConsent(): ConsentChoice | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    return value === "granted" || value === "denied" ? value : null
  } catch {
    return null
  }
}

/** Optional cookies that checkout, a pixel or PostHog reads. */
const OPTIONAL_COOKIE =
  /^(?:mw_ttclid|mw_fbc|mw_cs_visit|affonso_referral|affonso_data|_fbp|_fbc|_ttp|_tw(?:clid|pid|sid)|__oppref|__obref|_ga(?:_\w+)?|ph_\w+_posthog)$/

function clearOptionalCookies(): void {
  // Some scripts set theirs on the whole domain, others on this host only.
  const host = window.location.hostname.replace(/^www\./, "")
  for (const part of document.cookie.split(";")) {
    const name = part.split("=")[0].trim()
    if (!OPTIONAL_COOKIE.test(name)) continue
    for (const domain of ["", `; Domain=${host}`, `; Domain=.${host}`]) {
      document.cookie = `${name}=; Path=/; Max-Age=0${domain}`
    }
  }
  // PostHog keeps the same visitor id in here as well, CrispStats its own.
  try {
    for (const key of Object.keys(window.localStorage)) {
      if (/^(?:ph_\w+_posthog|crispstats_vid)$/.test(key)) window.localStorage.removeItem(key)
    }
  } catch {
    // Storage blocked: nothing was kept.
  }
}

export function writeConsent(choice: ConsentChoice | null): void {
  try {
    if (choice) window.localStorage.setItem(STORAGE_KEY, choice)
    else window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage blocked: the choice lasts for this page view only.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
  // Checkout reads these on the server, which can't see the choice. After the
  // event, because PostHog writes its cookie once more when it is switched off.
  if (choice === "denied") clearOptionalCookies()
}

export function subscribeConsent(onChange: () => void): () => void {
  // `storage` fires for every key another tab writes (PostHog persists on each
  // capture), so listen only for the consent key, or two open tabs wake each
  // other forever.
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) onChange()
  }
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener("storage", onStorage)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener("storage", onStorage)
  }
}

/** "allowed" | "blocked" | "ask" (consent region with no choice yet). */
export type AdPixelState = "allowed" | "blocked" | "ask"

export function adPixelState(): AdPixelState {
  if (globalPrivacyControl()) return "blocked"
  const choice = readConsent()
  if (choice === "granted") return "allowed"
  if (choice === "denied") return "blocked"
  return requiresConsent() ? "ask" : "allowed"
}
