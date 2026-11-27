import "server-only"

import { revalidateTag } from "next/cache"
import { after } from "next/server"

import { probeHasAudio } from "@/lib/catalog/has-audio"
import { getR2PublicBaseUrl } from "@/lib/env/catalog-storage"
import { notifyCommunityUploadReviewed } from "@/lib/push/notify-visitor"
import { r2CopyObject, r2PresignGetUrl } from "@/lib/storage/r2"
import { ipKeywordFlags } from "@/lib/admin/ip-flags"
import {
  approvalWarnings,
  rejectionNotes,
  sameFileUploads,
  type SameFileRow,
} from "@/lib/admin/upload-review-rules"
import {
  MARKETING_GALLERY_CACHE_TAG,
  MARKETING_HOME_PICK_CACHE_TAG,
  PUBLIC_CATALOG_CACHE_TAG,
} from "@/lib/marketing-cache"
import { getSupabaseAdmin } from "@/lib/supabase/admin"
import { randomUUID } from "crypto"

export type CommunityUploadStatus = "pending" | "approved" | "rejected"

export type CommunityRightsBasis = "own_work" | "licensed"

export type CommunityLicenseType =
  | "creative_commons"
  | "free_stock_license"
  | "written_permission"
  | "purchased_license"
  | "other"

export type AdminCommunityUpload = {
  id: string
  submitterId: string
  title: string
  category: string
  authorName: string | null
  videoKey: string
  thumbKey: string
  resolution: string
  durationSeconds: number
  fileSizeBytes: number
  status: CommunityUploadStatus
  reviewNotes: string | null
  approvedWallpaperId: string | null
  createdAt: string
  updatedAt: string
  /** Null for submissions made before the declaration existed. */
  rightsBasis: CommunityRightsBasis | null
  rightsHolder: string | null
  sourceUrl: string | null
  licenseType: CommunityLicenseType | null
  rightsEvidenceUrl: string | null
  rightsAttestedAt: string | null
  rightsAttestationVersion: string | null
  authorOriginConfirmed: boolean
  infoRequestedAt: string | null
  /** Keyword hits in the title (franchises, brands, real people). Not a finding. */
  ipFlags: string[]
  /** Rights, category and duplicate checks; approving with any needs a confirm. */
  approvalWarnings: string[]
}

type UploadRow = {
  id: string
  submitter_id: string
  title: string
  category: string
  author_name: string | null
  video_key: string
  thumb_key: string
  resolution: string
  duration_seconds: number
  file_size_bytes: number
  status: CommunityUploadStatus
  review_notes: string | null
  approved_wallpaper_id: string | null
  created_at: string
  updated_at: string
  rights_basis: CommunityRightsBasis | null
  rights_holder: string | null
  source_url: string | null
  license_type: CommunityLicenseType | null
  rights_evidence_url: string | null
  rights_attested_at: string | null
  rights_attestation_version: string | null
  author_origin_confirmed: boolean | null
  info_requested_at: string | null
}

const UPLOAD_SELECT_COLUMNS =
  "id,submitter_id,title,category,author_name,video_key,thumb_key,resolution,duration_seconds,file_size_bytes,status,review_notes,approved_wallpaper_id,created_at,updated_at,rights_basis,rights_holder,source_url,license_type,rights_evidence_url,rights_attested_at,rights_attestation_version,author_origin_confirmed,info_requested_at"

