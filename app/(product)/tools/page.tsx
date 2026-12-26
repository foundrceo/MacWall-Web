import { Action } from "@/components/product/action"
import { Faq } from "@/components/product/faq"
import { Container, Section } from "@/components/product/layout"
import { PageHeader } from "@/components/product/page-header"
import { SectionTitle } from "@/components/product/section-title"
import { JsonLd } from "@/components/seo/json-ld"
import { macwall } from "@/lib/macwall-site"
import { createSeoPageMetadata } from "@/lib/seo/create-page-metadata"
import { collectionPageJsonLd, faqPageJsonLd } from "@/lib/seo/json-ld-helpers"
import {
  accessedLabel,
  MAC_DISPLAY_SPECS_ACCESSED,
} from "@/lib/seo/mac-displays"
import {
  TOOLS_HUB_FAQ,
  TOOLS_SHARED_FACTS,
  tools,
  toolsHubPage,
} from "@/lib/tools/tools"

import {
  FactTiles,
  MacDisplayTable,
  ToolIcon,
  ToolTiles,
} from "./_components/tool-sections"
import { ToolsNav } from "./_components/tools-nav"

export const dynamic = "force-static"

export const metadata = createSeoPageMetadata(toolsHubPage)

/** /tools: every tool, the screens they size for, and what they share. */
export default function ToolsPage() {
  return (
    <>
      <JsonLd
        payload={collectionPageJsonLd({
          pathname: toolsHubPage.pathname,
          name: toolsHubPage.headline,
          description: toolsHubPage.description,
          breadcrumbLabel: "Tools",
          items: tools.map((tool) => ({
            name: tool.name,
            pathname: tool.pathname,
          })),
        })}
      />
      <JsonLd payload={faqPageJsonLd(TOOLS_HUB_FAQ)} />
      <ToolsNav current={toolsHubPage.pathname} />
      <PageHeader
        size="display"
        eyebrow={
          <span aria-hidden className="mb-4 inline-flex -space-x-2 md:mb-2">
            {tools.map((tool) => (
              <span key={tool.slug} className="rounded-full ring-4 ring-paper">
                <ToolIcon slug={tool.slug} size={48} />
              </span>
            ))}
          </span>
        }
        title="Wallpaper tools for your Mac"
        intro={
          <p>
            Free tools that run in your browser. Size a wallpaper for any Mac
            screen, turn a GIF into a video, hide the notch, or span one picture
            across two monitors.
          </p>
        }
        actions={
          <>
            <Action href={tools[0].pathname} size="lg">
              Open the resizer
            </Action>
            <Action href="/wallpapers" variant="link" chevron>
              Browse live wallpapers
            </Action>
          </>
        }
      />

      <Section tone="alt" aria-labelledby="tools">
        <SectionTitle id="tools" title="Tools" />
        <Container width="wide" className="mt-10 md:mt-14">
          <ToolTiles tone="paper" />
        </Container>
      </Section>

      <Section tone="light" aria-labelledby="screens">
        <SectionTitle
          id="screens"
          title="Every Mac screen, side by side"
          intro={
            <p>
              From Apple&apos;s tech specs, read{" "}
              {accessedLabel(MAC_DISPLAY_SPECS_ACCESSED)}. Sources are listed on
              each tool. Each Mac links the live wallpapers that fit its screen.
            </p>
          }
        />
        <Container width="wide" className="mt-10 md:mt-14">
          <MacDisplayTable />
        </Container>
      </Section>

      <Section tone="alt" aria-labelledby="same">
        <SectionTitle id="same" title="The same in every tool" />
        <Container width="wide" className="mt-10 md:mt-14">
          <FactTiles facts={TOOLS_SHARED_FACTS} tone="paper" />
        </Container>
      </Section>

      <Faq
        title="Good questions."
        items={TOOLS_HUB_FAQ.map((item) => ({
          q: item.question,
          a: item.answer,
        }))}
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
