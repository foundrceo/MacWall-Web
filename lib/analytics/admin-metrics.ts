import type { SupabaseClient } from "@supabase/supabase-js"

import {
  estimateSessions,
  PAGE_VIEW_SAMPLE_RATE,
  PAGE_VIEW_SAMPLED_SINCE,
  pageViewWeight,
  sessionIsSampled,
} from "@/lib/analytics/sampling"

export type AnalyticsEventRow = {
  id?: string
  event_name: string
  created_at?: string
  path?: string | null
  metadata?: {
    location?: string
    page?: string
    country?: string
    audience?: string
    promo_code?: string
    device?: string
    visit_source?: string
  } | null
  session_id?: string | null
}

export type DailyRow = { day: string; event_name: string; count: number }
export type LocationCountRow = { location: string; count: number }
export type CountryCountRow = { country: string; count: number }

export type IndiaAudienceMetrics = {
  pageViews: number
  uniqueSessions: number
  pricingClicks: number
  ctaClicks: number
  announcementClicks: number
}

/** "Set on Mac" is stored as a download_click, but it opens the app. */
const OPENS_APP_LOCATION = "wallpaper_detail_set_on_mac"

/** A click that fetches the installer. */
export function isInstallerClick(
  row: Pick<AnalyticsEventRow, "event_name" | "metadata">
): boolean {
  return (
    row.event_name === "download_click" &&
    row.metadata?.location !== OPENS_APP_LOCATION
  )
}

const PAGE_SIZE = 1000

/**
 * Pages by the last row read, not an offset: rows that share a timestamp are
 * never skipped or repeated, and a late page costs the same as the first.
 */
export async function fetchEventsInRange(
  supabase: SupabaseClient,
  sinceIso: string,
  eventNames?: string[]
): Promise<AnalyticsEventRow[]> {
  const rows: AnalyticsEventRow[] = []
  let last: AnalyticsEventRow | null = null

  while (true) {
    let query = supabase
      .from("site_analytics_events")
      .select("id,event_name,created_at,path,metadata,session_id")
      // Passed back exactly as received: it carries microseconds.
      .gte("created_at", last?.created_at ?? sinceIso)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .limit(PAGE_SIZE)

    if (last) {
      query = query.or(
        `created_at.gt."${last.created_at}",and(created_at.eq."${last.created_at}",id.gt.${last.id})`
      )
    }
    if (eventNames?.length) {
      query = query.in("event_name", eventNames)
    }

    const { data, error } = await query
    if (error) throw new Error(error.message)

    const batch = (data ?? []) as AnalyticsEventRow[]
    rows.push(...batch)

    if (batch.length < PAGE_SIZE) break
    last = batch[batch.length - 1]
  }

  return rows
}

export async function fetchLatestEventAt(
  supabase: SupabaseClient
): Promise<string | null> {
  const { data, error } = await supabase
    .from("site_analytics_events")
    .select("created_at")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return data?.created_at ?? null
}

const COUNTED_EVENTS = [
  "page_view",
  "download_click",
  "download_redirect",
  "pricing_click",
  "cta_click",
  "checkout_started",
  "checkout_abandoned",
  "purchase_complete",
  "wallpaper_like",
] as const

async function countEvents(
  supabase: SupabaseClient,
  eventName: string,
  sinceIso: string
): Promise<number> {
  let query = supabase
    .from("site_analytics_events")
    .select("id", { count: "exact", head: true })
    .eq("event_name", eventName)
    .gte("created_at", sinceIso)
  // Seeing or closing the purchase banner was stored as a cta_click; it isn't one.
  if (eventName === "cta_click") {
    query = query.or(
      "metadata->>source.is.null,metadata->>source.not.in.(wallpaper_purchase_banner_shown,wallpaper_purchase_banner_dismiss)"
    )
  }
  if (eventName === "download_click") {
    query = query.or(
      `metadata->>location.is.null,metadata->>location.neq.${OPENS_APP_LOCATION}`
    )
  }
  const { count, error } = await query
  if (error) throw new Error(error.message)
  return count ?? 0
}

