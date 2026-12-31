import type { Metadata } from "next"
import Link from "next/link"
import { JsonLd } from "@/components/seo/json-ld"
import { LegalPage } from "@/components/legal/legal-page"
import { LegalSection } from "@/components/legal/legal-page-section"
import { legalDocumentBySlug } from "@/lib/legal/documents"
import { legalPageMetadata } from "@/lib/legal/metadata"
import { webPageWithBreadcrumbsJsonLd } from "@/lib/legal-page-json-ld"
import { macwall } from "@/lib/macwall-site"
import { canonicalSiteOrigin } from "@/lib/site-url"

const doc = legalDocumentBySlug("acceptable-use")!

export const metadata: Metadata = legalPageMetadata(doc)

export default function LegalAcceptableUsePage() {
  const jsonLd = webPageWithBreadcrumbsJsonLd({
    origin: canonicalSiteOrigin(),
    pathname: doc.href,
    pageTitle: doc.title,
    headline: `${macwall.name} Acceptable Use Policy`,
    description: doc.description,
    dateModifiedIso: macwall.legalEffectiveDateIso,
    legalHub: true,
  })

  return (
    <>
      <JsonLd payload={jsonLd} />
      <LegalPage
        current={doc.href}
        title={`${macwall.name} Acceptable Use Policy`}
        intro={
          <p>
            This Acceptable Use Policy explains how you may use the{" "}
            {macwall.name} app, website, catalog, and community submission
            features. It sits alongside our{" "}
            <Link href="/legal/terms">Terms of Service</Link> and{" "}
            <Link href="/legal/dmca">DMCA Policy</Link>.
          </p>
        }
      >
        <LegalSection id="allowed" title="Allowed Use">
          <ul>
            <li>
              Install and use the App on Macs you control within your license
              limits.
            </li>
            <li>
              Browse and set catalog wallpapers as the App permits for personal
              or internal use.
            </li>
            <li>
              Import your own video files when you have the rights to use them.
            </li>
            <li>
              Submit wallpapers you created, or that you have permission or a
              license to share.
            </li>
          </ul>
        </LegalSection>

        <LegalSection id="prohibited-content" title="Prohibited Content">
          <p>
            Do not upload or import, or put in a title, tag or creator name:
          </p>
          <ul>
            <li>
              Content you do not have the rights to use, including film, TV and
              game footage, characters, logos or brand assets without a license
              or written permission.
            </li>
            <li>A recognizable real person who has not agreed to it.</li>
            <li>
              Illegal, hateful, harassing, pornographic/NSFW, or malware
              content.
            </li>
            <li>
              Anything that sexualizes minors, depicts graphic violence, gore,
              self-harm or animal cruelty, or promotes terrorism, extremism or
              discrimination.
            </li>
            <li>
              Other people&apos;s personal data without consent, or content
              designed to deceive, phish or impersonate.
            </li>
          </ul>
        </LegalSection>

        <LegalSection id="prohibited" title="Prohibited Conduct">
          <ul>
            <li>
              Probe, scrape, disrupt, or overload our systems or those of our
              vendors.
            </li>
            <li>
              Circumvent licensing, device limits, paywalls, or security
              controls.
            </li>
            <li>
              Download, extract, record for reuse or redistribute catalog
              wallpapers outside the App, use them commercially or to train AI
              models, or sell MacWall content as your own product.
            </li>
            <li>
              Share license keys beyond the Mac limit for your plan, or use
              stolen payment methods.
            </li>
          </ul>
        </LegalSection>

        <LegalSection id="submissions" title="Public Catalog Submissions">
          <ul>
            <li>
              <strong>Rights.</strong> Submit only your own work, or work you
              have permission or a license to publish. Uploading confirms it.
            </li>
            <li>
              <strong>Honest credit.</strong> Do not misrepresent who made a
              submission or where it came from, put your own name on someone
              else&apos;s work, or publish under a name that impersonates
              someone.
            </li>
            <li>
              <strong>Review.</strong> A new submission waits until a person
              approves or rejects it. Approval is not a check that the rights
              are real.
            </li>
            <li>
              <strong>Removal.</strong> We can remove a wallpaper after it is
              approved, and we remove it when its rights holder asks. The full
              rules are in our{" "}
              <Link href="/legal/terms#submissions">Terms</Link>.
            </li>
          </ul>
        </LegalSection>

        <LegalSection id="reporting" title="Reporting Violations">
          <p>
            If you see content or behavior that breaks this policy, email{" "}
            <a href={`mailto:${macwall.supportEmail}`}>
              {macwall.supportEmail}
            </a>{" "}
            with a link, screenshot or description. Copyright complaints should
            use our <Link href="/legal/dmca">DMCA / Copyright</Link> process.
          </p>
        </LegalSection>

        <LegalSection id="enforcement" title="Enforcement">
          <p>
            We may reject submissions, remove content, suspend licenses, or
            block access when this policy is violated, and preserve or disclose
            information to law enforcement where the law requires. Repeated
            abuse may lead to permanent bans. Report issues to{" "}
            <a href={`mailto:${macwall.supportEmail}`}>
              {macwall.supportEmail}
            </a>
            .
          </p>
        </LegalSection>

        <LegalSection id="contact" title="Contact">
          <p>
            Questions:{" "}
            <a href={`mailto:${macwall.supportEmail}`}>
              {macwall.supportEmail}
            </a>
            . Last updated {macwall.legalEffectiveDate}.
          </p>
        </LegalSection>
      </LegalPage>
    </>
  )
}
