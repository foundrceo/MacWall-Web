import "server-only"

import { createHmac, randomUUID, timingSafeEqual } from "node:crypto"
import { createReadStream } from "node:fs"
import { mkdir, open, readFile, rm, stat, copyFile } from "node:fs/promises"
import path from "node:path"
import { Readable } from "node:stream"

import { ipKeywordFlags } from "@/lib/admin/ip-flags"
import { revalidateMarketingCatalog } from "@/lib/admin/uploads"
import {
  getCatalogSupabaseAnonKey,
  getCatalogSupabaseOrigin,
} from "@/lib/env/catalog-supabase"
import { wallpaperDetailPath } from "@/lib/public-catalog/urls"
import { isR2WriteEnabled, r2DeleteObject, r2PutObject } from "@/lib/storage/r2"
import { getSupabaseAdmin } from "@/lib/supabase/admin"
import {
  looksLikeIsoBmff,
  probeIsoBmff,
  probeJpeg,
  type ProbedVideo,
} from "@/lib/wallpapers/media-probe"
import type { WebsiteSubmission } from "@/lib/wallpapers/submission-types"
import {
  SUBMISSION_BUCKET,
  WEBSITE_MAX_POSTER_BYTES,
  WEBSITE_MAX_VIDEO_BYTES,
  WEBSITE_RIGHTS_VERSION,
  contentTypeForVideoExtension,
  extensionForVideoContentType,
  isUuid,
  normalizeCreatorName,
  normalizeCreditUrl,
  normalizeEmail,
  normalizeTags,
  normalizeTitle,
  submissionPosterPath,
  submissionSlug,
  submissionVideoPath,
  validateProbedVideo,
  validateSubmissionFields,
  type SubmissionFieldError,
  type WebsiteVideoExtension,
} from "@/lib/wallpapers/submit-rules"

const LOCAL_ROOT = path.join(process.cwd(), ".data", "wallpaper-submissions")
const LOCAL_CATALOG_ROOT = path.join(process.cwd(), "public", "local-catalog")

export type WebsiteUploadMode = "supabase" | "local"

export function websiteUploadStorageMode(): WebsiteUploadMode {
  const forced = process.env.WALLPAPER_UPLOAD_STORAGE?.trim()
  if (forced === "local") return "local"
  if (forced === "supabase") return "supabase"
  if (
    process.env.NODE_ENV !== "production" &&
    !process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  ) {
    return "local"
  }
  return "supabase"
}

function tokenSecret(): string {
  const secret =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    ""
  if (secret.length < 16) {
    throw new Error("upload_token_secret_missing")
  }
  return secret
}

type LocalTicket = {
  path: string
  contentType: string
  maxBytes: number
  exp: number
  sig: string
}

function signTicket(payload: Omit<LocalTicket, "sig">): string {
  const body = JSON.stringify(payload)
  const sig = createHmac("sha256", tokenSecret())
    .update(body)
    .digest("base64url")
  return Buffer.from(JSON.stringify({ ...payload, sig })).toString("base64url")
}

function readTicket(token: string): LocalTicket | null {
  try {
    const parsed = JSON.parse(
      Buffer.from(token, "base64url").toString("utf8")
    ) as LocalTicket
    if (
      !parsed ||
      typeof parsed.path !== "string" ||
      typeof parsed.contentType !== "string" ||
      typeof parsed.maxBytes !== "number" ||
      typeof parsed.exp !== "number" ||
      typeof parsed.sig !== "string"
    ) {
      return null
    }
    const body = JSON.stringify({
      path: parsed.path,
      contentType: parsed.contentType,
      maxBytes: parsed.maxBytes,
      exp: parsed.exp,
    })
    const expected = createHmac("sha256", tokenSecret())
      .update(body)
      .digest("base64url")
    const a = Buffer.from(parsed.sig)
    const b = Buffer.from(expected)
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null
    if (parsed.exp < Date.now()) return null
    if (!isSafeObjectPath(parsed.path)) return null
    return parsed
  } catch {
    return null
  }
}