function mapUpload(
  row: UploadRow,
  sameFileUploads: ReadonlyArray<{ status: string }> = []
): AdminCommunityUpload {
  const ipFlags = ipKeywordFlags(`${row.title} ${row.author_name ?? ""}`)
  return {
    id: row.id,
    submitterId: row.submitter_id,
    title: row.title,
    category: row.category,
    authorName: row.author_name ?? null,
    videoKey: row.video_key,
    thumbKey: row.thumb_key,
    resolution: row.resolution,
    durationSeconds: row.duration_seconds,
    fileSizeBytes: row.file_size_bytes,
    status: row.status,
    reviewNotes: row.review_notes,
    approvedWallpaperId: row.approved_wallpaper_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    rightsBasis: row.rights_basis,
    rightsHolder: row.rights_holder,
    sourceUrl: row.source_url,
    licenseType: row.license_type,
    rightsEvidenceUrl: row.rights_evidence_url,
    rightsAttestedAt: row.rights_attested_at,
    rightsAttestationVersion: row.rights_attestation_version,
    authorOriginConfirmed: row.author_origin_confirmed === true,
    infoRequestedAt: row.info_requested_at,
    ipFlags,
    approvalWarnings: approvalWarnings({
      category: row.category,
      rightsBasis: row.rights_basis,
      licenseType: row.license_type,
      sourceUrl: row.source_url,
      ipFlags,
      sameFileUploads,
    }),
  }
}

type SameFileDbRow = {
  id: string
  submitter_id: string
  file_size_bytes: number
  duration_seconds: number
  status: string
}

/**
 * Pending and approved uploads from these installs, from the whole table, so
 * an earlier approved copy counts even when it isn't in the listed rows.
 */
async function loadSameFileCandidates(
  submitterIds: string[]
): Promise<SameFileRow[]> {
  const rows: SameFileDbRow[] = []
  // A few installs per request keeps the query string short.
  for (let i = 0; i < submitterIds.length; i += 50) {
    const { data, error } = await getSupabaseAdmin()
      .from("community_uploads")
      .select("id,submitter_id,file_size_bytes,duration_seconds,status")
      .in("submitter_id", submitterIds.slice(i, i + 50))
      .in("status", ["pending", "approved"])
      .limit(5000)
    if (error) throw new Error(error.message)
    rows.push(...((data ?? []) as SameFileDbRow[]))
  }
  return rows.map((row) => ({
    id: row.id,
    submitterId: row.submitter_id,
    fileSizeBytes: row.file_size_bytes,
    durationSeconds: row.duration_seconds,
    status: row.status,
  }))
}

/** Other uploads from the same install with this exact size and length. */
async function findSameFileUploads(
  upload: AdminCommunityUpload
): Promise<SameFileRow[]> {
  return sameFileUploads(
    upload,
    await loadSameFileCandidates([upload.submitterId])
  )
}

/** Thrown when approving needs the moderator to confirm the checks first. */
export class ApprovalChecksError extends Error {
  constructor(readonly warnings: string[]) {
    super("approval_checks_unconfirmed")
    this.name = "ApprovalChecksError"
  }
}

export async function listCommunityUploads(
  status?: CommunityUploadStatus | "all"
): Promise<AdminCommunityUpload[]> {
  const supabase = getSupabaseAdmin()
  let query = supabase
    .from("community_uploads")
    .select(UPLOAD_SELECT_COLUMNS)
    .order("created_at", { ascending: false })
    .limit(200)

  if (status && status !== "all") {
    query = query.eq("status", status)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  const rows = data as UploadRow[]
  // The duplicate check reads the whole table, the same way approve does, so
  // the Approve button and the server agree on whether to confirm.
  const pending = rows.filter((row) => row.status === "pending")
  const candidates = await loadSameFileCandidates([
    ...new Set(pending.map((row) => row.submitter_id)),
  ])
  return rows.map((row) =>
    mapUpload(
      row,
      row.status === "pending"
        ? sameFileUploads(
            {
              id: row.id,
              submitterId: row.submitter_id,
              fileSizeBytes: row.file_size_bytes,
              durationSeconds: row.duration_seconds,
            },
            candidates
          )
        : []
    )
  )
}

export async function getCommunityUpload(
  uploadId: string
): Promise<AdminCommunityUpload | null> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("community_uploads")
    .select(UPLOAD_SELECT_COLUMNS)
    .eq("id", uploadId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!data) return null
  return mapUpload(data as UploadRow)
}

