import { notFound } from "next/navigation"

import { WallpaperGrid } from "@/components/catalog/wallpaper-grid"
import { Container, Section } from "@/components/product/layout"
import { PageHeader } from "@/components/product/page-header"
import { JsonLd } from "@/components/seo/json-ld"
import { macwall } from "@/lib/macwall-site"
import { wallpaperDetailPath } from "@/lib/public-catalog/urls"
import { loadGalleryPage } from "@/lib/seo/gallery-page-route"
import { GALLERY_PAGE_SIZE } from "@/lib/seo/gallery-pages"
import { canonicalSitePath } from "@/lib/site-url"

import { CatalogNav } from "./catalog-nav"
import { Crumbs } from "./crumbs"
import { GalleryCta } from "./gallery-cta.client"
import { GalleryPagination } from "./pagination"

/**
 * `/wallpapers/page/[page]` and `/wallpapers/[category]/page/[page]`: one
 * server-rendered page of the gallery with plain links, so every wallpaper
 * is a few clicks from the gallery without running "Show more". Data,
 * metadata and 404 rules come from lib/seo/gallery-page-route.ts.
 */
export async function GalleryPageView({
  scope,
  rawPage,
}: {
  scope: { categorySlug: string | null }
  rawPage: string
}) {
  const data = await loadGalleryPage(scope, rawPage)
  if (!data) notFound()
  const path = `${data.basePath}/page/${data.page}`
  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/wallpapers", label: "Wallpapers" },
    ...(data.categoryName && data.crumbLabel
      ? [{ href: data.basePath, label: data.crumbLabel }]
      : []),
    { href: path, label: `Page ${data.page}` },
  ]

  return (
    <>
      <JsonLd
        payload={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: data.copy.title,
          url: canonicalSitePath(path),
          description: data.copy.description,
          inLanguage: "en-US",
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: data.result.wallpapers.length,
            itemListElement: data.result.wallpapers.map((wallpaper, index) => ({
              "@type": "ListItem",
              position: (data.page - 1) * GALLERY_PAGE_SIZE + index + 1,
              url: canonicalSitePath(wallpaperDetailPath(wallpaper)),
              name: wallpaper.name,
            })),
          },
          breadcrumb: {
            "@type": "BreadcrumbList",
            itemListElement: crumbs.map((crumb, index) => ({
              "@type": "ListItem",
              position: index + 1,
              // The site's root crumb is the brand everywhere in JSON-LD.
              name: index === 0 ? macwall.name : crumb.label,
              item: canonicalSitePath(crumb.href),
            })),
          },
        }}
      />
      <CatalogNav />
      <PageHeader
        eyebrow={data.crumbLabel ?? "Wallpapers"}
        title={`${data.label} for Mac, page ${data.page}`}
        intro={<p>{data.copy.description}</p>}
        actions={<GalleryCta location="collection" />}
        className="pb-10 md:pb-14"
      />
      <Section
        tone="light"
        space="none"
        aria-label={`${data.label}, page ${data.page}`}
        className="pb-20 md:pb-28 lg:pb-32"
      >
        <Container width="wide">
          <h2 className="sr-only">{`${data.label}, page ${data.page}`}</h2>
          <WallpaperGrid
            wallpapers={data.result.wallpapers}
            label={`${data.label}, page ${data.page}`}
            priorityCount={4}
          />
          <GalleryPagination
            basePath={data.basePath}
            current={data.page}
            totalPages={data.totalPages}
            label={`${data.label} pages`}
            className="mt-14 md:mt-20"
          />
        </Container>
      </Section>
      <Crumbs crumbs={crumbs} />
    </>
  )
}