function isSafeObjectPath(objectPath: string): boolean {
  return (
    /^[0-9a-f-]{36}\/[0-9a-f-]{36}\/(video\.(mp4|mov|m4v)|poster\.jpg)$/i.test(
      objectPath
    ) && !objectPath.includes("..")
  )
}

function localFile(objectPath: string): string {
  return path.join(LOCAL_ROOT, ...objectPath.split("/"))
}

export function localUploadUrl(ticket: string): string {
  return `/api/wallpapers/submit/file?token=${encodeURIComponent(ticket)}`
}

export type SignedUploadTarget = {
  path: string
  uploadUrl: string
  contentType: string
  maxBytes: number
}

export async function createSubmissionUpload(input: {
  ext: WebsiteVideoExtension
  videoBytes: number
  posterBytes: number
}): Promise<{
  id: string
  claimToken: string
  mode: WebsiteUploadMode
  video: SignedUploadTarget
  poster: SignedUploadTarget
}> {
  const id = randomUUID()
  const claimToken = randomUUID()
  const videoPath = submissionVideoPath(id, claimToken, input.ext)
  const posterPath = submissionPosterPath(id, claimToken)
  const videoType = contentTypeForVideoExtension(input.ext)
  const mode = websiteUploadStorageMode()
  const exp = Date.now() + 15 * 60 * 1000

  if (mode === "local") {
    return {
      id,
      claimToken,
      mode,
      video: {
        path: videoPath,
        contentType: videoType,
        maxBytes: WEBSITE_MAX_VIDEO_BYTES,
        uploadUrl: localUploadUrl(
          signTicket({
            path: videoPath,
            contentType: videoType,
            maxBytes: WEBSITE_MAX_VIDEO_BYTES,
            exp,
          })
        ),
      },
      poster: {
        path: posterPath,
        contentType: "image/jpeg",
        maxBytes: WEBSITE_MAX_POSTER_BYTES,
        uploadUrl: localUploadUrl(
          signTicket({
            path: posterPath,
            contentType: "image/jpeg",
            maxBytes: WEBSITE_MAX_POSTER_BYTES,
            exp,
          })
        ),
      },
    }
  }

  const admin = getSupabaseAdmin()
  const [video, poster] = await Promise.all([
    admin.storage.from(SUBMISSION_BUCKET).createSignedUploadUrl(videoPath),
    admin.storage.from(SUBMISSION_BUCKET).createSignedUploadUrl(posterPath),
  ])
  if (
    video.error ||
    !video.data?.signedUrl ||
    poster.error ||
    !poster.data?.signedUrl
  ) {
    throw new Error("presign_failed")
  }
  return {
    id,
    claimToken,
    mode,
    video: {
      path: videoPath,
      contentType: videoType,
      maxBytes: WEBSITE_MAX_VIDEO_BYTES,
      uploadUrl: video.data.signedUrl,
    },
    poster: {
      path: posterPath,
      contentType: "image/jpeg",
      maxBytes: WEBSITE_MAX_POSTER_BYTES,
      uploadUrl: poster.data.signedUrl,
    },
  }
}

export async function writeLocalUpload(
  token: string,
  body: ReadableStream<Uint8Array> | null,
  contentType: string | null
): Promise<
  { ok: true; bytes: number } | { ok: false; status: number; error: string }
> {
  const ticket = readTicket(token)
  if (!ticket) return { ok: false, status: 403, error: "invalid_upload_token" }
  if (contentType && contentType.split(";")[0].trim() !== ticket.contentType) {
    return { ok: false, status: 400, error: "invalid_content_type" }
  }
  if (!body) return { ok: false, status: 400, error: "empty_upload" }

  const file = localFile(ticket.path)
  await mkdir(path.dirname(file), { recursive: true })
  const handle = await open(file, "w")
  let bytes = 0
  try {
    const reader = body.getReader()
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > ticket.maxBytes) {
        await reader.cancel()
        await handle.close()
        await rm(file, { force: true })
        return { ok: false, status: 413, error: "file_too_large" }
      }
      await handle.write(value)
    }
  } finally {
    await handle.close().catch(() => undefined)
  }
  if (bytes <= 0) {
    await rm(file, { force: true })
    return { ok: false, status: 400, error: "empty_upload" }
  }
  return { ok: true, bytes }
}

