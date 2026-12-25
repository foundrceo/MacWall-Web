"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"

import { CatalogImage } from "@/components/catalog/catalog-image"
import { Action } from "@/components/product/action"
import { Container, Section } from "@/components/product/layout"

type Picks = {
  /** The category in the URL; null for the most-liked across the catalog. */
  slug: string | null
  name: string | null
  picks: { href: string; name: string; thumbUrl: string }[]
}

/**
 * Popular wallpapers for a missing detail page, from the category in its URL.
 * Not-found boundaries get no params, so this reads the category from the
 * route. It fetches the picks because the boundary's props travel with every
 * detail page that does exist. Cards match WallpaperCard's look.
 */
export function NotFoundPicks() {
  const params = useParams<{ category?: string }>()
  const requested = typeof params?.category === "string" ? params.category : ""
  const [found, setFound] = useState<Picks | null>(null)

  useEffect(() => {
    const request = new AbortController()
    fetch(`/api/wallpapers/picks?category=${encodeURIComponent(requested)}`, {
      signal: request.signal,
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((picks: Picks | null) => setFound(picks))
      // The page reads fine without them.
      .catch(() => {})
    return () => request.abort()
  }, [requested])

  if (!found?.picks.length) return null
  const { slug, name, picks } = found

  return (
    <Section tone="alt" aria-labelledby="not-found-picks">
      <Container width="wide" className="font-system">
        <div className="flex flex-col items-start gap-4 md:flex-row md:items-end md:justify-between md:gap-8">
          <h2
            id="not-found-picks"
            className="text-[32px] leading-[1.125] font-semibold tracking-[0.004em] text-balance md:text-[48px] md:leading-[1.08] md:tracking-[-0.003em] lg:text-headline"
          >
            {name
              ? `Popular ${name} live wallpapers`
              : "Popular live wallpapers"}
          </h2>
          <div className="shrink-0 md:mb-2">
            <Action
              href={name ? `/wallpapers/${slug}` : "/wallpapers"}
              variant="link"
              chevron
            >
              {name ? `Browse ${name}` : "Browse all"}
            </Action>
          </div>
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 md:mt-14 md:gap-y-10 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-12 xl:grid-cols-4">
          {picks.map((pick) => (
            <li key={pick.href} className="min-w-0">
              <Link
                href={pick.href}
                prefetch={false}
                className="group block rounded-media focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-action"
              >
                <div className="relative isolate aspect-video w-full overflow-hidden rounded-media bg-paper-sunk squircle">
                  <CatalogImage
                    src={pick.thumbUrl}
                    alt=""
                    fill
                    sizes="(max-width: 639px) 88vw, (max-width: 1023px) 44vw, (max-width: 1279px) 29vw, 300px"
                    draggable={false}
                    className="object-cover transition-transform duration-500 ease-apple [-webkit-user-drag:none] motion-safe:group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-3 truncate text-[17px] leading-[1.24] font-semibold tracking-[-0.022em] text-ink-strong transition-colors duration-200 group-hover:text-link">
                  {pick.name}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  )
}
