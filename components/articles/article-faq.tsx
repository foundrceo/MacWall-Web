import { renderInline } from "./inline"
import { Faq } from "@/components/product/faq"
import type { ContentFaq } from "@/lib/content/types"

/**
 * An article's own questions (the same list its FAQPage JSON-LD is built
 * from), as Apple's FAQ block under the body.
 */
export function ArticleFaq({ faq }: { faq: readonly ContentFaq[] }) {
  return (
    <Faq
      id="article-faq"
      title="Frequently asked questions"
      tone="alt"
      items={faq.map((item) => ({
        q: item.question,
        a: <p>{renderInline(item.answer)}</p>,
      }))}
    />
  )
}