async function objectSize(objectPath: string): Promise<number | null> {
  if (websiteUploadStorageMode() === "local") {
    try {
      const info = await stat(localFile(objectPath))
      return info.size
    } catch {
      return null
    }
  }
  const origin = requireOrigin()
  const key = serviceKey()
  const response = await fetch(storageObjectUrl(origin, objectPath), {
    method: "HEAD",
    headers: storageHeaders(key),
  })
  if (!response.ok) return null
  const size = Number(response.headers.get("content-length"))
  return Number.isFinite(size) && size > 0 ? size : null
}

async function readObjectRange(
  objectPath: string,
  start: number,
  endInclusive: number
): Promise<Uint8Array> {
  if (websiteUploadStorageMode() === "local") {
    const handle = await open(localFile(objectPath), "r")
    try {
      const length = endInclusive - start + 1
      const buf = Buffer.alloc(length)
      const { bytesRead } = await handle.read(buf, 0, length, start)
      return new Uint8Array(buf.buffer, buf.byteOffset, bytesRead)
    } finally {
      await handle.close()
    }
  }
  const origin = requireOrigin()
  const response = await fetch(storageObjectUrl(origin, objectPath), {
    headers: {
      ...storageHeaders(serviceKey()),
      Range: `bytes=${start}-${endInclusive}`,
    },
  })
  if (!response.ok && response.status !== 206) {
    throw new Error("object_read_failed")
  }
  return new Uint8Array(await response.arrayBuffer())
}

function requireOrigin(): string {
  const origin = getCatalogSupabaseOrigin()
  if (!origin) throw new Error("supabase_not_configured")
  return origin
}

function serviceKey(): string {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!key) throw new Error("supabase_not_configured")
  return key
}

function storageHeaders(key: string): HeadersInit {
  return { Authorization: `Bearer ${key}`, apikey: key }
}

function storageObjectUrl(origin: string, objectPath: string): string {
  const encoded = objectPath
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/")
  return `${origin}/storage/v1/object/${SUBMISSION_BUCKET}/${encoded}`
}

async function insertAsAnon(
  claimToken: string,
  row: Record<string, unknown>
): Promise<{ message: string } | null> {
  const origin = requireOrigin()
  const key = getCatalogSupabaseAnonKey()
  const response = await fetch(`${origin}/rest/v1/wallpaper_submissions`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
      "x-submission-token": claimToken,
    },
    body: JSON.stringify(row),
  })
  if (response.ok) return null
  const body = (await response.json().catch(() => null)) as {
    message?: string
  } | null
  return { message: body?.message || `insert_${response.status}` }
}

export type CompleteSubmissionInput = {
  id: string
  claimToken: string
  ext: WebsiteVideoExtension
  title: string
  category: string
  tags: string[]
  creatorName: string | null
  creditUrl: string | null
  email: string
  rightsAccepted: boolean
}

export type CompleteSubmissionResult =
  | { ok: true; id: string; status: "pending" }
  | {
      ok: false
      status: number
      error: string
      fieldErrors?: SubmissionFieldError[]
    }

