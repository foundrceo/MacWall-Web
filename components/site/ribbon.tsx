import Link from "next/link"

import { macwall } from "@/lib/macwall-site"
import { getCurrentRelease } from "@/lib/release/current-release"

import { UnlessSale } from "./sale-ribbon.client"

/**
 * The one-line announcement under the global nav, product pages only. One
 * message at a time; the link names where it goes.
 *
 * It writes itself: the version people can download now and the opening
 * words of that release's highlights (`lib/release/headline.ts`), so it
 * changes with every release and never needs an edit. While a sitewide sale
 * runs, the sale line (`SaleRibbon`, in the layout) takes its place. The link's invisible `after:` box gives it a 44px tap target on
 * phones without changing the line or its focus ring.
 */
export async function Ribbon({ tone = "light" }: { tone?: "light" | "dark" }) {
  const release = await getCurrentRelease()
  return (
    // Dark over a dark hero (the home's), in step with the global nav above.
    <UnlessSale>
      <div
        data-tone={tone === "dark" ? "dark-alt" : undefined}
        className={
          tone === "dark"
            ? "bg-night-alt font-system"
            : "bg-paper-alt font-system"
        }
      >
        <p className="mx-auto max-w-page px-6 py-3.5 text-center text-[14px] leading-[1.43] tracking-[-0.016em] text-pretty text-ink-strong on-dark:text-night-ink">
          <span className="font-semibold">
            {macwall.name} {release.version} is here.
          </span>{" "}
          {release.headline ? `${release.headline} ` : null}
          <Link
            href="/changelog"
            prefetch={false}
            className="relative whitespace-nowrap text-link after:absolute after:-inset-x-1 after:-inset-y-3 after:content-[''] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action on-dark:text-link-night"
          >
            See what’s new
            <span aria-hidden> ›</span>
          </Link>
        </p>
      </div>
    </UnlessSale>
  )
}
