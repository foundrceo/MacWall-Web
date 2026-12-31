import type { Metadata } from "next"
import Link from "next/link"

import { CommerceGlyph, type GlyphName } from "@/components/commerce/glyphs"
import { Container, Section } from "@/components/product/layout"
import { PageHeader } from "@/components/product/page-header"
import { Prose } from "@/components/product/prose"
import { macwall } from "@/lib/macwall-site"
import { createSimplePageMetadata } from "@/lib/seo/create-page-metadata"

import { UploadForm } from "./_components/upload-form.client"

const PAGE_TITLE = "Upload a wallpaper"
const PAGE_DESCRIPTION = `Submit a live wallpaper to the ${macwall.name} catalog. MP4, MOV, or M4V. Every upload is reviewed before it is published.`

export const metadata: Metadata = createSimplePageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/upload",
  markdownAlternate: false,
})

/** How a submission travels, from the form's own rules and messages. */
const STEPS: readonly { glyph: GlyphName; title: string; body: string }[] = [
  {
    glyph: "upload",
    title: "Upload",
    body: "MP4, MOV, or M4V, up to 100 MB, at least 1280px.",
  },
  {
    glyph: "review",
    title: "Review",
    body: "It stays pending until a reviewer approves it.",
  },
  {
    glyph: "catalog",
    title: "Published",
    body: "Then it shows up in the catalog like every other wallpaper.",
  },
]

/**
 * /upload: Apple's form layout. A title header, a three-step strip, and the
 * form on a white card over the grey band. Turnstile renders only when the
 * server has both keys (same check as before).
 */
export default function UploadWallpaperPage() {
  const siteKey = process.env.TURNSTILE_SITE_KEY?.trim() || ""
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim() || ""
  const turnstileSiteKey = siteKey && secret ? siteKey : null

  return (
    <>
      <PageHeader
        tone="alt"
        eyebrow="Community"
        title={PAGE_TITLE}
        intro={
          <p>
            Share a loop you made. It stays pending until a reviewer approves
            it, then it shows up in the catalog the same way every other
            wallpaper does.
          </p>
        }
        className="pb-10 md:pb-12"
      />

      <Section
        tone="alt"
        space="none"
        aria-label="Submit a wallpaper"
        className="pb-20 md:pb-28"
      >
        <Container width="page">
          <ol className="mx-auto mb-10 grid max-w-[46rem] grid-cols-1 gap-4 font-system sm:grid-cols-3 md:mb-12">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="flex items-start gap-3 sm:flex-col sm:items-center sm:text-center"
              >
                <CommerceGlyph
                  name={step.glyph}
                  className="size-8 shrink-0 md:size-9"
                />
                <p className="text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft">
                  <span className="block font-semibold text-ink-strong">
                    <span className="sr-only">Step {index + 1}: </span>
                    {step.title}
                  </span>
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
          <UploadForm turnstileSiteKey={turnstileSiteKey} />
        </Container>
      </Section>

      <Section tone="light" aria-labelledby="upload-mac-app">
        <Prose>
          <h2 id="upload-mac-app">Or upload from the Mac app</h2>
          <p>
            With {macwall.name} Pro you can also share a loop from the app.
            Click <strong>Add Wallpaper</strong> in the toolbar, choose{" "}
            <strong>Public</strong>, and drop in up to 10 videos. Give each one
            a title of up to 50 characters, check the category and the
            thumbnail, complete the rights declaration, then click{" "}
            <strong>Submit for Review</strong>. A video already in your Library
            can go public too: open its menu and choose{" "}
            <strong>Upload to Community</strong>.
          </p>
          <ul>
            <li>
              <strong>The file</strong>: MP4 or MOV with H.264 or HEVC inside,
              at least 1920 × 1080, up to 300 MB. AV1, ProRes and VP9 are turned
              down for the catalog, because they can show a black desktop on
              many Macs.
            </li>
            <li>
              <strong>The rights declaration</strong>: either you created the
              wallpaper, or you have permission or a license to publish it
              (Creative Commons, a free stock license, written permission, a
              purchased license or another license), naming the original creator
              and linking to the source. Footage from films, shows, games, music
              videos, stock libraries or other artists needs written permission
              from the rights holder.
            </li>
            <li>
              <strong>Review</strong>: a person on the {macwall.name} team
              looks at the loop, the quality and your declaration. Approval
              isn&apos;t proof of rights; those stay your responsibility. Follow
              each upload
              under <strong>Submissions</strong>, filtered by Pending, Approved
              or Rejected.
            </li>
            <li>
              <strong>Private instead</strong>: choose <strong>Private</strong>{" "}
              to keep a video on your Mac only. It skips review and has no
              resolution or size limit. The 3-day trial includes private
              imports. After the trial, private imports require Pro. Public
              submissions from the Mac app always require Pro.
            </li>
          </ul>
          <p>
            New to this?{" "}
            <Link href="/blog/submit-live-wallpaper-mac">
              How to submit a live wallpaper
            </Link>{" "}
            walks through the file, the title and the review.
          </p>
        </Prose>
      </Section>
    </>
  )
}
