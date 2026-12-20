import { ArticleBody, ContentBlocks } from "@/components/articles/article-body"
import { Breadcrumbs } from "@/components/articles/breadcrumbs"
import { renderInline } from "@/components/articles/inline"
import { GuideTileSection, LinkList } from "@/components/articles/related"
import { HelpNav } from "@/components/articles/section-nav"
import { Container, Section } from "@/components/product/layout"
import { PageHeader } from "@/components/product/page-header"
import { Prose } from "@/components/product/prose"
import { Tile } from "@/components/product/tile"
import { JsonLd } from "@/components/seo/json-ld"
import { faqAnswers, faqAnswersByTopic, faqHubPage } from "@/lib/faq/answers"
import { faqHubJsonLd } from "@/lib/faq/json-ld"
import { createSeoPageMetadata } from "@/lib/seo/create-page-metadata"
import { canonicalSiteOrigin } from "@/lib/site-url"

export const metadata = createSeoPageMetadata(faqHubPage)

const GUIDES = [
  {
    href: "/docs/install-macwall",
    title: "Install MacWall",
    description:
      "Download, install and set your first live wallpaper in about two minutes.",
  },
  {
    href: "/docs/uninstall-macwall",
    title: "Uninstall MacWall",
    description:
      "Remove the app and its downloads and get your own wallpaper back.",
  },
  {
    href: "/docs/troubleshooting",
    title: "Fix common issues",
    description:
      "A wallpaper that won't appear, a frozen frame or downloads that fail.",
  },
] as const

/**
 * The FAQ hub in Apple Support's format: every question, grouped by topic in
 * tiles that jump to the answer, then every answer in full (each an <article>
 * whose id is its slug, so `/faq#{slug}` lands on it), then the how-to guides.
 * Priced at render time; the sale-boundary cron re-renders it when a sale
 * starts or ends.
 */
export default function FaqHubPage() {
  const groups = faqAnswersByTopic()

  // The hub's intro paragraphs go in the header; any other block type
  // (none today) renders as prose under it.
  const introBlocks = faqHubPage.sections.filter((block) => block.type === "p")
  const otherBlocks = faqHubPage.sections.filter((block) => block.type !== "p")

  return (
    <>
      <JsonLd payload={faqHubJsonLd(faqAnswers(), canonicalSiteOrigin())} />
      <HelpNav current="/faq" />
      <Container width="wide" className="pt-5 md:pt-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "FAQ", href: faqHubPage.pathname },
          ]}
        />
      </Container>
      <PageHeader
        id="faq-title"
        title={faqHubPage.headline}
        intro={
          <>
            <p>{faqHubPage.description}</p>
            {introBlocks.map((block, index) =>
              block.type === "p" ? (
                <p key={index}>{renderInline(block.text)}</p>
              ) : null
            )}
          </>
        }
        className="pt-8! md:pt-10! lg:pt-12!"
      />
      {otherBlocks.length > 0 ? (
        <ArticleBody as="div" sections={otherBlocks} className="pb-16" />
      ) : null}

      <Section tone="alt" aria-label="Questions by topic">
        <Container width="wide">
          {/* Columns, not rows: a topic with one question sits under a long
              one instead of stretching to its height. */}
          <div className="-mb-5 gap-5 md:-mb-6 md:gap-6 lg:columns-2">
            {groups.map((group) => (
              <Tile
                key={group.topic}
                as="article"
                tone="paper"
                padding="lg"
                className="mb-5 min-w-0 break-inside-avoid md:mb-6"
              >
                <h2
                  id={`faq-index-${group.topic}`}
                  className="text-[24px] leading-[1.1667] font-semibold tracking-[0.009em] text-balance md:text-[28px] md:leading-[1.143] md:tracking-[0.007em]"
                >
                  {group.label}
                </h2>
                <LinkList
                  className="mt-5 border-t border-line [&>li:last-child]:border-b-0"
                  items={group.answers.map((answer) => ({
                    href: answer.pathname,
                    title: answer.question,
                    description: answer.description,
                  }))}
                />
              </Tile>
            ))}
          </div>
        </Container>
      </Section>

      {groups.map((group) => (
        <Section
          key={group.topic}
          tone="light"
          aria-labelledby={`faq-topic-${group.topic}`}
        >
          <Container width="copy">
            <h2
              id={`faq-topic-${group.topic}`}
              className="text-[32px] leading-[1.125] font-semibold tracking-[0.004em] text-balance md:text-[40px] md:leading-[1.1] md:tracking-[0]"
            >
              {group.label}
            </h2>
            {group.answers.map((answer) => (
              <article
                key={answer.slug}
                id={answer.slug}
                aria-labelledby={`${answer.slug}-question`}
                className="mt-10 scroll-mt-24 border-t border-line pt-10 md:mt-12 md:pt-12"
              >
                <Prose width="none">
                  <h3 id={`${answer.slug}-question`}>{answer.question}</h3>
                  <p>{answer.answer}</p>
                  <ContentBlocks sections={answer.details} demote />
                  <p data-muted>
                    Go deeper:{" "}
                    {renderInline(
                      answer.docLinks
                        .map((link) => `[${link.label}](${link.href})`)
                        .join(", ")
                    )}
                    .
                  </p>
                </Prose>
              </article>
            ))}
          </Container>
        </Section>
      ))}

      <GuideTileSection
        id="faq-guides-title"
        title="Step-by-step guides"
        items={GUIDES}
      />
    </>
  )
}
