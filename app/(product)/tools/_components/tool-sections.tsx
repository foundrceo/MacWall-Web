import Link from "next/link"

import { Tile } from "@/components/product/tile"
import { loneTile } from "@/lib/lone-tile"
import { cn } from "@/lib/utils"
import {
  accessedLabel,
  displayResolutionLabel,
  macDisplayPagePath,
  macDisplaySources,
  macDisplays,
} from "@/lib/seo/mac-displays"
import { tools, type ToolFact } from "@/lib/tools/tools"

/** Server pieces shared by /tools and /tools/[slug], in the product look. */

/** One line icon per tool, on a soft disc. */
export function ToolIcon({
  slug,
  size = 48,
  className,
}: {
  slug: string
  size?: number
  className?: string
}) {
  const stroke = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  }
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-ink-strong text-white",
        className
      )}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 24 24"
        width={size * 0.5}
        height={size * 0.5}
        {...stroke}
      >
        {slug === "wallpaper-resizer" ? (
          <>
            <rect x="3" y="4" width="18" height="12" rx="2" />
            <path d="M8 20h8M12 16v4M7 8h3M7 8v3M17 12h-3M17 12V9" />
          </>
        ) : slug === "screen-resolution" ? (
          <>
            <rect x="3" y="4" width="18" height="12" rx="2" />
            <path d="M8 20h8M12 16v4M7 10h10M7 10l2-2M7 10l2 2M17 10l-2-2M17 10l-2 2" />
          </>
        ) : slug === "gif-to-video-wallpaper" ? (
          <>
            <rect x="3" y="5" width="18" height="14" rx="2.5" />
            <path d="M10.2 9.2v5.6l4.6-2.8zM7 5v14M17 5v14" />
          </>
        ) : slug === "macbook-notch-wallpaper" ? (
          <>
            <rect x="3" y="4.5" width="18" height="12.5" rx="2" />
            <path d="M9 4.5v1.6c0 .6.4 1 1 1h4c.6 0 1-.4 1-1V4.5M1.8 20h20.4" />
          </>
        ) : slug === "dual-monitor-wallpaper" ? (
          <>
            <rect x="2" y="5" width="9.2" height="11" rx="1.6" />
            <rect x="12.8" y="5" width="9.2" height="11" rx="1.6" />
            <path d="M5 19.5h3.2M15.8 19.5H19" />
          </>
        ) : slug === "wallpaper-checker" ? (
          <>
            <path d="M13.5 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9z" />
            <path d="M13.5 3.5V9H19M9 14.2l2.2 2.2 4-4.2" />
          </>
        ) : slug === "wallpaper-collage-maker" ? (
          <>
            <rect x="3" y="4.5" width="18" height="15" rx="2" />
            <path d="M11.5 4.5v15M11.5 12H21" />
          </>
        ) : (
          <>
            <circle cx="12" cy="12" r="8.5" />
            <circle cx="9" cy="9" r="1.4" />
            <circle cx="14.5" cy="8.5" r="1.4" />
            <circle cx="16" cy="13.5" r="1.4" />
            <path d="M11 19.5c-1.5-1-1.2-3 .4-3.4 1.4-.3 1.7-1.9.3-2.6" />
          </>
        )}
      </svg>
    </span>
  )
}

/** Tiles in a "More tools" row: one full row at every width. */
const MORE_TOOLS = 4

/** Linked tiles: every tool, or the few listed after the one being shown. */
export function ToolTiles({
  after,
  tone = "alt",
  headingAs: Heading = "h3",
}: {
  after?: string
  tone?: "alt" | "paper"
  headingAs?: "h2" | "h3"
}) {
  const at = tools.findIndex((tool) => tool.slug === after)
  // Wraps round, so every tool page links the next ones and none is left out.
  const items =
    at < 0
      ? tools
      : [...tools.slice(at + 1), ...tools.slice(0, at)].slice(0, MORE_TOOLS)
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-4">
      {items.map((tool) => (
        <li key={tool.slug} className="flex">
          <Tile
            href={tool.pathname}
            tone={tone}
            padding="md"
            plus
            className="min-h-[16rem] w-full md:min-h-[20rem]"
          >
            <ToolIcon slug={tool.slug} size={56} />
            <Heading className="mt-10 text-[24px] leading-[1.1667] font-semibold tracking-[0.009em] text-balance">
              {tool.name}
            </Heading>
            <p className="mt-2 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft">
              {tool.summary}
            </p>
          </Tile>
        </li>
      ))}
    </ul>
  )
}