export async function approveCommunityUpload(
  uploadId: string,
  wallpaperId?: string | null,
  reviewNotes?: string | null,
  /** The moderator saw the approval warnings and approves anyway. */
  confirmWarnings = false
) {
  const upload = await getCommunityUpload(uploadId)
  if (!upload) throw new Error("upload_not_found")
  if (upload.status === "rejected") throw new Error("upload_rejected")

  const trimmedNotes = reviewNotes?.trim() || null

  if (upload.status === "approved" && upload.approvedWallpaperId) {
    if (trimmedNotes) {
      const supabase = getSupabaseAdmin()
      await supabase
        .from("community_uploads")
        .update({ review_notes: trimmedNotes })
        .eq("id", uploadId)
    }
    return {
      status: "approved",
      wallpaperId: upload.approvedWallpaperId,
      alreadyPublished: true,
    }
  }

  const wallpaperID =
    wallpaperId?.trim() || upload.approvedWallpaperId?.trim() || randomUUID()

  if (upload.status !== "pending") throw new Error("upload_not_pending")
  if (!upload.rightsAttestedAt) throw new Error("rights_declaration_missing")

  if (!confirmWarnings) {
    const warnings = approvalWarnings({
      ...upload,
      sameFileUploads: await findSameFileUploads(upload),
    })
    if (warnings.length) throw new ApprovalChecksError(warnings)
  }

  const { videoKey, thumbKey } = canonicalCommunityCatalogKeys(
    wallpaperID,
    upload.videoKey
  )

  await Promise.all([
    r2CopyObject(upload.videoKey, videoKey),
    r2CopyObject(upload.thumbKey, thumbKey),
  ])

  // One transaction in the database: re-checks the rights declaration and
  // pending status, publishes the wallpaper with its attribution and
  // provenance, marks the upload approved and writes the moderation log.
  const supabase = getSupabaseAdmin()
  const { error: approveError } = await supabase.rpc(
    "approve_and_publish_community_upload",
    {
      p_upload_id: uploadId,
      p_wallpaper_id: wallpaperID,
      p_video_key: videoKey,
      p_thumb_key: thumbKey,
      p_review_notes: trimmedNotes,
      p_actor: "admin",
    }
  )
  if (approveError) {
    throw new Error(approveError.message)
  }

  // Sound badge (wallpapers.has_audio): after the response, never blocks or
  // fails the approval.
  after(() => recordHasAudio(wallpaperID, videoKey))

  after(() =>
    notifyCommunityUploadReviewed({
      visitorId: upload.submitterId,
      uploadId,
      title: upload.title,
      approved: true,
      reviewNotes: trimmedNotes,
    }).catch((error) => {
      console.error("[apns] approve notify failed:", error)
    })
  )

  return {
    status: "approved",
    wallpaperId: wallpaperID,
    videoKey,
    thumbKey,
  }
}

/**
 * Sets `wallpapers.has_audio` from the published video's sample tables (a few
 * small range reads of R2, see lib/catalog/has-audio.ts): false for no audio
 * track or a silent one. Anything else stays NULL for the owner's backfill
 * (MacWall-App scripts/catalog/has-audio-backfill.py --only-unknown), which
 * decodes the sound with ffmpeg. Best effort: logs and gives up on errors.
 */
async function recordHasAudio(wallpaperId: string, videoKey: string) {
  try {
    if (videoExtensionFromKey(videoKey) === "webm") return
    const url = await r2PresignGetUrl(videoKey, 600)
    const hasAudio = await probeHasAudio(async (start, endInclusive) => {
      const response = await fetch(url, {
        headers: { Range: `bytes=${start}-${endInclusive}` },
        signal: AbortSignal.timeout(20_000),
      })
      if (!response.ok) throw new Error(`R2 range: HTTP ${response.status}`)
      const total = Number(response.headers.get("content-range")?.split("/")[1])
      return {
        bytes: new Uint8Array(await response.arrayBuffer()),
        total: Number.isFinite(total) ? total : null,
      }
    })
    if (hasAudio === null) return
    const { error } = await getSupabaseAdmin()
      .from("wallpapers")
      .update({ has_audio: hasAudio })
      .eq("id", wallpaperId)
    if (error) throw new Error(error.message)
  } catch (error) {
    console.error("[uploads] has_audio probe failed:", wallpaperId, error)
  }
}

