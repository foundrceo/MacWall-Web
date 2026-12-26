import {
  LeadBand,
  LinkTiles,
  SourcesBand,
  type BandTone,
} from "@/components/landings/bands"
import { CompareNav } from "@/components/landings/compare-nav"
import { layoutGroups } from "@/components/landings/group-bands"
import { renderInline } from "@/components/landings/inline"
import { comparedAppNode } from "@/components/landings/json-ld"
import { LandingCta } from "@/components/landings/landing-cta"
import {
  Breadcrumbs,
  CheckedMeta,
  headerAfterCrumbs,
} from "@/components/landings/page-chrome"
import { splitSections } from "@/components/landings/sections"
import { Action } from "@/components/product/action"
import { Faq } from "@/components/product/faq"
import { PageHeader } from "@/components/product/page-header"
import { JsonLd } from "@/components/seo/json-ld"
import { macwall } from "@/lib/macwall-site"
import {
  compareIndexPage,
  compareIntroSections,
  compareLiveSections,
  compareOutroSections,
  compareSourcesSections,
  comparisonPages,
  macWallpaperApps,
  type MacWallpaperAppEntry,
} from "@/lib/seo/compare-pages"
import { macwallPriceFacts } from "@/lib/seo/comparison-facts"
import { createSeoPageMetadata } from "@/lib/seo/create-page-metadata"
import {
  absoluteUrl,
  collectionPageJsonLd,
  faqPageJsonLd,
  jsonLdGraph,
  siteEntityIds,
  type JsonLdNode,
} from "@/lib/seo/json-ld-helpers"
import { canonicalSiteOrigin } from "@/lib/site-url"

import { AppTableBand } from "./_components/app-table-band"
import { HowToChoose } from "./_components/how-to-choose"

export const metadata = createSeoPageMetadata(compareIndexPage)

/** Analytics location the legacy /compare CTA used. Never rename. */
const LOCATION = "compare_index"

/**
 * The compared apps as an ItemList of SoftwareApplication nodes. MacWall is
 * the site graph's own node; for the others only sourced fields are used
 * (name, developer when the source names one, platforms, source URL), never
 * a rating or an invented value.
 */
function appsItemList(
  origin: string,
  apps: readonly MacWallpaperAppEntry[]
): JsonLdNode {
  const ids = siteEntityIds(origin)
  return {
    "@type": "ItemList",
    "@id": `${absoluteUrl(origin, compareIndexPage.pathname)}#apps`,
    name: "Mac wallpaper apps compared",
    numberOfItems: apps.length,
    itemListElement: apps.map((app, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item:
        app.name === macwall.name
          ? { "@id": ids.softwareApplication }
          : // Not a SoftwareApplication: no offers or ratings for other
            // apps, so it would be an invalid Software App item.
            comparedAppNode({
              name: app.name,
              url: absoluteUrl(origin, app.siteUrl),
              operatingSystem: app.platforms,
              developer: /^Not (stated|named)/.test(app.developer)
                ? undefined
                : app.developer,
            }),
    })),
  }
}

/**
 * /compare in Apple's compare format: one pick per need, the full app table
 * with counts by type, the live wallpaper apps on their own (Intel and Lock
 * Screen table, licenses and refunds, macOS versions, what MacWall includes,
 * library sizes, where MacWall is weaker; the old /best-live-wallpaper-mac
 * page), "How to choose" as tiles, our comparison pages as linked tiles, the
 * FAQ, a platform-aware CTA (Macs download, everyone else gets Send to my
 * Mac) and the Sources as footnotes.
 */
export default function CompareIndexPage() {
  const page = compareIndexPage
  const origin = canonicalSiteOrigin()
  const apps = macWallpaperApps()
  const intro = splitSections(compareIntroSections)
  const tableGroup = intro.groups[0]
  const tableIntro = tableGroup?.blocks[0]
  const outro = splitSections(compareOutroSections)
  const live = layoutGroups(
    splitSections(compareLiveSections(macwallPriceFacts())).groups,
    {
      startTone: "alt",
      tableLabel: "Live wallpaper apps for Mac",
      rowsLabel: "MacWall against the other live wallpaper apps",
    }
  )
  // Tones alternate from the live bands on: How to choose, the comparison
  // pages, the FAQ, then the CTA.
  const flip = (tone: BandTone): BandTone => (tone === "alt" ? "light" : "alt")
  const chooseTone = live.endTone
  const linksTone = flip(chooseTone)
  const faqTone = flip(linksTone)
  const ctaTone = flip(faqTone)
  const sources = splitSections(compareSourcesSections(apps)).groups[0]
  const faq = page.faq ?? []

  return (
    <>
      <JsonLd
        payload={jsonLdGraph(
          collectionPageJsonLd({
            pathname: page.pathname,
            name: page.headline,
            description: page.description,
            breadcrumbLabel: "Compare",
            dateModified: page.updatedAt,
            items: comparisonPages.map((entry) => ({
              name: entry.headline,
              pathname: entry.pathname,
            })),
          }),
          appsItemList(origin, apps)
        )}
      />
      {faq.length > 0 ? <JsonLd payload={faqPageJsonLd(faq)} /> : null}

      <CompareNav current={page.pathname} location={LOCATION} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Compare", href: page.pathname },
        ]}
      />
      <PageHeader
        title={page.headline}
        intro={<p>{page.description}</p>}
        meta={page.updatedAt ? <CheckedMeta iso={page.updatedAt} /> : undefined}
        className={headerAfterCrumbs}
      />

      <LeadBand
        blocks={intro.lead}
        tone="alt"
        tableLabel="Mac wallpaper apps compared"
      />

      <AppTableBand
        heading={tableGroup?.heading ?? "All apps at a glance"}
        intro={
          tableIntro?.type === "p" ? (
            <p>{renderInline(tableIntro.text)}</p>
          ) : null
        }
        apps={apps}
        tone="light"
      />

      {live.bands}

      {outro.groups.map((group) => (
        <HowToChoose key={group.heading} group={group} tone={chooseTone} />
      ))}

      <LinkTiles
        heading="Our comparison pages"
        items={comparisonPages.map(
          (entry) =>
            `[${entry.headline}](${entry.pathname}): ${entry.description}`
        )}
        tone={linksTone}
      />

      {faq.length > 0 ? (
        <Faq
          title="Frequently asked questions"
          tone={faqTone}
          items={faq.map((item) => ({ q: item.question, a: item.answer }))}
        />
      ) : null}

      <LandingCta
        location={LOCATION}
        tone={ctaTone}
        secondary={
          <Action href="/wallpapers" variant="link" chevron>
            Browse the catalog
          </Action>
        }
      />

      {sources ? (
        <SourcesBand group={sources} divider={ctaTone === "light"} />
      ) : null}
    </>
  )
}