/** Facts as label / value tiles. */
export function FactTiles({
  facts,
  tone = "alt",
}: {
  facts: readonly ToolFact[]
  tone?: "alt" | "paper"
}) {
  return (
    <dl
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5",
        facts.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3",
        // Five: three, then two that share the row.
        facts.length === 5 &&
          "lg:grid-cols-6 *:lg:col-span-2 *:lg:nth-[n+4]:col-span-3"
      )}
    >
      {facts.map((fact) => (
        <Tile
          key={fact.label}
          tone={tone}
          padding="md"
          className={loneTile(
            facts.length,
            "sm:2",
            ...(facts.length === 4 ? [] : ["lg:3" as const])
          )}
        >
          <dt className="text-[14px] leading-[1.43] font-semibold tracking-[-0.016em] text-ink-soft">
            {fact.label}
          </dt>
          <dd className="mt-2 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-strong">
            {fact.value}
          </dd>
        </Tile>
      ))}
    </dl>
  )
}

/** Apple's native resolutions, the table every tool page shares; each Mac links its wallpapers. */
export function MacDisplayTable({ tone = "alt" }: { tone?: "alt" | "paper" }) {
  return (
    <div
      className={cn(
        "overflow-x-auto rounded-tile font-system squircle",
        tone === "alt" ? "bg-paper-alt" : "bg-paper"
      )}
      role="region"
      aria-label="Native resolution of every Mac"
      tabIndex={0}
    >
      <table className="w-full min-w-[560px] border-collapse text-left text-[15px] leading-[1.4] tracking-[-0.016em]">
        <caption className="sr-only">
          Native resolution of every Mac, from Apple&apos;s tech specs
        </caption>
        <thead>
          <tr className="text-[14px] text-ink-soft">
            <th scope="col" className="px-6 pt-6 pb-3 font-semibold md:px-8">
              Display
            </th>
            <th scope="col" className="px-3 pt-6 pb-3 font-semibold">
              Screen
            </th>
            <th scope="col" className="px-3 pt-6 pb-3 font-semibold">
              Native resolution
            </th>
            <th scope="col" className="px-6 pt-6 pb-3 font-semibold md:px-8">
              Pixels per inch
            </th>
          </tr>
        </thead>
        <tbody className="[&>tr:last-child>*]:pb-6">
          {macDisplays.map((d) => (
            <tr key={d.id} className="border-t border-line align-top">
              <th scope="row" className="px-6 py-3.5 font-normal md:px-8">
                <Link
                  href={macDisplayPagePath(d)}
                  prefetch={false}
                  className="text-link hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
                  aria-label={`${d.name}: live wallpapers that fit`}
                >
                  {d.name}
                </Link>
              </th>
              <td className="px-3 py-3.5 text-ink-soft">{d.sizeInches}-inch</td>
              <td className="px-3 py-3.5 text-ink-strong tabular-nums">
                {displayResolutionLabel(d)}
              </td>
              <td className="px-6 py-3.5 text-ink-soft tabular-nums md:px-8">
                {d.ppi}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Apple's spec pages the resolutions come from. */
export function DisplaySources() {
  return (
    <ul className="space-y-2 font-system">
      {macDisplaySources().map((source) => (
        <li
          key={source.url}
          className="text-[14px] leading-[1.43] tracking-[-0.016em] text-ink-soft"
        >
          <a
            href={source.url}
            className="text-link hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
            rel="noopener"
            target="_blank"
          >
            {source.name}
          </a>
          , Apple, accessed {accessedLabel(source.accessed)}
        </li>
      ))}
    </ul>
  )
}

/** Plain links as pills: wallpaper pages per screen or per color. */
export function ChipLinks({
  label,
  links,
  tone = "alt",
}: {
  label: string
  links: readonly { href: string; label: string }[]
  tone?: "alt" | "paper"
}) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-2.5 font-system">
      {links.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            prefetch={false}
            className={cn(
              "inline-flex h-9 items-center rounded-full px-4 text-[14px] tracking-[-0.016em] text-ink-strong transition-colors duration-200 ease-apple hover:bg-paper-sunk focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action",
              tone === "alt" ? "bg-paper-alt" : "bg-paper"
            )}
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  )
}
