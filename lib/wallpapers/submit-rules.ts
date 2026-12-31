/**
 * Shared rules for the public website wallpaper upload.
 * The Mac app keeps using `lib/community/submit-validation.ts` and R2.
 * This module is safe to import from client components.
 */

import { slugifyWallpaperName } from "@/lib/public-catalog/urls"
import { WALLPAPER_CATEGORIES } from "@/lib/wallpaper-categories"

/** Website uploads stay under this cap so a signed Storage PUT can finish. */
export const WEBSITE_MAX_VIDEO_BYTES = 100 * 1024 * 1024

export const WEBSITE_MAX_POSTER_BYTES = 4 * 1024 * 1024

export const WEBSITE_MIN_DURATION_SECONDS = 0.5
export const WEBSITE_MAX_DURATION_SECONDS = 120

/** Long side of the video. 720p landscape qualifies. */
export const WEBSITE_MIN_LONG_SIDE = 1280

/** Stored with each upload. Change it whenever the checkbox wording changes. */
export const WEBSITE_RIGHTS_VERSION = "website-upload-2026-12-31"

export const WEBSITE_VIDEO_EXTENSIONS = ["mp4", "mov", "m4v"] as const
export type WebsiteVideoExtension = (typeof WEBSITE_VIDEO_EXTENSIONS)[number]

const CONTENT_TYPE_BY_EXTENSION: Record<WebsiteVideoExtension, string> = {
  mp4: "video/mp4",
  mov: "video/quicktime",
  m4v: "video/x-m4v",
}

export const SUBMISSION_BUCKET = "wallpaper-submissions"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const HTTP_URL_RE = /^https?:\/\/\S+$/i
const TAG_RE = /^[a-z0-9](?:[a-z0-9-]{0,22}[a-z0-9])?$/
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function isWebsiteVideoExtension(
  ext: string
): ext is WebsiteVideoExtension {
  return (WEBSITE_VIDEO_EXTENSIONS as readonly string[]).includes(ext)
}

export function videoExtensionFromName(
  fileName: string
): WebsiteVideoExtension | null {
  const base = fileName.trim().replace(/^.*[\\/]/, "")
  const dot = base.lastIndexOf(".")
  if (dot <= 0) return null
  const ext = base.slice(dot + 1).toLowerCase()
  return isWebsiteVideoExtension(ext) ? ext : null
}

export function contentTypeForVideoExtension(
  ext: WebsiteVideoExtension
): string {
  return CONTENT_TYPE_BY_EXTENSION[ext]
}

export function extensionForVideoContentType(
  contentType: string
): WebsiteVideoExtension | null {
  const normalized = contentType.trim().toLowerCase()
  for (const ext of WEBSITE_VIDEO_EXTENSIONS) {
    if (CONTENT_TYPE_BY_EXTENSION[ext] === normalized) return ext
  }
  return null
}

export function isAllowedCategory(category: string): boolean {
  return (WALLPAPER_CATEGORIES as readonly string[]).includes(category)
}

export function isUuid(value: string): boolean {
  return UUID_RE.test(value)
}

export function submissionVideoPath(
  id: string,
  claimToken: string,
  ext: WebsiteVideoExtension
): string {
  return `${id}/${claimToken}/video.${ext}`
}

export function submissionPosterPath(id: string, claimToken: string): string {
  return `${id}/${claimToken}/poster.jpg`
}

export function normalizeTitle(raw: string): string {
  return raw.trim().replace(/\s+/g, " ").slice(0, 80)
}

export function normalizeCreatorName(raw: string): string | null {
  const name = raw.trim().replace(/\s+/g, " ")
  return name ? name.slice(0, 40) : null
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase()
}

export function normalizeCreditUrl(raw: string): string | null {
  const url = raw.trim()
  return url ? url.slice(0, 500) : null
}