export async function completeSubmission(
  input: CompleteSubmissionInput
): Promise<CompleteSubmissionResult> {
  if (!isUuid(input.id) || !isUuid(input.claimToken)) {
    return { ok: false, status: 400, error: "invalid_submission" }
  }
  const title = normalizeTitle(input.title)
  const creatorName = normalizeCreatorName(input.creatorName ?? "")
  const email = normalizeEmail(input.email)
  const creditUrl = normalizeCreditUrl(input.creditUrl ?? "")
  const tags = normalizeTags(input.tags)
  const fieldErrors = validateSubmissionFields({
    title,
    category: input.category,
    tags,
    creatorName,
    creditUrl,
    email,
    rightsAccepted: input.rightsAccepted,
  })
  if (fieldErrors.length) {
    return { ok: false, status: 400, error: "invalid_submission", fieldErrors }
  }

  const videoPath = submissionVideoPath(input.id, input.claimToken, input.ext)
  const posterPath = submissionPosterPath(input.id, input.claimToken)
  const videoBytes = await objectSize(videoPath)
  const posterBytes = await objectSize(posterPath)
  if (videoBytes === null)
    return { ok: false, status: 400, error: "upload_missing" }
  if (posterBytes === null || posterBytes > WEBSITE_MAX_POSTER_BYTES) {
    return { ok: false, status: 400, error: "poster_missing" }
  }
  if (videoBytes > WEBSITE_MAX_VIDEO_BYTES) {
    return { ok: false, status: 413, error: "file_too_large" }
  }

  const head = await readObjectRange(videoPath, 0, Math.min(videoBytes, 64) - 1)
  if (!looksLikeIsoBmff(head)) {
    return { ok: false, status: 400, error: "invalid_video" }
  }
  let probed: ProbedVideo | null
  try {
    probed = await probeIsoBmff(videoBytes, (start, end) =>
      readObjectRange(videoPath, start, end)
    )
  } catch {
    return { ok: false, status: 400, error: "invalid_video" }
  }
  if (!probed) return { ok: false, status: 400, error: "invalid_video" }
  const probeErrors = validateProbedVideo(probed)
  if (probeErrors.length) {
    return {
      ok: false,
      status: 400,
      error: "invalid_video",
      fieldErrors: probeErrors,
    }
  }

  const poster = await readObjectRange(posterPath, 0, posterBytes - 1)
  const jpeg = probeJpeg(poster)
  if (!jpeg || Math.max(jpeg.width, jpeg.height) < 320) {
    return { ok: false, status: 400, error: "poster_missing" }
  }

  const resolution = `${probed.width}x${probed.height}`
  const error = await insertAsAnon(input.claimToken, {
    id: input.id,
    claim_token: input.claimToken,
    title,
    slug: submissionSlug(title),
    category: input.category,
    tags,
    creator_name: creatorName,
    credit_url: creditUrl,
    uploader_email: email,
    storage_path: videoPath,
    poster_path: posterPath,
    content_type: contentTypeForVideoExtension(input.ext),
    file_size_bytes: videoBytes,
    resolution,
    width: probed.width,
    height: probed.height,
    duration_seconds: probed.durationSeconds,
    rights_attested_at: new Date().toISOString(),
    rights_attestation_version: WEBSITE_RIGHTS_VERSION,
  })
  if (error) {
    console.error("[wallpaper-submit]", error.message)
    return mapInsertError(error.message)
  }
  return { ok: true, id: input.id, status: "pending" }
}

function mapInsertError(message: string): CompleteSubmissionResult {
  if (message.includes("upload_missing")) {
    return { ok: false, status: 400, error: "upload_missing" }
  }
  if (message.includes("poster_missing")) {
    return { ok: false, status: 400, error: "poster_missing" }
  }
  if (message.includes("file_size_mismatch")) {
    return { ok: false, status: 400, error: "file_size_mismatch" }
  }
  if (
    message.includes("duplicate") ||
    message.includes("wallpaper_submissions_storage_path")
  ) {
    return { ok: false, status: 409, error: "already_submitted" }
  }
  if (message.includes("wallpaper_submissions_")) {
    return { ok: false, status: 400, error: "invalid_submission" }
  }
  return { ok: false, status: 500, error: "submit_failed" }
}

