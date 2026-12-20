import { DiscordIcon, Mail01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { GuideTile, TileGrid } from "@/components/articles/article-tiles"
import { LinkList } from "@/components/articles/related"
import { HelpNav } from "@/components/articles/section-nav"
import { Action, actionVariants } from "@/components/product/action"
import { Container, Section } from "@/components/product/layout"
import { PageHeader } from "@/components/product/page-header"
import { SectionTitle } from "@/components/product/section-title"
import { Tile } from "@/components/product/tile"
import { JsonLd } from "@/components/seo/json-ld"
import { HELP_TOPICS } from "@/lib/docs/help-topics"
import { docsLastUpdatedIso, docsPagesBySection } from "@/lib/docs/pages"
import { macwall } from "@/lib/macwall-site"
import { createSeoPageMetadata } from "@/lib/seo/create-page-metadata"
import { collectionPageJsonLd } from "@/lib/seo/json-ld-helpers"
import type { SeoContentPage } from "@/lib/content/types"
import { cn } from "@/lib/utils"

const PAGE: SeoContentPage = {
  slug: "docs",
  pathname: "/docs",
  // Names the brand, so brandedTitle keeps it as written.
  title: `${macwall.name} Help Center: Setup, Lock Screen and Fixes`,
  headline: `${macwall.name} help center`,
  description:
    "Find answers fast: install, live wallpapers, Lock Screen, your license, refunds, and fixes for common problems.",
  keywords: [
    "macwall help",
    "macwall documentation",
    "macwall support",
    "live wallpaper mac setup",
  ],
  sections: [],
}

export const metadata = createSeoPageMetadata(PAGE)

const MORE_READING = [
  { label: "Quick answers (FAQ)", href: "/faq" },
  { label: "Blog", href: "/blog" },
  { label: "Developers: API & feeds", href: "/docs/public-api" },
] as const

/**
 * The help center in Apple Support's format: the topic tiles, every article
 * grouped by section, and a "Still stuck?" tile with the ways to reach a
 * person.
 */
export default function HelpCenterPage() {
  const groups = docsPagesBySection()
  const articles = groups.flatMap((group) => group.pages)

  return (
    <>
      <JsonLd
        payload={collectionPageJsonLd({
          pathname: PAGE.pathname,
          name: `${macwall.name} Help Center`,
          description: PAGE.description,
          // Same label as the Docs crumb on every docs page.
          breadcrumbLabel: "Docs",
          dateModified: docsLastUpdatedIso(),
          items: articles.map((page) => ({
            name: page.title,
            pathname: page.pathname,
          })),
        })}
      />
      <HelpNav current="/docs" />

      <PageHeader
        id="help-title"
        title={PAGE.headline}
        intro={<p>{PAGE.description}</p>}
        className="pb-12! md:pb-16!"
      />

      <Section tone="alt" aria-labelledby="help-topics-title">
        <SectionTitle id="help-topics-title" title="Browse by topic." />
        <Container width="wide" className="mt-10 md:mt-14">
          <TileGrid>
            {HELP_TOPICS.map((topic) => (
              <GuideTile
                key={topic.href}
                href={topic.href}
                tone="paper"
                icon={
                  <HugeiconsIcon
                    icon={topic.icon}
                    size={22}
                    strokeWidth={1.75}
                    aria-hidden
                  />
                }
                title={topic.title}
                description={topic.description}
                linkLabel={topic.linkLabel}
              />
            ))}
          </TileGrid>
        </Container>
      </Section>

      <Section tone="light" aria-labelledby="help-articles-title">
        <SectionTitle id="help-articles-title" title="All help articles." />
        <Container width="wide" className="mt-10 md:mt-14">
          <div className="grid gap-x-12 gap-y-12 md:grid-cols-2 lg:gap-x-20">
            {groups.map((group) => (
              <section
                key={group.id}
                aria-labelledby={`help-group-${group.id}`}
                className="min-w-0"
              >
                <h3
                  id={`help-group-${group.id}`}
                  className="text-[21px] leading-[1.19] font-semibold tracking-[0.011em] md:text-[24px] md:leading-[1.1667] md:tracking-[0.009em]"
                >
                  {group.label}
                </h3>
                <LinkList
                  items={group.pages.map((page) => ({
                    href: page.pathname,
                    title: page.navLabel,
                    description: page.description,
                  }))}
                />
              </section>
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="light" space="none" aria-labelledby="help-contact-title" className="pb-20 md:pb-28 lg:pb-32">
        <Container width="wide">
          <Tile
            tone="alt"
            padding="lg"
            className="gap-8 md:flex-row md:items-center md:justify-between"
          >
            <div className="max-w-copy">
              <h2
                id="help-contact-title"
                className="text-[28px] leading-[1.143] font-semibold tracking-[0.007em] md:text-[32px] md:leading-[1.125] md:tracking-[0.004em]"
              >
                Still stuck?
              </h2>
              <p className="mt-3 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft">
                A real person replies within 1 to 2 business days, usually
                sooner. Or ask on Discord, where other people answer too.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Action href="/contact" size="lg" className="gap-2">
                <HugeiconsIcon
                  icon={Mail01Icon}
                  size={18}
                  strokeWidth={1.75}
                  aria-hidden
                />
                Contact us
              </Action>
              <a
                href={macwall.discordInvite}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  actionVariants({ variant: "secondary", size: "lg" }),
                  "gap-2"
                )}
              >
                <HugeiconsIcon
                  icon={DiscordIcon}
                  size={18}
                  strokeWidth={1.75}
                  aria-hidden
                />
                Ask on Discord
              </a>
            </div>
          </Tile>
          <p className="mt-8 text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft">
            More reading:{" "}
            {MORE_READING.map((link, index) => (
              <span key={link.href}>
                {index > 0 ? <span aria-hidden> · </span> : null}
                <Action
                  href={link.href}
                  variant="link"
                  className="text-[14px] tracking-[-0.016em]"
                >
                  {link.label}
                </Action>
              </span>
            ))}
          </p>
        </Container>
      </Section>
    </>
  )
}
