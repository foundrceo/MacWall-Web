import { Faq } from "@/components/product/faq"
import { Section } from "@/components/product/layout"
import { Prose } from "@/components/product/prose"
import type { ContentBlock, ContentFaq } from "@/lib/content/types"
import { cn } from "@/lib/utils"

import { ContentBlocks } from "./content-blocks"

/**
 * The words under a catalog grid: the page's body sections in Prose, then
 * its FAQ ("Frequently asked questions", the same items as the page's
 * FAQPage JSON-LD) in Apple's FAQ block. Either may be empty.
 */
export function HubCopy({
  sections,
  faq,
  faqId = "faq",
  tone = "light",
  className,
}: {
  sections?: readonly ContentBlock[]
  faq?: readonly ContentFaq[]
  /** Id of the FAQ section; its heading is `${faqId}-title`. */
  faqId?: string
  tone?: "light" | "alt"
  className?: string
}) {
  const hasSections = Boolean(sections?.length)
  const hasFaq = Boolean(faq?.length)
  if (!hasSections && !hasFaq) return null

  return (
    <>
      {hasSections ? (
        <Section
          tone={tone}
          aria-label="About these wallpapers"
          className={className}
        >
          <Prose>
            <ContentBlocks blocks={sections ?? []} />
          </Prose>
        </Section>
      ) : null}
      {hasFaq ? (
        <Faq
          id={faqId}
          tone={tone}
          title="Frequently asked questions"
          items={(faq ?? []).map((item) => ({
            q: item.question,
            a: item.answer,
          }))}
          className={cn(hasSections && "pt-0 md:pt-0 lg:pt-0")}
        />
      ) : null}
    </>
  )
}
