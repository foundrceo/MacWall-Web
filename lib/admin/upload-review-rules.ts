/**
 * Moderation rules shared by the admin review UI and the upload routes:
 * the preset rejection reasons (the uploader always gets one) and the rights
 * and category checks that make a moderator confirm before approving.
 *
 * Pure TypeScript with no imports, so client components can use it too.
 */

export type RejectionReasonId =
  | "too_short"
  | "too_large"
  | "duplicate"
  | "rights_unclear"
  | "low_quality"
  | "other"

export const REJECTION_REASONS: ReadonlyArray<{
  id: RejectionReasonId
  label: string
  /** What the uploader reads in the app. Empty for "other": the note is it. */
  message: string
}> = [
  {
    id: "too_short",
    label: "Too short",
    message: "The clip is under 5 seconds, too short to loop well.",
  },
  {
    id: "too_large",
    label: "Too large",
    message:
      "The file is too large. Trim it or export it smaller and submit again.",
  },
  {
    id: "duplicate",
    label: "Duplicate",
    message: "This wallpaper is already in MacWall or was already submitted.",
  },
  {
    id: "rights_unclear",
    label: "Rights unclear",
    message:
      "We couldn't confirm you have the rights to publish this. Add the original source and license, then submit again.",
  },
  {
    id: "low_quality",
    label: "Low quality",
    message: "The video quality is too low for a wallpaper.",
  },
  { id: "other", label: "Other", message: "" },
]

/**
 * The note the uploader sees for a rejection: the preset reason, plus the
 * moderator's own words when there are any. Null when there is nothing to
 * tell them ("other" with no note, or no reason at all), which the server
 * refuses.
 */
export function rejectionNotes(
  reasonId: string | null | undefined,
  note: string | null | undefined
): string | null {
  const extra = note?.trim() || ""
  const reason = REJECTION_REASONS.find((r) => r.id === reasonId)
  if (!reason || !reason.message) return extra || null
  return extra ? `${reason.message}\n\n${extra}` : reason.message
}

/** Keyword group (lib/admin/ip-flags.ts) → the category it belongs in. */
const CATEGORY_FOR_IP_GROUP: Record<string, string> = {
  "Anime / manga": "Anime",
  "Comics / film / TV": "Heroes",
  Games: "Gaming",
  "Cars / brands": "Cars",
}

export type RightsCheckInput = {
  category: string
  rightsBasis: "own_work" | "licensed" | null
  licenseType: string | null
  sourceUrl: string | null
  /** From ipKeywordFlags: "Group: word, word". */
  ipFlags: string[]
  /** Other uploads from the same install with the same size and length. */
  sameFileUploads?: ReadonlyArray<{ status: string }>
}

/**
 * What a moderator must look at before approving. Each line is a reason to
 * double-check, not a verdict; approving with warnings needs a second,
 * explicit confirmation.
 */
export function approvalWarnings(upload: RightsCheckInput): string[] {
  const warnings: string[] = []
  const groups = upload.ipFlags.map((flag) => flag.split(":")[0]!.trim())
  const named = upload.ipFlags.map((flag) => flag.split(":")[1]?.trim() || "")
  const franchise = named.filter(Boolean).join(", ")

  if (groups.length && upload.rightsBasis === "own_work") {
    warnings.push(
      `The title names ${franchise}, but the uploader says it's their own work.`
    )
  }
  if (
    (upload.licenseType === "creative_commons" ||
      upload.licenseType === "free_stock_license") &&
    !upload.sourceUrl?.trim()
  ) {
    warnings.push(
      "Creative Commons or free stock license with no source link to check it."
    )
  }
  if (
    groups.length &&
    (upload.licenseType === "creative_commons" ||
      upload.licenseType === "free_stock_license")
  ) {
    warnings.push(
      `The title names ${franchise}, which is rarely under a free license.`
    )
  }
  const expected = [
    ...new Set(
      groups.map((group) => CATEGORY_FOR_IP_GROUP[group]).filter(Boolean)
    ),
  ]
  if (expected.length && !expected.includes(upload.category)) {
    warnings.push(
      `Filed under ${upload.category}, but the title suggests ${expected.join(" or ")}.`
    )
  }
  const sameFile = upload.sameFileUploads ?? []
  if (sameFile.length) {
    const statuses = [...new Set(sameFile.map((u) => u.status))].join(", ")
    warnings.push(
      `The same uploader already sent a file with this exact size and length (${statuses}).`
    )
  }
  return warnings
}

export type SameFileRow = {
  id: string
  submitterId: string
  fileSizeBytes: number
  durationSeconds: number
  status: string
}

/**
 * The other uploads that look like the same file as `upload`: same install,
 * exact size and length, still pending or already approved. The list view
 * and the approve route both feed this the whole table's matches, so they
 * always agree on the duplicate warning.
 */
export function sameFileUploads(
  upload: Omit<SameFileRow, "status">,
  candidates: ReadonlyArray<SameFileRow>
): SameFileRow[] {
  return candidates.filter(
    (other) =>
      other.id !== upload.id &&
      other.submitterId === upload.submitterId &&
      other.fileSizeBytes === upload.fileSizeBytes &&
      other.durationSeconds === upload.durationSeconds &&
      (other.status === "pending" || other.status === "approved")
  )
}
