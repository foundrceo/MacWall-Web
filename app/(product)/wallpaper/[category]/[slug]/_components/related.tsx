import { WallpaperCard } from "@/components/catalog/wallpaper-card"
import { Action } from "@/components/product/action"
import { CardGallery } from "@/components/product/card-gallery.client"
import { Section } from "@/components/product/layout"
import { SectionTitle } from "@/components/product/section-title"
import type { PublicWallpaper } from "@/lib/public-catalog/types"
import { cn } from "@/lib/utils"

const CARD_WIDTH = "w-[min(78vw,340px)] lg:w-[400px]"
const CARD_SIZES = "(max-width: 1023px) 78vw, 400px"

/**
 * A row of related wallpapers ("More like this", "Also in {collection}"):
 * a left-aligned title with a link to the whole set, then the cards in
 * Apple's horizontal gallery.
 */
export function RelatedRow({
  id,
  title,
  link,
  wallpapers,
  tone = "alt",
  joined = false,
}: {
  id: string
  title: string
  link: { label: string; href: string }
  wallpapers: readonly PublicWallpaper[]
  tone?: "light" | "alt"
  /** Follows another row on the same band: no top padding of its own. */
  joined?: boolean
}) {
  if (wallpapers.length === 0) return null
  return (
    <Section
      tone={tone}
      aria-labelledby={id}
      className={cn(joined && "pt-0 md:pt-0 lg:pt-0")}
    >
      <SectionTitle
        id={id}
        title={title}
        link={
          <Action href={link.href} variant="link" chevron>
            {link.label}
          </Action>
        }
      />
      <CardGallery
        label={title}
        className="mt-10 md:mt-12"
        slideLabels={wallpapers.map((wallpaper) => wallpaper.name)}
      >
        {wallpapers.map((wallpaper) => (
          <WallpaperCard
            key={wallpaper.id}
            wallpaper={wallpaper}
            sizes={CARD_SIZES}
            className={CARD_WIDTH}
          />
        ))}
      </CardGallery>
    </Section>
  )
}
