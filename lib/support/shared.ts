const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function isValidSupportSessionId(value: string): boolean {
  return UUID_RE.test(value.trim().toLowerCase())
}

export function normalizeSupportSessionId(value: string): string {
  return value.trim().toLowerCase()
}

/** Reasons on the "Report wallpaper" form; one is required. */
export const WALLPAPER_REPORT_REASONS = [
  { id: "wrong_video", label: "Wrong video or preview" },
  { id: "low_quality", label: "Low quality" },
  { id: "upside_down", label: "Upside down or rotated" },
  { id: "copyright", label: "Copyright" },
  { id: "other", label: "Something else" },
] as const

export type WallpaperReportReason =
  (typeof WALLPAPER_REPORT_REASONS)[number]["id"]

export const WALLPAPER_REPORT_DETAILS_MAX = 1000

export type WallpaperReport = {
  reason: WallpaperReportReason
  details: string
  email: string | null
}

const REPORT_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,24}$/i

/**
 * Checks what the form sent. "Something else" and "Copyright" need a few
 * words, so a report never arrives with an empty "What's wrong".
 */
export function parseWallpaperReport(
  input: Record<string, unknown>
): { ok: true; report: WallpaperReport } | { ok: false; error: string } {
  const reason = WALLPAPER_REPORT_REASONS.find((r) => r.id === input.reason)
  if (!reason) return { ok: false, error: "reason_required" }
  const details =
    typeof input.details === "string"
      ? input.details.trim().slice(0, WALLPAPER_REPORT_DETAILS_MAX)
      : ""
  if ((reason.id === "other" || reason.id === "copyright") && !details) {
    return { ok: false, error: "details_required" }
  }
  const rawEmail =
    typeof input.email === "string" ? input.email.trim().toLowerCase() : ""
  if (rawEmail && (!REPORT_EMAIL_RE.test(rawEmail) || rawEmail.length > 254)) {
    return { ok: false, error: "invalid_email" }
  }
  return {
    ok: true,
    report: { reason: reason.id, details, email: rawEmail || null },
  }
}

/** The support-inbox message for a "Report wallpaper" submission. */
export function buildWallpaperReportMessage(
  wallpaper: { id: string; name: string; category: string },
  shareUrl: string,
  report: WallpaperReport
): string {
  const reason =
    WALLPAPER_REPORT_REASONS.find((r) => r.id === report.reason)?.label ??
    report.reason
  return [
    "Wallpaper report from the website.",
    "",
    `Wallpaper: ${wallpaper.name}`,
    `ID: ${wallpaper.id}`,
    `Category: ${wallpaper.category}`,
    `URL: ${shareUrl}`,
    "",
    `What's wrong: ${reason}`,
    ...(report.details ? ["", report.details] : []),
    ...(report.email ? ["", `Reply to: ${report.email}`] : []),
  ].join("\n")
}

export type SupportSentiment = "like" | "dislike" | "neutral"

export function parseSupportSentiment(value: unknown): SupportSentiment {
  if (value === "like" || value === "dislike" || value === "neutral") return value
  return "neutral"
}

export function supportErrorMessage(code: string): string {
  switch (code) {
    case "ticket_closed":
      return "This chat is closed. Start a new chat if you still need help."
    case "name_required":
      return "Please enter your name so our support team can assist you."
    case "message_required":
      return "Please write a message first."
    case "invalid_session":
      return "Your support session is invalid. Refresh the page and try again."
    case "invalid_ticket":
      return "This support ticket could not be found."
    case "invalid_json":
      return "Invalid request. Please try again."
    case "rate_limited":
      return "Too many requests. Please wait a moment and try again."
    case "typing_failed":
    case "load_failed":
      return "Something went wrong. Please try again."
    default:
      return "Something went wrong. Please try again."
  }
}