function canonicalCommunityCatalogKeys(
  wallpaperId: string,
  sourceVideoKey: string
) {
  const ext = videoExtensionFromKey(sourceVideoKey)
  return {
    videoKey: `videos/${wallpaperId}.${ext}`,
    thumbKey: `thumbs/${wallpaperId}.jpg`,
  }
}

function videoExtensionFromKey(videoKey: string): string {
  const ext = videoKey.split(".").pop()?.toLowerCase() ?? "mp4"
  return ["mp4", "mov", "m4v", "webm"].includes(ext) ? ext : "mp4"
}

/**
 * Every rejection tells the uploader why: a preset reason (REJECTION_REASONS)
 * and/or the moderator's own note. Neither is refused.
 */
export async function rejectCommunityUpload(
  uploadId: string,
  reviewNotes?: string,
  reason?: string | null
) {
  const notes = rejectionNotes(reason, reviewNotes)
  if (!notes) throw new Error("rejection_reason_required")
  const upload = await getCommunityUpload(uploadId)
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.rpc("reject_community_upload", {
    p_upload_id: uploadId,
    p_review_notes: notes,
  })

  if (error) throw new Error(error.message)

  if (upload) {
    after(() =>
      notifyCommunityUploadReviewed({
        visitorId: upload.submitterId,
        uploadId,
        title: upload.title,
        approved: false,
        reviewNotes: notes,
      }).catch((err) => {
        console.error("[apns] reject notify failed:", err)
      })
    )
  }

  return data
}

export async function requestCommunityUploadInfo(
  uploadId: string,
  message: string
) {
  const upload = await getCommunityUpload(uploadId)
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.rpc("request_community_upload_info", {
    p_upload_id: uploadId,
    p_message: message,
    p_actor: "admin",
  })
  if (error) throw new Error(error.message)
  return { result: data, upload }
}

export async function blockCommunitySubmitter(
  uploadId: string,
  reason: string
) {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.rpc("block_community_submitter", {
    p_upload_id: uploadId,
    p_reason: reason,
    p_actor: "admin",
  })
  if (error) throw new Error(error.message)
  return data
}

export type ModerationEvent = {
  id: number
  action: string
  actor: string
  notes: string | null
  createdAt: string
}

export async function listModerationEvents(
  uploadId: string
): Promise<ModerationEvent[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("community_upload_moderation_events")
    .select("id,action,actor,notes,created_at")
    .eq("upload_id", uploadId)
    .order("created_at", { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []).map((row) => ({
    id: row.id as number,
    action: row.action as string,
    actor: row.actor as string,
    notes: (row.notes as string | null) ?? null,
    createdAt: row.created_at as string,
  }))
}

export async function createPendingUploadSignedUrls(
  videoKey: string,
  thumbKey: string,
  expiresInSeconds = 3600
) {
  const origin = getR2PublicBaseUrl()
  const expiresAt = new Date(Date.now() + expiresInSeconds * 1000).toISOString()

  const [videoUrl, thumbUrl] = await Promise.all([
    r2PresignGetUrl(videoKey, expiresInSeconds),
    r2PresignGetUrl(thumbKey, expiresInSeconds),
  ])
  return { videoUrl, thumbUrl, origin, expiresAt }
}

export const MARKETING_CATALOG_CACHE_TAGS = [
  MARKETING_GALLERY_CACHE_TAG,
  MARKETING_HOME_PICK_CACHE_TAG,
  PUBLIC_CATALOG_CACHE_TAG,
] as const

/**
 * Purges the homepage + public gallery caches in-process. Admin routes call
 * this directly instead of POSTing to `/api/revalidate/catalog`, which cost a
 * second invocation and silently no-op'd without the secret + site URL env.
 *
 * Soft expire ("default"): avoids a global stampede that rebuilds every
 * wallpaper/list page at once after bulk catalog edits.
 */
export async function revalidateMarketingCatalog() {
  for (const tag of MARKETING_CATALOG_CACHE_TAGS) {
    revalidateTag(tag, "default")
  }
}