/** Page views in the range, with the sampled days scaled back up. */
async function countPageViews(
  supabase: SupabaseClient,
  sinceIso: string
): Promise<number> {
  const weight = pageViewWeight(PAGE_VIEW_SAMPLED_SINCE)
  if (sinceIso >= PAGE_VIEW_SAMPLED_SINCE) {
    return (await countEvents(supabase, "page_view", sinceIso)) * weight
  }
  const [all, sampled] = await Promise.all([
    countEvents(supabase, "page_view", sinceIso),
    countEvents(supabase, "page_view", PAGE_VIEW_SAMPLED_SINCE),
  ])
  return all - sampled + sampled * weight
}

export async function fetchEventNameCounts(
  supabase: SupabaseClient,
  sinceIso: string
): Promise<Array<{ event_name: string; count: number }>> {
  const counts = await Promise.all(
    COUNTED_EVENTS.map(async (eventName) => ({
      event_name: eventName,
      count:
        eventName === "page_view"
          ? await countPageViews(supabase, sinceIso)
          : await countEvents(supabase, eventName, sinceIso),
    }))
  )
  return counts.filter((row) => row.count > 0).sort((a, b) => b.count - a.count)
}

export async function fetchDailyCounts(
  supabase: SupabaseClient,
  sinceIso: string
): Promise<DailyRow[]> {
  const { data, error } = await supabase.rpc("admin_analytics_daily_counts", {
    p_since: sinceIso,
  })

  if (!error && Array.isArray(data)) {
    return data.map((row) => {
      const day = String((row as { day: string }).day).slice(0, 10)
      const event_name = String((row as { event_name: string }).event_name)
      const count = Number((row as { count: number | string }).count)
      return {
        day,
        event_name,
        count: event_name === "page_view" ? count * pageViewWeight(day) : count,
      }
    })
  }

  return []
}

export function buildTopPageViews(
  rows: AnalyticsEventRow[],
  limit = 12
): Array<{ path: string; count: number }> {
  const totals = new Map<string, number>()

  for (const row of rows) {
    if (row.event_name !== "page_view") continue
    const path =
      (typeof row.metadata?.page === "string" && row.metadata.page) ||
      row.path ||
      ""
    if (!path) continue
    totals.set(path, (totals.get(path) ?? 0) + pageViewWeight(row.created_at))
  }

  return [...totals.entries()]
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
}

export function buildDownloadFunnel(rows: AnalyticsEventRow[]) {
  let clicks = 0
  let redirects = 0
  const clickSessions = new Set<string>()
  const uniqueRedirectSessions = new Set<string>()

  for (const row of rows) {
    if (isInstallerClick(row)) {
      clicks += 1
      if (row.session_id) clickSessions.add(row.session_id)
    }
    if (row.event_name === "download_redirect") {
      redirects += 1
      if (row.session_id) uniqueRedirectSessions.add(row.session_id)
    }
  }

  // By session: direct links to the installer have no click, so redirects
  // divided by clicks can pass 100%.
  const reached = [...clickSessions].filter((id) =>
    uniqueRedirectSessions.has(id)
  ).length
  const completionRate =
    clickSessions.size > 0
      ? Math.round((reached / clickSessions.size) * 100)
      : 0

  return {
    clicks,
    redirects,
    uniqueRedirectSessions: uniqueRedirectSessions.size,
    completionRate,
  }
}

export function buildClicksByLocation(
  rows: AnalyticsEventRow[],
  eventName: "download_click" | "pricing_click"
): LocationCountRow[] {
  const totals = new Map<string, number>()

  for (const row of rows) {
    if (row.event_name !== eventName) continue
    if (eventName === "download_click" && !isInstallerClick(row)) continue
    const location =
      typeof row.metadata?.location === "string" && row.metadata.location.trim()
        ? row.metadata.location.trim()
        : "unknown"
    totals.set(location, (totals.get(location) ?? 0) + 1)
  }

  return [...totals.entries()]
    .map(([location, count]) => ({ location, count }))
    .sort((a, b) => b.count - a.count)
}

/** Fewer sessions than this and no share is given. */
const MIN_PURCHASE_SESSIONS = 10

