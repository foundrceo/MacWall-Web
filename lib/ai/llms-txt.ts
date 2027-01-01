import {
  CURRENCY_NOTE,
  currentPromotionLines,
  licenseSummarySentence,
} from "@/lib/ai/price-facts"
import {
  macwall,
  macwallBatteryPolicy,
  macwallCatalog,
  macwallDepthEffect,
  macwallImportFormatsLabel,
  macwallPlaybackModes,
  macwallRotation,
  macwallSocialProof,
  macwallSupportedMacOS,
  macwallTrial,
  macwallUpdates,
} from "@/lib/macwall-site"

const systemPlayback = macwallPlaybackModes.systemWallpaper
const appPlayback = macwallPlaybackModes.app

/**
 * The summary blockquote and facts at the top of /llms.txt (and the header of
 * /llms-full.txt), built from the product constants and priced for `now`.
 * Kept free of the page registry so it can be unit tested on its own.
 */
export function llmsTxtSummary(now: number = Date.now()): string {
  return `${macwall.name} is a native macOS app for live video wallpapers on the desktop, Lock Screen and screen saver. Choose from a catalog of ${macwallCatalog.liveCountLabel} live wallpaper entries, most labeled 4K, or import your own ${macwallImportFormatsLabel} videos. ${macwallSupportedMacOS.summary} ${systemPlayback.setting} (${systemPlayback.marketing}, ${systemPlayback.minimumMacOS}+) keeps playing after you quit the app. In this mode ${systemPlayback.cpu}. ${appPlayback.setting} (${appPlayback.marketing}, ${appPlayback.minimumMacOS}+) needs MacWall open for desktop playback. Both modes allow a separate Lock Screen video on macOS 26 or later; on Intel Macs, Lock Screen video needs ${systemPlayback.setting}. ${macwallDepthEffect.summary} ${macwallBatteryPolicy.summary} ${macwall.name} is a paid app with a free 3-day trial. ${macwallTrial.summary} ${licenseSummarySentence(now)} No subscription. ${CURRENCY_NOTE} MacWall is independent of Apple, Wallpaper Engine and the similarly named macwall.skin app.`
}

/** Lines under the summary: who publishes it, when facts were reviewed, and any live sale. */
export function llmsTxtFactLines(
  origin: string,
  now: number = Date.now()
): string[] {
  return [
    `Published by ${macwall.name} (${macwall.legalCompanyName}). Canonical site: ${origin}. Current app version: ${macwall.currentVersion} (released ${macwall.currentVersionReleasedIso}). Product information last reviewed: ${macwall.productInfoLastReviewedIso}.`,
    macwallRotation.summary,
    macwallUpdates.summary,
    "The Music page puts the song playing in Apple Music, Spotify or another app that reports it to macOS on the desktop, in 8 scenes and 21 synced lyric styles; lyrics can also appear on the Lock Screen, over apps or in the menu bar. The Notch Hub, off until turned on, includes a file shelf, a clipboard, a timer and other tools, and a floating pill for displays without a notch. Like the rest of the app, they need the free trial or Pro.",
    ...currentPromotionLines(now),
  ]
}

/** The opening of /llms.txt: H1, blockquote summary and fact lines. */
export function llmsTxtHeader(
  origin: string,
  now: number = Date.now()
): string {
  return [
    `# ${macwall.name}`,
    `> ${llmsTxtSummary(now)}`,
    llmsTxtFactLines(origin, now).join("\n\n"),
  ].join("\n\n")
}

/** "63,000+ downloads (installer downloads from macwall.app, as of …)". */
export const llmsTxtUsageFigure = `“${macwallSocialProof.downloadsLine}” (installer downloads from macwall.app, as of ${macwallSocialProof.verifiedOnIso}); it counts downloads, not users`
