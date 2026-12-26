import { notFound } from "next/navigation"
import type { Metadata } from "next"

import { Action } from "@/components/product/action"
import { Faq } from "@/components/product/faq"
import { Container, Section } from "@/components/product/layout"
import { PageHeader } from "@/components/product/page-header"
import { SectionTitle, SubTitle } from "@/components/product/section-title"
import { Tile } from "@/components/product/tile"
import { JsonLd } from "@/components/seo/json-ld"
import { macwall } from "@/lib/macwall-site"
import { createSeoPageMetadata } from "@/lib/seo/create-page-metadata"
import {
  faqPageJsonLd,
  jsonLdGraph,
  siteEntityIds,
  webPageJsonLd,
} from "@/lib/seo/json-ld-helpers"
import { canonicalSiteOrigin, canonicalSitePath } from "@/lib/site-url"
import {
  getTool,
  TOOL_COLOR_COLLECTIONS,
  TOOL_DISPLAY_LINKS,
  TOOLS_HUB_PATH,
  tools,
} from "@/lib/tools/tools"

import { CollageMaker } from "../_components/collage-maker.client"
import { ColorCollectionsProvider } from "../_components/color-collections.client"
import { ColorPalette } from "../_components/color-palette.client"
import { FileChecker } from "../_components/file-checker.client"
import { GifToVideo } from "../_components/gif-to-video.client"
import { MonitorSplitter } from "../_components/monitor-splitter.client"
import { NotchHider } from "../_components/notch-hider.client"
import { ScreenResolution } from "../_components/screen-resolution.client"
import {
  ChipLinks,
  DisplaySources,
  FactTiles,
  MacDisplayTable,
  ToolIcon,
  ToolTiles,
} from "../_components/tool-sections"
import { ToolsNav } from "../_components/tools-nav"
import { WallpaperResizer } from "../_components/wallpaper-resizer.client"

type PageProps = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return tools.map((tool) => ({ slug: tool.slug }))
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const tool = getTool((await params).slug)
  return tool ? createSeoPageMetadata(tool) : {}
}

const TOOL_UI: Record<string, () => React.ReactNode> = {
  "wallpaper-resizer": () => <WallpaperResizer />,
  "screen-resolution": () => <ScreenResolution />,
  "color-palette": () => <ColorPalette />,
  "gif-to-video-wallpaper": () => <GifToVideo />,
  "macbook-notch-wallpaper": () => <NotchHider />,
  "dual-monitor-wallpaper": () => <MonitorSplitter />,
  "wallpaper-checker": () => <FileChecker />,
  "wallpaper-collage-maker": () => <CollageMaker />,
}

const LIVE_POINTS = [
  `${macwall.name} plays 4K video wallpapers behind your windows on macOS.`,
  "Every wallpaper page shows its resolution and the colors measured from it.",
  "Every download starts with a free 24-hour trial.",
]