type SubmissionRow = {
  id: string
  title: string
  slug: string
  category: string
  tags: string[] | null
  creator_name: string | null
  credit_url: string | null
  uploader_email: string
  status: "pending" | "approved" | "rejected"
  resolution: string
  width: number | null
  height: number | null
  duration_seconds: number
  file_size_bytes: number
  content_type: string
  storage_path: string
  poster_path: string
  created_at: string
  approved_wallpaper_id: string | null
  review_notes: string | null
  rights_attested_at: string
}

const REVIEW_COLUMNS =
  "id,title,slug,category,tags,creator_name,credit_url,uploader_email,status,resolution,width,height,duration_seconds,file_size_bytes,content_type,storage_path,poster_path,created_at,approved_wallpaper_id,review_notes,rights_attested_at"

function mapRow(row: SubmissionRow): WebsiteSubmission {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    category: row.category,
    tags: row.tags ?? [],
    creatorName: row.creator_name,
    creditUrl: row.credit_url,
    uploaderEmail: row.uploader_email,
    status: row.status,
    resolution: row.resolution,
    width: row.width,
    height: row.height,
    durationSeconds: row.duration_seconds,
    fileSizeBytes: row.file_size_bytes,
    contentType: row.content_type,
    createdAt: row.created_at,
    approvedWallpaperId: row.approved_wallpaper_id,
    reviewNotes: row.review_notes,
    rightsAttestedAt: row.rights_attested_at,
    ipFlags: ipKeywordFlags(
      `${row.title} ${row.creator_name ?? ""} ${(row.tags ?? []).join(" ")}`
    ),
    catalogPath: row.approved_wallpaper_id
      ? wallpaperDetailPath({
          id: row.approved_wallpaper_id,
          name: row.title,
          category: row.category,
        })
      : null,
  }
}

export async function listWebsiteSubmissions(
  status: "pending" | "approved" | "rejected" | "all"
): Promise<WebsiteSubmission[]> {
  let query = getSupabaseAdmin()
    .from("wallpaper_submissions")
    .select(REVIEW_COLUMNS)
    .order("created_at", { ascending: false })
    .limit(100)
  if (status !== "all") query = query.eq("status", status)
  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data as SubmissionRow[]).map(mapRow)
}

async function loadRow(id: string): Promise<SubmissionRow | null> {
  const { data, error } = await getSupabaseAdmin()
    .from("wallpaper_submissions")
    .select(REVIEW_COLUMNS)
    .eq("id", id)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return (data as SubmissionRow | null) ?? null
}

export async function submissionMediaUrls(id: string): Promise<{
  videoUrl: string
  posterUrl: string
} | null> {
  const row = await loadRow(id)
  if (!row) return null
  if (websiteUploadStorageMode() === "local") {
    return {
      videoUrl: `/api/admin/website-uploads/${id}/file?kind=video`,
      posterUrl: `/api/admin/website-uploads/${id}/file?kind=poster`,
    }
  }
  const admin = getSupabaseAdmin()
  const [video, poster] = await Promise.all([
    admin.storage
      .from(SUBMISSION_BUCKET)
      .createSignedUrl(row.storage_path, 3600),
    admin.storage
      .from(SUBMISSION_BUCKET)
      .createSignedUrl(row.poster_path, 3600),
  ])
  if (
    video.error ||
    poster.error ||
    !video.data?.signedUrl ||
    !poster.data?.signedUrl
  ) {
    throw new Error("media_sign_failed")
  }
  return { videoUrl: video.data.signedUrl, posterUrl: poster.data.signedUrl }
}

