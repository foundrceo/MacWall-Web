import Link from "next/link"

import { macwall } from "@/lib/macwall-site"

/**
 * The one-line announcement under the global nav, product pages only. One
 * message at a time; the link names where it goes.
 *
 * It names only what the current public build has, from its changelog:
 * 4.2.0 rebuilt MacWall with Music Studio, the Notch Hub and a Lock Screen
 * player that is on for everyone. The link's invisible `after:` box gives it a 44px tap target on
 * phones without changing the line or its focus ring.
 */
export function Ribbon({ tone = "light" }: { tone?: "light" | "dark" }) {
  return (
    // Dark over a dark hero (the home's), in step with the global nav above.
    <div
      data-tone={tone === "dark" ? "dark-alt" : undefined}
      className={tone === "dark" ? "bg-night-alt font-system" : "bg-paper-alt font-system"}
    >
      <p className="mx-auto max-w-page px-6 py-3.5 text-center text-[14px] leading-[1.43] tracking-[-0.016em] text-pretty text-ink-strong on-dark:text-night-ink">
        {macwall.name} {macwall.currentVersion} is rebuilt, with Music
        Studio, the Notch Hub and a music player on the Lock Screen.{" "}
        <Link
          href="/changelog"
          prefetch={false}
          className="relative whitespace-nowrap after:absolute after:-inset-x-1 after:-inset-y-3 after:content-[''] text-link hover:underline on-dark:text-link-night focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
        >
          See what’s new
          <span aria-hidden> ›</span>
        </Link>
      </p>
    </div>
  )
}