export default async function ToolPage({ params }: PageProps) {
  const tool = getTool((await params).slug)
  if (!tool) notFound()
  const origin = canonicalSiteOrigin()
  const url = canonicalSitePath(tool.pathname)
  const appId = `${url}#app`
  const organizationId = siteEntityIds(origin).organization

  // WebPage carries the breadcrumb and points at the tool; `breadcrumb` is a
  // WebPage property, so it never sits on the WebApplication itself.
  const jsonLd = jsonLdGraph(
    webPageJsonLd({
      origin,
      pathname: tool.pathname,
      name: tool.title,
      headline: tool.headline,
      description: tool.description,
      mainEntity: appId,
      breadcrumbs: [{ name: "Tools", pathname: TOOLS_HUB_PATH }],
      breadcrumbName: tool.name,
      dateModified: tool.updatedAt,
    }),
    {
      "@type": "WebApplication",
      "@id": appId,
      name: tool.name,
      url,
      description: tool.description,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any (runs in a web browser)",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        seller: { "@id": organizationId },
      },
      publisher: { "@id": organizationId },
    }
  )

  const isPalette = tool.slug === "color-palette"
  const showDisplays = !tool.hideDisplays
  const ui = TOOL_UI[tool.slug]?.()

  return (
    <>
      <JsonLd payload={jsonLd} />
      <JsonLd payload={faqPageJsonLd(tool.faq)} />
      <ToolsNav current={tool.pathname} />
      <PageHeader
        eyebrow={
          <span className="mb-3 inline-flex md:mb-1">
            <ToolIcon slug={tool.slug} size={64} />
          </span>
        }
        title={tool.headline}
        intro={<p>{tool.line}</p>}
      >
        <Container width="page" className="mt-10 md:mt-14">
          {isPalette ? (
            <ColorCollectionsProvider collections={TOOL_COLOR_COLLECTIONS}>
              {ui}
            </ColorCollectionsProvider>
          ) : (
            ui
          )}
        </Container>
      </PageHeader>

      <Section tone="alt" aria-labelledby="answer">
        <SectionTitle
          id="answer"
          title={tool.question}
          intro={<p>{tool.answer}</p>}
          link={
            tool.guide ? (
              <Action href={tool.guide.href} variant="link" chevron>
                {tool.guide.label}
              </Action>
            ) : undefined
          }
        />
        <Container width="wide" className="mt-16 md:mt-24">
          <SubTitle
            as="h2"
            id="facts"
            title={`What the ${tool.name.toLowerCase()} does`}
          />
          <div className="mt-8 md:mt-10">
            <FactTiles facts={tool.facts} tone="paper" />
          </div>
        </Container>
      </Section>

      <Section tone="light" aria-labelledby="how-to">
        <SectionTitle id="how-to" title="How to use it" />
        <Container width="wide" className="mt-10 md:mt-14">
          <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-4">
            {tool.steps.map((step, i) => (
              <Tile key={step.title} as="li" tone="alt" padding="md">
                <span
                  aria-hidden
                  className="grid size-10 place-items-center rounded-full bg-ink-strong text-[17px] font-semibold text-white tabular-nums"
                >
                  {i + 1}
                </span>
                <p className="mt-8 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft">
                  <span className="sr-only">Step {i + 1}: </span>
                  <span className="font-semibold text-ink-strong">
                    {step.title}.
                  </span>{" "}
                  {step.body}
                </p>
              </Tile>
            ))}
          </ol>
        </Container>
      </Section>

      {showDisplays ? (
        <Section tone="alt" aria-labelledby="screens">
          <SectionTitle id="screens" title="Native resolution of every Mac" />
          <Container width="wide" className="mt-10 md:mt-14">
            <MacDisplayTable tone="paper" />
          </Container>
          <Container width="wide" className="mt-16 md:mt-24">
            <SubTitle
              as="h2"
              id="wallpapers"
              title="Live wallpapers for each screen"
            />
            <p className="mt-5 max-w-copy font-system text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft md:text-[21px] md:leading-[1.381] md:tracking-[0.011em]">
              Each page picks live wallpapers by how well they cover that screen
              at its native resolution, using Apple&apos;s numbers for every
              model.
            </p>
            <div className="mt-8">
              <ChipLinks
                label="Live wallpapers by Mac display"
                links={TOOL_DISPLAY_LINKS}
                tone="paper"
              />
            </div>
          </Container>
        </Section>
      ) : isPalette && TOOL_COLOR_COLLECTIONS.length > 0 ? (
        <Section tone="alt" aria-labelledby="colors">
          <SectionTitle
            id="colors"
            title="Live wallpapers by color"
            intro={
              <p>
                Each collection gathers the live wallpapers in that color, so a
                palette you like here leads to loops that match it.
              </p>
            }
          />
          <Container width="wide" className="mt-8 md:mt-10">
            <ChipLinks
              label="Live wallpaper color collections"
              links={TOOL_COLOR_COLLECTIONS.map((entry) => ({
                href: entry.href,
                label: entry.name,
              }))}
              tone="paper"
            />
          </Container>
        </Section>
      ) : null}

      <Section tone="dark" aria-labelledby="live">
        <Container width="page" className="text-center font-system">
          <h2
            id="live"
            className="text-[32px] leading-[1.125] font-semibold tracking-[0.004em] text-balance md:text-[48px] md:leading-[1.0834] md:tracking-[-0.003em] lg:text-[56px] lg:leading-[1.0715] lg:tracking-[-0.005em]"
          >
            Want it to move?
          </h2>
          <ul className="mx-auto mt-8 max-w-copy space-y-3 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-night-soft md:text-[21px] md:leading-[1.381] md:tracking-[0.011em]">
            {LIVE_POINTS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            <Action href="/download" size="lg">
              Download {macwall.name}
            </Action>
            <Action href="/wallpapers" variant="link-night" chevron>
              Browse live wallpapers
            </Action>
          </div>
        </Container>
      </Section>

      <Section tone="light" aria-labelledby="more">
        <SectionTitle
          id="more"
          title="More tools"
          link={
            <Action href={TOOLS_HUB_PATH} variant="link" chevron>
              All tools
            </Action>
          }
        />
        <Container width="wide" className="mt-10 md:mt-14">
          <ToolTiles after={tool.slug} />
        </Container>
        {showDisplays ? (
          <Container width="wide" className="mt-16 md:mt-24">
            <h2
              id="sources"
              className="font-system text-[17px] leading-[1.24] font-semibold tracking-[-0.022em]"
            >
              Sources
            </h2>
            <div className="mt-3">
              <DisplaySources />
            </div>
          </Container>
        ) : null}
      </Section>

      <Faq
        tone="alt"
        title="Good questions."
        items={tool.faq.map((item) => ({ q: item.question, a: item.answer }))}
      >
        <p className="mt-10 font-system text-[17px] tracking-[-0.022em] text-ink-soft">
          Something else? Write to{" "}
          <a
            href={`mailto:${macwall.supportEmail}`}
            className="text-link hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
          >
            {macwall.supportEmail}
          </a>
          .
        </p>
      </Faq>
    </>
  )
}
