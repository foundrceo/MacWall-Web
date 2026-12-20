import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

/**
 * Long-form copy (blog posts, docs, learn guides, legal) in Apple's
 * newsroom / support-article typography. Styles its descendants (headings,
 * paragraphs, links, lists, tables, quotes, code, figures, rules), so it
 * works around rendered Markdown as well as hand-written JSX.
 *
 * Body 17/25 ink, h2 32/36, h3 24/28, h4 19/23, links in link blue, media in
 * 20px squircles. Inside a dark Section it switches to night colours.
 *
 * Props:
 *   width     "copy" (692px, default) | "page" (980px): the column is
 *             87.5% of the window up to that width, like Container.
 *             "none": no width of its own, for use inside a Container.
 *   center    centre the column (default true)
 *   as        "div" (default) | "article" | "section"
 *   ...div props (className, id, children…)
 *
 * Muted text: <small>, <figcaption>, <cite> and anything with data-muted.
 */
const base = [
  "font-system text-[17px] leading-[1.47] tracking-[-0.022em] text-ink-strong text-pretty break-words on-dark:text-night-ink",
  // Flow: a steady gap between blocks; headings add more above themselves.
  "[&>*+*]:mt-[1.1em]",
  // Headings
  "[&_:is(h2,h3,h4)]:font-semibold [&_:is(h2,h3,h4)]:text-balance [&_:is(h2,h3,h4)]:scroll-mt-24",
  "[&_h2]:mt-14 [&_h2]:text-[28px] [&_h2]:leading-[1.143] [&_h2]:tracking-[0.007em] md:[&_h2]:mt-16 md:[&_h2]:text-[32px] md:[&_h2]:leading-[1.125] md:[&_h2]:tracking-[0.004em]",
  "[&_h3]:mt-10 [&_h3]:text-[21px] [&_h3]:leading-[1.19] [&_h3]:tracking-[0.011em] md:[&_h3]:text-[24px] md:[&_h3]:leading-[1.1667] md:[&_h3]:tracking-[0.009em]",
  "[&_h4]:mt-8 [&_h4]:text-[19px] [&_h4]:leading-[1.21] [&_h4]:tracking-[0.012em]",
  "[&_:is(h2,h3,h4)+*]:mt-3 [&_:is(h2,h3,h4):first-child]:mt-0",
  // Inline
  "[&_strong]:font-semibold [&_b]:font-semibold",
  "[&_a]:text-link [&_a]:underline-offset-[0.18em] [&_a]:hover:underline [&_a]:focus-visible:rounded-sm [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-2 [&_a]:focus-visible:outline-action on-dark:[&_a]:text-link-night",
  "[&_:is(small,figcaption,cite,[data-muted])]:text-ink-soft on-dark:[&_:is(small,figcaption,cite,[data-muted])]:text-night-soft",
  // Lists
  "[&_ul]:list-disc [&_ol]:list-decimal [&_:is(ul,ol)]:pl-6 [&_li]:pl-1 [&_li+li]:mt-2 [&_li>:is(ul,ol)]:mt-2 [&_li]:marker:text-ink-faint on-dark:[&_li]:marker:text-night-faint",
  // Tables
  "[&_table]:w-full [&_table]:border-collapse [&_table]:text-[15px] [&_table]:leading-[1.4] [&_table]:tracking-[-0.016em]",
  "[&_th]:border-b [&_th]:border-line [&_th]:py-3 [&_th]:pr-4 [&_th]:text-left [&_th]:align-bottom [&_th]:font-semibold",
  // A row's own name sits with its values: same top, same light rule.
  "[&_tbody_th]:border-line-soft [&_tbody_th]:align-top",
  "[&_td]:border-b [&_td]:border-line-soft [&_td]:py-3 [&_td]:pr-4 [&_td]:align-top [&_td]:[overflow-wrap:anywhere]",
  "on-dark:[&_th]:border-night-line on-dark:[&_tbody_th]:border-night-line on-dark:[&_td]:border-night-line",
  // Quotes
  "[&_blockquote]:border-l-[3px] [&_blockquote]:border-line [&_blockquote]:pl-5 [&_blockquote]:text-ink-soft [&_blockquote_p+p]:mt-3 on-dark:[&_blockquote]:border-night-line on-dark:[&_blockquote]:text-night-soft",
  // Code
  "[&_:not(pre)>code]:rounded-[6px] [&_:not(pre)>code]:bg-paper-alt [&_:not(pre)>code]:px-[0.35em] [&_:not(pre)>code]:py-[0.1em] [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.88em] on-dark:[&_:not(pre)>code]:bg-night-tile",
  "[&_pre]:overflow-x-auto [&_pre]:rounded-tile-sm [&_pre]:bg-paper-alt [&_pre]:p-5 [&_pre]:font-mono [&_pre]:text-[14px] [&_pre]:leading-[1.55] [&_pre]:tracking-normal [&_pre]:squircle on-dark:[&_pre]:bg-night-tile",
  "[&_kbd]:rounded-[5px] [&_kbd]:border [&_kbd]:border-line [&_kbd]:bg-paper [&_kbd]:px-[0.4em] [&_kbd]:py-[0.05em] [&_kbd]:font-system [&_kbd]:text-[0.85em] [&_kbd]:font-medium on-dark:[&_kbd]:border-night-line on-dark:[&_kbd]:bg-night-tile",
  // Media
  "[&_figure]:my-10 [&_figure>*+*]:mt-3",
  "[&_:is(img,video)]:h-auto [&_:is(img,video,iframe)]:max-w-full [&_:is(img,video,iframe)]:rounded-media [&_:is(img,video,iframe)]:squircle [&_:is(img,video)]:w-full",
  "[&_figcaption]:text-[14px] [&_figcaption]:leading-[1.43] [&_figcaption]:tracking-[-0.016em]",
  // Rules
  "[&_hr]:my-12 [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-line on-dark:[&_hr]:border-night-line",
].join(" ")

export function Prose({
  width = "copy",
  center = true,
  as: Tag = "div",
  className,
  ...props
}: ComponentProps<"div"> & {
  width?: "copy" | "page" | "none"
  center?: boolean
  as?: "div" | "article" | "section"
}) {
  return (
    <Tag
      className={cn(
        base,
        width === "copy" && "max-w-copy",
        width === "page" && "max-w-page",
        center && "mx-auto",
        width !== "none" && "w-[87.5%]",
        className
      )}
      {...props}
    />
  )
}
