"use client"

/** Who sent the upload and the terms they agreed to by uploading. */

import type { ReactNode } from "react"

import { Badge, CopyButton } from "@/components/admin/ui"

import { DetailSection } from "./review-section"
import { formatDateTime, type UploadItem } from "./review-types"

export function ReviewRightsPanel({
  upload,
}: Readonly<{ upload: UploadItem }>) {
  return (
    <>
      <DetailSection title="Uploader">
        <FactList>
          <Fact label="Install ID">
            <span className="flex items-start gap-1">
              <span className="min-w-0 flex-1">
                <span className="block font-mono text-[12px] leading-5 break-all text-ink-strong">
                  {upload.submitterId}
                </span>
                <span className="block text-[12px] text-ink-soft">
                  Anonymous install, not an account
                </span>
              </span>
              <CopyButton
                value={upload.submitterId}
                label="Copy install ID"
                className="-mt-1 -mr-1 shrink-0"
              />
            </span>
          </Fact>
          <Fact label="Display name">
            {upload.authorName?.trim() || <Missing />}
          </Fact>
          <Fact label="Origin">Community upload</Fact>
          <Fact label="Submitted">{formatDateTime(upload.createdAt)}</Fact>
        </FactList>
      </DetailSection>

      <DetailSection
        title="Upload terms"
        aside={
          <Badge tone={upload.rightsAttestedAt ? "green" : "red"} dot>
            {upload.rightsAttestedAt ? "Agreed" : "Not agreed"}
          </Badge>
        }
      >
        <FactList>
          <Fact label="Agreed">
            {upload.rightsAttestedAt ? (
              formatDateTime(upload.rightsAttestedAt)
            ) : (
              <Missing label="Sent from an app older than the terms" />
            )}
          </Fact>
          {upload.rightsAttestationVersion ? (
            <Fact label="Version">{upload.rightsAttestationVersion}</Fact>
          ) : null}
        </FactList>
      </DetailSection>
    </>
  )
}

function FactList({ children }: Readonly<{ children: ReactNode }>) {
  return <dl className="space-y-2.5 text-[13px]">{children}</dl>
}

/** Label column and a value that wraps: these values are sentences and URLs. */
function Fact({
  label,
  children,
}: Readonly<{ label: string; children: ReactNode }>) {
  return (
    <div className="grid grid-cols-[7.25rem_minmax(0,1fr)] gap-x-3">
      <dt className="text-ink-soft">{label}</dt>
      <dd className="min-w-0 break-words text-ink-strong">{children}</dd>
    </div>
  )
}

function Missing({ label = "None given" }: Readonly<{ label?: string }>) {
  return <span className="text-ink-faint">{label}</span>
}