/**
 * Of the site sessions with a purchase event, how many had a download click
 * before it. Two totals, nothing else is returned.
 *
 * sessions    distinct session ids with a purchase_complete in the range
 * afterClick  those whose first download click in the range is strictly before
 *             their first purchase_complete; the same time proves no order
 *
 * A row without a usable time or session id is left out of both.
 *
 * A click is not a finished download, and the order proves no cause. Not all
 * buyers: the event is sent when a buyer comes back to /activate within 48
 * hours of paying, and a click in another browser or before the range isn't
 * seen. Not a consent group either: the site's own analytics store this id
 * for every visitor.
 *
 * A purchase row also carries its Stripe checkout reference in `metadata`.
 * This doesn't read it.
 */
export function countPurchaseSessionsAfterClick(
  rows: readonly AnalyticsEventRow[],
  purchases: readonly AnalyticsEventRow[]
): { sessions: number; afterClick: number } | null {
  const firstClick = firstSeen(rows.filter(isInstallerClick))
  const firstPurchase = firstSeen(
    purchases.filter((row) => row.event_name === "purchase_complete")
  )
  if (firstPurchase.size < MIN_PURCHASE_SESSIONS) return null

  let afterClick = 0
  for (const [id, purchasedAt] of firstPurchase) {
    const at = firstClick.get(id)
    if (at !== undefined && at < purchasedAt) afterClick += 1
  }
  return { sessions: firstPurchase.size, afterClick }
}

/** The earliest time each session id appears. */
function firstSeen(rows: readonly AnalyticsEventRow[]): Map<string, number> {
  const first = new Map<string, number>()
  for (const row of rows) {
    const at = Date.parse(row.created_at ?? "")
    if (!row.session_id || Number.isNaN(at)) continue
    const earlier = first.get(row.session_id)
    if (earlier === undefined || at < earlier) first.set(row.session_id, at)
  }
  return first
}

export type WebFunnelRow = {
  key: string
  /** Estimated sessions: the sampled ones, scaled up. */
  visits: number
  downloads: number
  checkouts: number
}

export type WebFunnel = Record<"device" | "source" | "country", WebFunnelRow[]>

/**
 * The website's part of the funnel, visit → download click → checkout start,
 * per session. Page views are kept for one session in ten, so only those
 * sessions are followed (counting every click against a tenth of the visits
 * would inflate each rate) and the counts are scaled back up. "source" and
 * "country" count desktop Macs only: nobody else can install MacWall.
 *
 * Starts with the first page views that carry `device`. Installs, trials,
 * purchases and refunds happen elsewhere and are not in here.
 */
export function buildWebFunnel(
  rows: readonly AnalyticsEventRow[],
  limit = 8
): WebFunnel {
  type Visit = {
    device: string
    source: string
    country: string
    downloaded: boolean
    checkout: boolean
  }
  const visits = new Map<string, Visit>()
  const text = (value: unknown) => (typeof value === "string" ? value : "")

  for (const row of rows) {
    if (row.event_name !== "page_view" || !row.session_id) continue
    if (!sessionIsSampled(row.session_id) || visits.has(row.session_id)) continue
    const device = text(row.metadata?.device)
    if (!device) continue
    visits.set(row.session_id, {
      device,
      source: text(row.metadata?.visit_source) || "unknown",
      country: rowCountry(row) ?? "unknown",
      downloaded: false,
      checkout: false,
    })
  }
  for (const row of rows) {
    const visit = row.session_id ? visits.get(row.session_id) : undefined
    if (!visit) continue
    if (isInstallerClick(row)) visit.downloaded = true
    if (row.event_name === "checkout_started") visit.checkout = true
  }

  const scale = (count: number) => Math.round(count / PAGE_VIEW_SAMPLE_RATE)
  const group = (
    list: readonly Visit[],
    dimension: "device" | "source" | "country"
  ): WebFunnelRow[] => {
    const groups = new Map<string, WebFunnelRow>()
    for (const visit of list) {
      const key = visit[dimension]
      const entry = groups.get(key) ?? { key, visits: 0, downloads: 0, checkouts: 0 }
      entry.visits += 1
      if (visit.downloaded) entry.downloads += 1
      if (visit.checkout) entry.checkouts += 1
      groups.set(key, entry)
    }
    return [...groups.values()]
      .sort((a, b) => b.visits - a.visits)
      .slice(0, limit)
      .map((entry) => ({
        key: entry.key,
        visits: scale(entry.visits),
        downloads: scale(entry.downloads),
        checkouts: scale(entry.checkouts),
      }))
  }

  const all = [...visits.values()]
  const macs = all.filter((visit) => visit.device === "mac")
  return {
    device: group(all, "device"),
    source: group(macs, "source"),
    country: group(macs, "country"),
  }
}

