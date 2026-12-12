import { LeadBand, SourcesBand } from "@/components/landings/bands"
import { Film } from "@/components/landings/film.client"
import { layoutGroups } from "@/components/landings/group-bands"
import { LandingCta } from "@/components/landings/landing-cta"
import {
  Breadcrumbs,
  CheckedMeta,
  headerAfterCrumbs,
} from "@/components/landings/page-chrome"
import { splitSections } from "@/components/landings/sections"
import { Action } from "@/components/product/action"
import { Faq } from "@/components/product/faq"
import { GetMacWall } from "@/components/product/get-macwall"
import { PageHeader } from "@/components/product/page-header"
import { JsonLd } from "@/components/seo/json-ld"
import { webPageWithBreadcrumbsJsonLd } from "@/lib/legal-page-json-ld"
import { MARKETING_LOCK_SCREEN_VIDEO_MP4_URL } from "@/lib/marketing-assets-urls"
import { createSeoPageMetadata } from "@/lib/seo/create-page-metadata"
import { faqPageJsonLd } from "@/lib/seo/json-ld-helpers"
import { screenSaverMacPage } from "@/lib/seo/landing-pages"
import { canonicalSiteOrigin } from "@/lib/site-url"

import { ModesBand } from "./_components/modes-band"
import { StepsBand } from "./_components/steps-band"

const page = screenSaverMacPage

export const metadata = createSeoPageMetadata(page)

/** Analytics location the legacy SeoLandingPage CTAs used. Never rename. */
const LOCATION = "seo_landing"

/** The site's Lock Screen recording (the legacy Lock Screen feature's). */
const LOCK_SCREEN_POSTER_SRC = "/hero/lockscreen-poster.avif"

const HOW_TO = "How to set a video screen saver on Mac"
const MODES = "What changes with each playback mode"

/**
 * /screen-saver-mac as an Apple product story: a dark opening with the Lock
 * Screen film, the lead, the how-to as numbered tiles, the two playback
 * modes on a dark band, the remaining sections as topic rows, the FAQ, the
 * closing CTA and the Sources. Words, JSON-LD and analytics are the legacy
 * page's.
 */
export default function ScreenSaverMacPage() {
  const { lead, groups } = splitSections(page.sections)
  const howTo = groups.find((group) => group.heading === HOW_TO)
  const modes = groups.find((group) => group.heading === MODES)
  const { bands, sources } = layoutGroups(
    groups.filter((group) => group !== howTo && group !== modes),
    {
      startTone: "light",
      tableLabel: page.headline,
      rowsLabel: "More about screen savers",
    }
  )
  const faq = page.faq ?? []

  return (
    <>
      <JsonLd
        payload={webPageWithBreadcrumbsJsonLd({
          origin: canonicalSiteOrigin(),
          pathname: page.pathname,
          pageTitle: page.headline,
          headline: page.headline,
          description: page.description,
          breadcrumbName: "Screen savers",
          datePublishedIso: page.publishedAt,
          dateModifiedIso: page.updatedAt,
          aboutId: "#softwareapplication",
        })}
      />
      {faq.length > 0 ? <JsonLd payload={faqPageJsonLd(faq)} /> : null}

      <div className="bg-night">
        <Breadcrumbs
          tone="dark"
          items={[
            { label: "Home", href: "/" },
            { label: "Screen savers", href: page.pathname },
          ]}
        />
      </div>
      <PageHeader
        tone="dark"
        size="display"
        title={page.headline}
        intro={<p>{page.description}</p>}
        meta={page.updatedAt ? <CheckedMeta iso={page.updatedAt} /> : undefined}
        actions={
          <>
            <GetMacWall location={LOCATION} size="lg">
              Download for Mac
            </GetMacWall>
            <Action href="/pricing" variant="link-night" chevron>
              View pricing
            </Action>
          </>
        }
        media={
          <Film
            src={MARKETING_LOCK_SCREEN_VIDEO_MP4_URL}
            poster={LOCK_SCREEN_POSTER_SRC}
            label="A MacWall live wallpaper playing on the Mac Lock Screen"
            tone="dark"
          />
        }
        className={headerAfterCrumbs}
      />

      {lead.length > 0 ? (
        <LeadBand blocks={lead} tone="light" tableLabel={page.headline} />
      ) : null}
      {howTo ? <StepsBand group={howTo} tone="alt" /> : null}
      {modes ? <ModesBand group={modes} /> : null}
      {bands}

      {faq.length > 0 ? (
        <Faq
          title="Frequently asked questions"
          tone="alt"
          items={faq.map((item) => ({ q: item.question, a: item.answer }))}
        />
      ) : null}

      <LandingCta
        location={LOCATION}
        tone="light"
        secondary={
          <Action href="/blog" variant="link" chevron>
            Read the blog
          </Action>
        }
      />

      {sources ? <SourcesBand group={sources} divider /> : null}
    </>
  )
}