/** Comma or whitespace separated. Lowercased, deduped, at most 8. */
export function normalizeTags(raw: string | readonly string[]): string[] {
  const parts = typeof raw === "string" ? raw.split(/[,]+/) : raw
  const seen = new Set<string>()
  for (const part of parts) {
    const tag = part
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")
    const trimmed = tag.replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-")
    if (!trimmed || !TAG_RE.test(trimmed) || seen.has(trimmed)) continue
    seen.add(trimmed)
    if (seen.size >= 8) break
  }
  return [...seen]
}

export function submissionSlug(title: string): string {
  const slug = slugifyWallpaperName(title) || "wallpaper"
  return slug.length >= 2 ? slug : `${slug}x`
}

export type SubmissionFieldError = { field: string; message: string }

export type SubmissionFields = {
  title: string
  category: string
  tags: string[]
  creatorName: string | null
  creditUrl: string | null
  email: string
  rightsAccepted: boolean
}

export function validateSubmissionFields(
  input: SubmissionFields
): SubmissionFieldError[] {
  const errors: SubmissionFieldError[] = []
  const title = normalizeTitle(input.title)
  if (title.length < 2) {
    errors.push({
      field: "title",
      message: "Give the wallpaper a name (at least 2 characters).",
    })
  }
  if (!isAllowedCategory(input.category)) {
    errors.push({ field: "category", message: "Choose a category." })
  }
  if (
    input.creatorName &&
    (input.creatorName.length < 2 || input.creatorName.length > 40)
  ) {
    errors.push({
      field: "creatorName",
      message: "Creator name should be 2–40 characters, or left blank.",
    })
  }
  if (
    input.creditUrl &&
    (!HTTP_URL_RE.test(input.creditUrl) || input.creditUrl.length > 500)
  ) {
    errors.push({
      field: "creditUrl",
      message: "Credit link must be an http(s) URL.",
    })
  }
  if (!EMAIL_RE.test(input.email) || input.email.length > 200) {
    errors.push({
      field: "email",
      message: "Enter a valid email so we can reach you about this upload.",
    })
  }
  if (!input.rightsAccepted) {
    errors.push({
      field: "rights",
      message: "Confirm you have the rights to share this wallpaper.",
    })
  }
  if (input.tags.length > 8 || input.tags.some((tag) => !TAG_RE.test(tag))) {
    errors.push({
      field: "tags",
      message: "Use up to 8 tags, letters, numbers and hyphens only.",
    })
  }
  return errors
}

export function validateVideoFile(input: {
  ext: string | null
  sizeBytes: number
}): SubmissionFieldError[] {
  const errors: SubmissionFieldError[] = []
  if (!input.ext || !isWebsiteVideoExtension(input.ext)) {
    errors.push({
      field: "file",
      message: "Upload an MP4, MOV, or M4V video.",
    })
  }
  if (!Number.isFinite(input.sizeBytes) || input.sizeBytes <= 0) {
    errors.push({ field: "file", message: "That file looks empty." })
  } else if (input.sizeBytes > WEBSITE_MAX_VIDEO_BYTES) {
    errors.push({
      field: "file",
      message: "Videos must be 100 MB or smaller.",
    })
  }
  return errors
}

export function validateProbedVideo(input: {
  durationSeconds: number
  width: number
  height: number
}): SubmissionFieldError[] {
  const errors: SubmissionFieldError[] = []
  const longSide = Math.max(input.width, input.height)
  if (
    !Number.isFinite(input.durationSeconds) ||
    input.durationSeconds < WEBSITE_MIN_DURATION_SECONDS ||
    input.durationSeconds > WEBSITE_MAX_DURATION_SECONDS
  ) {
    errors.push({
      field: "file",
      message: "Videos must be between half a second and 2 minutes.",
    })
  }
  if (!Number.isFinite(longSide) || longSide < WEBSITE_MIN_LONG_SIDE) {
    errors.push({
      field: "file",
      message: "Videos must be at least 1280px on the long side.",
    })
  }
  return errors
}
