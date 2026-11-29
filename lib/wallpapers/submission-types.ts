export type WebsiteSubmission = {
  id: string
  title: string
  slug: string
  category: string
  tags: string[]
  creatorName: string | null
  creditUrl: string | null
  uploaderEmail: string
  status: "pending" | "approved" | "rejected"
  resolution: string
  width: number | null
  height: number | null
  durationSeconds: number
  fileSizeBytes: number
  contentType: string
  createdAt: string
  approvedWallpaperId: string | null
  reviewNotes: string | null
  rightsAttestedAt: string
  ipFlags: string[]
  catalogPath: string | null
}
