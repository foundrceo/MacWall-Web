import Link from "next/link"
import type { ReactNode } from "react"

import { LegalLocalNav } from "@/components/legal/legal-local-nav"
import { LegalSection } from "@/components/legal/legal-page-section"
import { LegalReadingBar } from "@/components/legal/legal-reading-bar.client"
import { Container, Section } from "@/components/product/layout"
import { PageHeader } from "@/components/product/page-header"
import { Prose } from "@/components/product/prose"
import { LEGAL_DOCUMENTS } from "@/lib/legal/documents"
import { macwall } from "@/lib/macwall-site"

const BODY_ID = "legal-body"
const TITLE_ID = "legal-document-title"
const COMPANY = { id: "who-we-are", label: "Who We Are" }

/**
 * "Effective: <date>", the line above every legal title (also used by the
 * /legal overview).
 */
export function LegalEffectiveDate() {
  return (
    <span className="block text-[14px] leading-[1.43] font-normal tracking-[-0.016em] text-ink-soft">
      Effective:{" "}
      <time dateTime={macwall.legalEffectiveDateIso}>
        {macwall.legalEffectiveDate}
      </time>
    </span>
  )
}

/**
 * Default "Who We Are" text for legal pages that don't have to name the
 * company: "we" points to the Terms, the one page that names the seller.
 * The legal name appears only where the law needs it (Terms, Privacy,
 * GDPR, CCPA, DMCA agent), which pass their own `company`.
 */
function LegalCompanyNotice() {
  return (
    <p>
      In this policy, &ldquo;{macwall.name},&rdquo; &ldquo;we,&rdquo;
      &ldquo;us&rdquo; and &ldquo;our&rdquo; mean the company that makes and
      sells {macwall.name}, named in our{" "}
      <Link href="/legal/terms#who-we-are">Terms of Service</Link>. Contact:{" "}
      <a href={`mailto:${macwall.supportEmail}`}>{macwall.supportEmail}</a>.
    </p>
  )
}

/**
 * Every /legal document in Apple's legal-page format: the "Legal" local nav,
 * the effective date over a centred title and the document's one-line
 * description, then the document in a centred
 * 692px reading column with numbered sections, and a thin reading-progress
 * line at the top of the window. No "On this page" contents list: big
 * companies' legal pages don't carry one (owner, 2026-12-09).
 *
 * The company that stands behind the document is named in a closing
 * "Who We Are" section. Pass `company` to replace its default text (the
 * Terms define the contracting party there).
 *
 * Props:
 *   current   the page's href (marks it in the local nav)
 *   title     the page h1
 *   intro     opening paragraphs, before section 1
 *   company   "Who We Are" body (default LegalCompanyNotice)
 *   children  LegalSection elements (directly or in fragments)
 */
export function LegalPage({
  current,
  title,
  intro,
  company,
  children,
}: Readonly<{
  current: string
  title: string
  intro: ReactNode
  company?: ReactNode
  children: ReactNode
}>) {
  return (
    <>
      <LegalLocalNav current={current} />
      <LegalReadingBar targetId={BODY_ID} />
      <article aria-labelledby={TITLE_ID}>
        <PageHeader
          id={TITLE_ID}
          size="title"
          eyebrow={<LegalEffectiveDate />}
          title={title}
          intro={
            LEGAL_DOCUMENTS.find((doc) => doc.href === current)?.description
          }
        />
        <Section space="none" className="pb-20 md:pb-28 lg:pb-32">
          <Container width="copy">
            <Prose
              id={BODY_ID}
              width="none"
              center={false}
              className="[counter-reset:legal-section] [&_button]:text-link [&_button]:no-underline [&_button]:hover:underline [&_button]:focus-visible:rounded-sm [&_button]:focus-visible:outline-2 [&_button]:focus-visible:outline-offset-2 [&_button]:focus-visible:outline-action"
            >
              {intro}
              {children}
              <LegalSection id={COMPANY.id} title={COMPANY.label}>
                {company ?? <LegalCompanyNotice />}
              </LegalSection>
            </Prose>
          </Container>
        </Section>
      </article>
    </>
  )
}
