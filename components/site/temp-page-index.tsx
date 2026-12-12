import Link from "next/link"

/**
 * TEMPORARY: an A–Z list of the site's pages, shown under a divider at the
 * bottom of the footer so the owner can click through the rebuild. One entry
 * per kind of page: each hub, plus one example of each page template (one
 * blog post, one doc, one comparison, one tool, one wallpaper…), not every
 * page of a kind (owner, 2026-12-09). Pages the owner has signed off
 * (Legal, Contact, About) are left out. Remove this file and its one line in
 * site-footer.tsx to revert.
 */
const pages: string[] = [
  "/",
  "/activate",
  "/admin/login",
  "/affiliate",
  "/ai-info",
  "/alternatives/wallpaper-engine",
  "/bend",
  "/blog",
  "/blog/macos-wallpapers",
  "/changelog",
  "/checkout/continue",
  "/compare",
  "/docs",
  "/docs/install-macwall",
  "/download",
  "/faq",
  "/not-a-real-page (404)",
  "/open",
  "/pricing",
  "/screen-saver-mac",
  "/thank-you",
  "/tiktok",
  "/tools",
  "/tools/color-palette",
  "/unsubscribe/trial",
  "/upload",
  "/wallpaper/anime/anime-girl-night-view",
  "/wallpapers",
  "/wallpapers/anime",
  "/wallpapers/anime/page/2",
  "/wallpapers/collections",
  "/wallpapers/collections/gojo",
  "/wallpapers/display",
  "/wallpapers/display/4k",
  "/wallpapers/macbook",
  "/wallpapers/page/2",
].sort((a, b) => a.localeCompare(b))

export function TempPageIndex() {
  return (
    <section
      aria-label="All pages (temporary)"
      className="border-t border-line pt-4 pb-5"
    >
      <h3 className="pb-2 font-semibold text-ink-strong">
        All pages A–Z ({pages.length}) · temporary
      </h3>
      <ul className="columns-2 gap-x-5 sm:columns-3 lg:columns-4">
        {pages.map((entry) => {
          const href = entry.split(" ")[0]
          return (
            <li key={entry} className="break-inside-avoid">
              <Link
                href={href}
                prefetch={false}
                className="inline-block max-w-full rounded-sm py-[3px] wrap-anywhere text-ink-soft hover:text-ink-strong hover:underline"
              >
                {entry}
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