export async function readSubmissionFile(
  id: string,
  kind: "video" | "poster"
): Promise<{ bytes: Buffer; contentType: string } | null> {
  const row = await loadRow(id)
  if (!row) return null
  const objectPath = kind === "video" ? row.storage_path : row.poster_path
  const contentType = kind === "video" ? row.content_type : "image/jpeg"
  if (websiteUploadStorageMode() === "local") {
    return { bytes: await readFile(localFile(objectPath)), contentType }
  }
  const response = await fetch(storageObjectUrl(requireOrigin(), objectPath), {
    headers: storageHeaders(serviceKey()),
  })
  if (!response.ok) return null
  return { bytes: Buffer.from(await response.arrayBuffer()), contentType }
}

function rpcError(message: string): { status: number; error: string } {
  if (message.includes("submission_not_found"))
    return { status: 404, error: "not_found" }
  if (message.includes("submission_not_pending"))
    return { status: 409, error: "not_pending" }
  if (message.includes("rejection_reason_required"))
    return { status: 400, error: "rejection_reason_required" }
  if (message.includes("wallpaper_exists"))
    return { status: 409, error: "wallpaper_exists" }
  if (message.includes("invalid_"))
    return { status: 400, error: "invalid_submission" }
  return { status: 500, error: "review_failed" }
}

export async function editWebsiteSubmission(input: {
  id: string
  title: string
  category: string
  tags: string[]
}): Promise<
  | { ok: true }
  | {
      ok: false
      status: number
      error: string
      fieldErrors?: SubmissionFieldError[]
    }
> {
  const title = normalizeTitle(input.title)
  const tags = normalizeTags(input.tags)
  const fieldErrors = validateSubmissionFields({
    title,
    category: input.category,
    tags,
    creatorName: null,
    creditUrl: null,
    email: "reviewer@example.com",
    rightsAccepted: true,
  }).filter(
    (error) =>
      error.field === "title" ||
      error.field === "category" ||
      error.field === "tags"
  )
  if (fieldErrors.length) {
    return { ok: false, status: 400, error: "invalid_submission", fieldErrors }
  }
  const { error } = await getSupabaseAdmin().rpc(
    "edit_website_wallpaper_submission",
    {
      p_id: input.id,
      p_title: title,
      p_category: input.category,
      p_tags: tags,
      p_slug: submissionSlug(title),
    }
  )
  if (error) {
    console.error("[wallpaper-review] edit", error.message)
    return { ok: false, ...rpcError(error.message) }
  }
  return { ok: true }
}

export async function rejectWebsiteSubmission(
  id: string,
  reviewNotes: string
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const { error } = await getSupabaseAdmin().rpc(
    "reject_website_wallpaper_submission",
    {
      p_id: id,
      p_review_notes: reviewNotes.trim(),
    }
  )
  if (error) {
    console.error("[wallpaper-review] reject", error.message)
    return { ok: false, ...rpcError(error.message) }
  }
  return { ok: true }
}

async function copyObjectToCatalog(
  objectPath: string,
  catalogKey: string,
  contentType: string,
  size: number
): Promise<"r2" | "local"> {
  if (isR2WriteEnabled()) {
    if (websiteUploadStorageMode() === "local") {
      const stream = Readable.toWeb(
        createReadStream(localFile(objectPath))
      ) as ReadableStream<Uint8Array>
      await r2PutObject(catalogKey, stream, {
        contentType,
        contentLength: size,
      })
    } else {
      const response = await fetch(
        storageObjectUrl(requireOrigin(), objectPath),
        {
          headers: storageHeaders(serviceKey()),
        }
      )
      if (!response.ok || !response.body) throw new Error("object_read_failed")
      await r2PutObject(catalogKey, response.body, {
        contentType,
        contentLength: size,
      })
    }
    return "r2"
  }
  if (process.env.NODE_ENV !== "development") {
    throw new Error("r2_not_configured")
  }
  const destination = path.join(LOCAL_CATALOG_ROOT, ...catalogKey.split("/"))
  await mkdir(path.dirname(destination), { recursive: true })
  if (websiteUploadStorageMode() === "local") {
    await copyFile(localFile(objectPath), destination)
  } else {
    const response = await fetch(
      storageObjectUrl(requireOrigin(), objectPath),
      {
        headers: storageHeaders(serviceKey()),
      }
    )
    if (!response.ok) throw new Error("object_read_failed")
    const { writeFile } = await import("node:fs/promises")
    await writeFile(destination, Buffer.from(await response.arrayBuffer()))
  }
  return "local"
}