function rowCountry(row: AnalyticsEventRow): string | null {
  const country =
    typeof row.metadata?.country === "string" ? row.metadata.country.trim() : ""
  if (country) return country.toUpperCase()

  if (row.metadata?.audience === "india") return "IN"
  return null
}

export function buildVisitorsByCountry(
  rows: AnalyticsEventRow[],
  limit = 12
): CountryCountRow[] {
  const totals = new Map<string, number>()

  for (const row of rows) {
    if (row.event_name !== "page_view") continue
    const country = rowCountry(row)
    if (!country) continue
    totals.set(
      country,
      (totals.get(country) ?? 0) + pageViewWeight(row.created_at)
    )
  }

  return [...totals.entries()]
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
}

export function buildIndiaAudienceMetrics(
  rows: AnalyticsEventRow[]
): IndiaAudienceMetrics {
  const uniqueSessions = new Set<string>()
  let pageViews = 0
  let pricingClicks = 0
  let ctaClicks = 0
  let announcementClicks = 0

  for (const row of rows) {
    const isIndia = rowCountry(row) === "IN"
    if (!isIndia) continue

    if (row.session_id) uniqueSessions.add(row.session_id)

    if (row.event_name === "page_view") {
      pageViews += pageViewWeight(row.created_at)
    }
    if (row.event_name === "pricing_click") pricingClicks += 1
    if (row.event_name === "cta_click") {
      ctaClicks += 1
      if (row.metadata?.location === "announcement_bar") {
        announcementClicks += 1
      }
    }
  }

  return {
    pageViews,
    uniqueSessions: estimateSessions(uniqueSessions),
    pricingClicks,
    ctaClicks,
    announcementClicks,
  }
}

export function buildDailyCountsFallback(
  rows: Array<{ event_name: string; created_at?: string }>,
  sinceIso: string
): DailyRow[] {
  const since = new Date(sinceIso).getTime()
  const totals = new Map<string, number>()

  for (const row of rows) {
    if (!row.created_at) continue
    const ts = new Date(row.created_at).getTime()
    if (ts < since) continue
    const day = row.created_at.slice(0, 10)
    const key = `${day}|${row.event_name}`
    const weight =
      row.event_name === "page_view" ? pageViewWeight(row.created_at) : 1
    totals.set(key, (totals.get(key) ?? 0) + weight)
  }

  return [...totals.entries()].map(([key, count]) => {
    const [day, event_name] = key.split("|")
    return { day, event_name, count }
  })
}

/**
 * The daily counts with app opens taken out of the download_click line. The
 * database counts every download_click, so that line is made again from rows
 * that are loaded anyway. All other lines, installer requests included, stay
 * exactly as they were.
 */
export function withInstallerClicks(
  daily: readonly DailyRow[],
  rows: readonly AnalyticsEventRow[],
  sinceIso: string
): DailyRow[] {
  return [
    ...daily.filter((row) => row.event_name !== "download_click"),
    ...buildDailyCountsFallback(rows.filter(isInstallerClick), sinceIso),
  ].sort((a, b) => a.day.localeCompare(b.day))
}

export type LiveActivityMetrics = {
  activeUsers5m: number
  activeUsers15m: number
  activeUsers1h: number
  activeUsers24h: number
  eventsLastHour: number
  currentActions: Array<{
    action: string
    count: number
    label: string
    color: string
  }>
  recentLiveFeed: Array<{
    eventName: string
    path?: string
    location?: string
    country?: string
    agoSeconds: number
  }>
}

export type HourlyHeatmapCell = {
  dayOfWeek: string
  dayIndex: number
  hour: number
  count: number
  intensity: number // 0 to 1
}

