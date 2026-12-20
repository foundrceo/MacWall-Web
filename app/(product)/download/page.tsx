import { AppMark } from "@/components/commerce/status-marks"
import { CtaBand } from "@/components/product/cta-band"
import { Faq } from "@/components/product/faq"
import { GetMacWall } from "@/components/product/get-macwall"
import { Action } from "@/components/product/action"
import { Container, Section } from "@/components/product/layout"
import { JsonLd } from "@/components/seo/json-ld"
import { webPageWithBreadcrumbsJsonLd } from "@/lib/legal-page-json-ld"
import { getCurrentRelease } from "@/lib/release/current-release"
import { macwallMarketingCopy } from "@/lib/macwall-marketing-copy"
import {
  macwall,
  macwallMinimumMacOSVersion,
  macwallTrial,
} from "@/lib/macwall-site"
import { MARKETING_GET_PRO_CTA } from "@/lib/pricing/marketing-pricing"
import { downloadPage } from "@/lib/seo/landing-pages"
import { createSeoPageMetadata } from "@/lib/seo/create-page-metadata"
import { faqPageJsonLd } from "@/lib/seo/json-ld-helpers"
import { canonicalSiteOrigin } from "@/lib/site-url"

import {
  FeatureGrid,
  GenericGroup,
  GuideTiles,
  groupSections,
  InstallSteps,
  LeadParagraphs,
  Requirements,
  type SectionGroup,
} from "./_components/sections"

export const metadata = createSeoPageMetadata(downloadPage)

function formatCheckedDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  })
}

function GroupSection({ group }: { group: SectionGroup }) {
  const title = group.title?.toLowerCase() ?? ""
  if (!group.title) return <LeadParagraphs group={group} />
  if (title.startsWith("install")) return <InstallSteps group={group} />
  if (title.startsWith("getting started")) return <GuideTiles group={group} />
  if (title.startsWith("what you get")) return <FeatureGrid group={group} />
  if (title.includes("requirement")) return <Requirements group={group} />
  return <GenericGroup group={group} />
}

/**
 * Light and grey bands alternate down the page: lead text, install steps
 * (grey), what you get (white), requirements (grey), guides (white), then
 * the FAQ (grey). Groups the layout doesn't know keep their place at the end.
 */
const GROUP_ORDER = ["", "install", "what you get", "requirement", "getting started"]

function orderGroups(groups: SectionGroup[]): SectionGroup[] {
  const rank = (group: SectionGroup) => {
    const title = group.title?.toLowerCase() ?? ""
    const index = GROUP_ORDER.findIndex((key) =>
      key === "" ? !group.title : title.includes(key)
    )
    return index === -1 ? GROUP_ORDER.length : index
  }
  return [...groups].sort((a, b) => rank(a) - rank(b))
}

/**
 * /download as an Apple download page: the app icon, the one h1, the
 * platform-aware Download / Send to my Mac pill (analytics location
 * "seo_landing", as on the legacy landing page), then the same content as
 * before (lib/seo/landing-pages: downloadPage) laid out as install steps,
 * feature tiles, a requirements list, guide links and the FAQ.
 */
/** The version line follows the released version (see the ribbon). */
export const revalidate = 3600

export default async function DownloadPage() {
  const release = await getCurrentRelease()
  const origin = canonicalSiteOrigin()

  const webPageLd = webPageWithBreadcrumbsJsonLd({
    origin,
    pathname: downloadPage.pathname,
    pageTitle: "Download",
    headline: downloadPage.headline,
    description: downloadPage.description,
    aboutId: "#softwareapplication",
  })

  const groups = groupSections(downloadPage.sections)
  const faq = downloadPage.faq ?? []

  return (
    <>
      <JsonLd payload={webPageLd} />
      {faq.length > 0 ? <JsonLd payload={faqPageJsonLd(faq)} /> : null}

      <Section
        tone="light"
        space="none"
        aria-labelledby="page-title"
        className="pt-14 pb-14 md:pt-20 md:pb-20 lg:pt-24"
      >
        <Container width="page" className="text-center font-system">
          <div className="flex justify-center">
            <AppMark size={120} />
          </div>
          <p className="mt-8 text-[17px] leading-[1.18] font-semibold tracking-[-0.022em] md:text-eyebrow">
            {macwall.name} {release.version}
          </p>
          <h1
            id="page-title"
            className="mx-auto mt-2 max-w-[16ch] text-[40px] leading-[1.1] font-semibold tracking-[0em] text-balance md:mt-3 md:text-[64px] md:leading-[1.0625] md:tracking-[-0.009em] lg:text-[80px] lg:leading-[1.05] lg:tracking-[-0.015em]"
          >
            {downloadPage.headline}
          </h1>
          <p className="mx-auto mt-6 max-w-copy text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft md:mt-8 md:text-[21px] md:leading-[1.381] md:tracking-[0.011em]">
            {downloadPage.description}
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            {/* Macs get the .dmg; phones, Windows and Linux get "Send to my
                Mac" (data-platform, set before paint). Only one shows. */}
            <GetMacWall location="seo_landing" size="lg">
              Download for Mac
            </GetMacWall>
            <Action href="/pricing" variant="link" chevron>
              View pricing
            </Action>
            <Action href="/blog" variant="link" chevron>
              Read the blog
            </Action>
          </div>
          <p className="mt-6 text-fine text-ink-soft md:text-[14px] md:leading-[1.43] md:tracking-[-0.016em]">
            Free for {macwallTrial.hours} hours. Requires{" "}
            {macwallMinimumMacOSVersion} or later. Released{" "}
            {release.dateLabel}.
          </p>
          {downloadPage.updatedAt ? (
            <p className="mt-2 text-fine text-ink-soft">
              Last checked{" "}
              <time dateTime={downloadPage.updatedAt}>
                {formatCheckedDate(downloadPage.updatedAt)}
              </time>{" "}
              by the {macwall.name} team
            </p>
          ) : null}
        </Container>
      </Section>

      {orderGroups(groups).map((group, index) => (
        <GroupSection key={group.title ?? `lead-${index}`} group={group} />
      ))}

      {faq.length > 0 ? (
        <Faq
          tone="alt"
          title="Frequently asked questions"
          items={faq.map((item) => ({ q: item.question, a: item.answer }))}
        />
      ) : null}

      <CtaBand
        tone="dark"
        title={macwallMarketingCopy.underFooter.title}
        intro={macwallMarketingCopy.underFooter.lead}
        location="bottom_cta"
        primaryLabel="Download for Mac"
        pricing={{ label: MARKETING_GET_PRO_CTA }}
      />
    </>
  )
}