async function removeCatalogObject(catalogKey: string, sink: "r2" | "local") {
  if (sink === "r2") {
    await r2DeleteObject(catalogKey).catch(() => undefined)
    return
  }
  await rm(path.join(LOCAL_CATALOG_ROOT, ...catalogKey.split("/")), {
    force: true,
  })
}

export async function approveWebsiteSubmission(input: {
  id: string
  title?: string
  category?: string
  tags?: string[]
}): Promise<
  | { ok: true; wallpaperId: string; catalogPath: string }
  | {
      ok: false
      status: number
      error: string
      fieldErrors?: SubmissionFieldError[]
    }
> {
  let row = await loadRow(input.id)
  if (!row) return { ok: false, status: 404, error: "not_found" }
  if (row.status !== "pending")
    return { ok: false, status: 409, error: "not_pending" }

  if (input.title || input.category || input.tags) {
    const edited = await editWebsiteSubmission({
      id: input.id,
      title: input.title ?? row.title,
      category: input.category ?? row.category,
      tags: input.tags ?? row.tags ?? [],
    })
    if (!edited.ok) return edited
    row = await loadRow(input.id)
    if (!row) return { ok: false, status: 404, error: "not_found" }
  }

  const ext = extensionForVideoContentType(row.content_type)
  if (!ext) return { ok: false, status: 400, error: "invalid_video" }
  const wallpaperId = await uniqueWallpaperId(row.slug, row.id)
  const videoKey = `videos/${wallpaperId}.${ext}`
  const thumbKey = `thumbs/${wallpaperId}.jpg`
  const posterBytes = await objectSize(row.poster_path)
  if (posterBytes === null)
    return { ok: false, status: 400, error: "poster_missing" }

  let sink: "r2" | "local"
  try {
    sink = await copyObjectToCatalog(
      row.storage_path,
      videoKey,
      row.content_type,
      row.file_size_bytes
    )
    await copyObjectToCatalog(
      row.poster_path,
      thumbKey,
      "image/jpeg",
      posterBytes
    )
  } catch (error) {
    console.error("[wallpaper-review] copy", error)
    const code =
      error instanceof Error && error.message === "r2_not_configured"
        ? "r2_not_configured"
        : "publish_failed"
    return { ok: false, status: 503, error: code }
  }

  const { error } = await getSupabaseAdmin().rpc(
    "publish_website_wallpaper_submission",
    {
      p_id: row.id,
      p_wallpaper_id: wallpaperId,
      p_video_key: videoKey,
      p_thumb_key: thumbKey,
      p_review_notes: null,
    }
  )
  if (error) {
    console.error("[wallpaper-review] publish", error.message)
    await removeCatalogObject(videoKey, sink)
    await removeCatalogObject(thumbKey, sink)
    return { ok: false, ...rpcError(error.message) }
  }

  await revalidateMarketingCatalog()
  return {
    ok: true,
    wallpaperId,
    catalogPath: wallpaperDetailPath({
      id: wallpaperId,
      name: row.title,
      category: row.category,
    }),
  }
}

async function uniqueWallpaperId(
  slug: string,
  submissionId: string
): Promise<string> {
  const base = (slug || "wallpaper").slice(0, 80)
  const { data, error } = await getSupabaseAdmin()
    .from("wallpapers")
    .select("id")
    .in("id", [base, `${base.slice(0, 70)}-${submissionId.slice(0, 8)}`])
  if (error) throw new Error(error.message)
  const taken = new Set((data ?? []).map((row) => row.id as string))
  if (!taken.has(base)) return base
  return `${base.slice(0, 70)}-${submissionId.slice(0, 8)}`
}