export type PromoDiscountAnalytics = {
  totalDiscountClicks: number
  indiaOfferClicks: number
  announcementPromoClicks: number
  checkoutPromoAttempts: number
  promoCodesBreakdown: Array<{ code: string; count: number; label: string }>
  discountLocations: Array<{ location: string; count: number; label: string }>
  effectiveDiscountRate: number
}

export type UserSessionEngagement = {
  totalSessions: number
  totalPageViews: number
  avgPagesPerSession: number
  singlePageSessionRate: number
  topExitOrLandingPages: Array<{ path: string; count: number }>
}

/** Computes live active sessions and event velocity */
export function buildLiveActivity(rows: AnalyticsEventRow[]): LiveActivityMetrics {
  const now = Date.now()
  const ms5m = 5 * 60 * 1000
  const ms15m = 15 * 60 * 1000
  const ms1h = 60 * 60 * 1000
  const ms24h = 24 * 60 * 60 * 1000

  const sessions5m = new Set<string>()
  const sessions15m = new Set<string>()
  const sessions1h = new Set<string>()
  const sessions24h = new Set<string>()

  let eventsLastHour = 0
  const actionCounts = new Map<string, number>()
  const recentFeed: LiveActivityMetrics["recentLiveFeed"] = []

  for (let i = rows.length - 1; i >= 0; i--) {
    const row = rows[i]
    if (!row.created_at) continue
    const ts = new Date(row.created_at).getTime()
    const diff = now - ts
    if (diff < 0) continue

    const sid = row.session_id || `anon_${i}`

    if (diff <= ms5m) sessions5m.add(sid)
    if (diff <= ms15m) sessions15m.add(sid)
    if (diff <= ms1h) {
      sessions1h.add(sid)
      eventsLastHour++
      actionCounts.set(row.event_name, (actionCounts.get(row.event_name) ?? 0) + 1)
    }
    if (diff <= ms24h) sessions24h.add(sid)

    if (recentFeed.length < 10 && diff <= ms1h) {
      recentFeed.push({
        eventName: row.event_name,
        path: row.path || row.metadata?.page || undefined,
        location: row.metadata?.location || undefined,
        country: rowCountry(row) || undefined,
        agoSeconds: Math.max(1, Math.round(diff / 1000)),
      })
    }
  }

  const actionLabels: Record<string, { label: string; color: string }> = {
    page_view: { label: "Browsing Wallpapers", color: "#0071e3" },
    download_click: { label: "Downloading App", color: "#17b26a" },
    download_redirect: { label: "Starting Installer", color: "#06aed4" },
    pricing_click: { label: "Checking Pricing / Pro", color: "#f79009" },
    cta_click: { label: "Interacting with CTAs", color: "#7a5af8" },
    wallpaper_like: { label: "Liking Wallpapers", color: "#f04438" },
  }

  const currentActions = [...actionCounts.entries()].map(([name, count]) => ({
    action: name,
    count,
    label: actionLabels[name]?.label || name.replace(/_/g, " "),
    color: actionLabels[name]?.color || "#667085",
  }))

  // Visitors who only browse are stored one in ten, so count the real number.
  return {
    activeUsers5m: estimateSessions(sessions5m),
    activeUsers15m: estimateSessions(sessions15m),
    activeUsers1h: estimateSessions(sessions1h),
    activeUsers24h: estimateSessions(sessions24h),
    eventsLastHour,
    currentActions,
    recentLiveFeed: recentFeed,
  }
}

/** Computes 24h x 7d heatmap of activity */
export function buildHourlyActivityHeatmap(rows: AnalyticsEventRow[]): HourlyHeatmapCell[] {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
  // map key: dayIndex (0..6, 0=Mon) | hour (0..23)
  const counts = new Map<string, number>()
  let maxCount = 1

  for (const row of rows) {
    if (!row.created_at) continue
    const date = new Date(row.created_at)
    if (Number.isNaN(date.getTime())) continue

    const jsDay = date.getUTCDay() // 0=Sun..6=Sat
    const dayIdx = jsDay === 0 ? 6 : jsDay - 1 // 0=Mon..6=Sun
    const hour = date.getUTCHours()

    const key = `${dayIdx}_${hour}`
    const next = (counts.get(key) ?? 0) + 1
    counts.set(key, next)
    if (next > maxCount) maxCount = next
  }

  const result: HourlyHeatmapCell[] = []
  for (let d = 0; d < 7; d++) {
    for (let h = 0; h < 24; h++) {
      const key = `${d}_${h}`
      const val = counts.get(key) ?? 0
      result.push({
        dayOfWeek: days[d],
        dayIndex: d,
        hour: h,
        count: val,
        intensity: Math.min(1, val / maxCount),
      })
    }
  }

  return result
}

/** Computes promo and discount engagement */
export function buildPromoDiscountAnalytics(rows: AnalyticsEventRow[]): PromoDiscountAnalytics {
  let totalDiscountClicks = 0
  let indiaOfferClicks = 0
  let announcementPromoClicks = 0
  let checkoutPromoAttempts = 0

  const promoCodeMap = new Map<string, number>()
  const locMap = new Map<string, number>()

  for (const row of rows) {
    const loc = row.metadata?.location || ""
    if (row.event_name === "pricing_click" || row.event_name === "cta_click") {
      if (loc.includes("india") || loc.includes("flash") || row.metadata?.audience === "india") {
        indiaOfferClicks++
        totalDiscountClicks++
      }
      if (loc.includes("announcement") || loc.includes("banner")) {
        announcementPromoClicks++
        totalDiscountClicks++
      }
      if (loc) {
        locMap.set(loc, (locMap.get(loc) ?? 0) + 1)
      }
    }

    const promoCode =
      typeof row.metadata?.promo_code === "string"
        ? row.metadata.promo_code.trim().toUpperCase()
        : ""
    if (promoCode) {
      promoCodeMap.set(promoCode, (promoCodeMap.get(promoCode) ?? 0) + 1)
      checkoutPromoAttempts++
    }
  }

  const promoCodesBreakdown = [...promoCodeMap.entries()].map(([code, count]) => ({
    code,
    count,
    label: code,
  }))

  const discountLocations = [...locMap.entries()]
    .map(([location, count]) => ({
      location,
      count,
      label: location.replace(/_/g, " "),
    }))
    .sort((a, b) => b.count - a.count)

  const effectiveRate =
    totalDiscountClicks > 0
      ? Math.round((checkoutPromoAttempts / Math.max(totalDiscountClicks, 1)) * 100)
      : 0

  return {
    totalDiscountClicks,
    indiaOfferClicks,
    announcementPromoClicks,
    checkoutPromoAttempts,
    promoCodesBreakdown,
    discountLocations,
    effectiveDiscountRate: effectiveRate,
  }
}

/** Computes session engagement & pages visited */
export function buildSessionEngagement(rows: AnalyticsEventRow[]): UserSessionEngagement {
  const sessionPageCounts = new Map<string, number>()
  let storedPageViews = 0
  let totalPageViews = 0

  for (const row of rows) {
    if (row.event_name === "page_view") {
      storedPageViews++
      totalPageViews += pageViewWeight(row.created_at)
      const sid = row.session_id || "anon"
      sessionPageCounts.set(sid, (sessionPageCounts.get(sid) ?? 0) + 1)
    }
  }

  // The two averages below come from the stored rows as they are: a sampled
  // session keeps all its pages, so it needs no scaling.
  const storedSessions = sessionPageCounts.size
  let singlePageCount = 0
  for (const count of sessionPageCounts.values()) {
    if (count === 1) singlePageCount++
  }

  const avgPages =
    storedSessions > 0
      ? Math.round((storedPageViews / storedSessions) * 10) / 10
      : 0
  const bounceRate =
    storedSessions > 0
      ? Math.round((singlePageCount / storedSessions) * 100)
      : 0

  const topPages = buildTopPageViews(rows, 6)

  return {
    totalSessions: estimateSessions(new Set(sessionPageCounts.keys())),
    totalPageViews,
    avgPagesPerSession: avgPages,
    singlePageSessionRate: bounceRate,
    topExitOrLandingPages: topPages,
  }
}

