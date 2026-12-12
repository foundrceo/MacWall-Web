import Link from "next/link"

import { Container, Section } from "@/components/product/layout"
import { PageHeader } from "@/components/product/page-header"
import { cn } from "@/lib/utils"

import {
  BrandColors,
  BrandType,
  IconRules,
} from "@/components/company/about-brand"
import { MacWallAppIcon } from "@/components/brand/app-icon"
import { CompanyNav } from "@/components/company/company-nav"
import type { AboutData } from "@/components/company/about-data"
import {
  ArrowRight,
  AssetTile,
  Bullets,
  FactSheet,
  Glyph,
  LinkTile,
  PressContactCard,
  Rich,
  SocialList,
  bento,
  bentoPad,
  linkGlyph,
  type,
} from "@/components/company/about-parts"

/**
 * The /about page body, picked as "B · At a glance" from the About lab
 * (2026-12-09). The whole page is one bento under a short centred header, the
 * /legal hub's language: the film, what MacWall is, four stat tiles, the
 * company, the fact sheet, boilerplate, the app icon download, colours, type, icon rules, how facts are
 * checked, channels and links, closing on the press contact card. It carries
 * the whole former press kit; /press redirects here.
 */
export function AboutBento({ data }: { data: AboutData }) {
  return (
    <>
      <CompanyNav current="/about" />
      <PageHeader
        title={data.h1}
        intro={<p>{data.description}</p>}
        actions={
          <>
            <a
              href="#downloads"
              className="inline-flex h-11 items-center justify-center rounded-full bg-action px-[22px] font-system text-[17px] tracking-[-0.022em] text-white transition-colors duration-200 ease-apple hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none"
            >
              Get the press assets
            </a>
            <a
              href={data.pressMailto}
              className="font-system text-[17px] tracking-[-0.022em] text-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
            >
              Press contact
            </a>
          </>
        }
      />

      <Section
        space="none"
        aria-label="MacWall at a glance"
        className="pb-20 md:pb-28"
      >
        <Container width="wide">
          <ul className="grid gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-4">
            {/* What it is */}
            <li
              className={cn(
                bento,
                "flex flex-col p-8 sm:col-span-2 md:p-10 lg:col-span-4"
              )}
            >
              <MacWallAppIcon
                size={64}
                className="shadow-[0_1px_2px_rgb(0_0_0/0.08),0_8px_20px_-8px_rgb(0_0_0/0.25)]"
              />
              <h2 className={cn("mt-6 md:mt-8", type.feature)}>
                What MacWall is
              </h2>
              <div
                className={cn(
                  "mt-4 max-w-[52rem] space-y-4",
                  type.body,
                  type.links
                )}
              >
                {data.whatParas.map((p) => (
                  <p key={p}>
                    <Rich text={p} />
                  </p>
                ))}
              </div>
            </li>

            {/* Stats */}
            {data.stats.map((stat) => (
              <li
                key={stat.caption}
                className={cn(bento, bentoPad, "flex flex-col")}
              >
                <p className="text-[40px] leading-[1.1] font-semibold tracking-[0em] tabular-nums md:text-stat">
                  {stat.value}
                </p>
                <p className={cn("mt-auto pt-6", type.small, "text-ink-soft")}>
                  {stat.caption}
                </p>
              </li>
            ))}

            {/* Who */}
            <li className={cn(bento, bentoPad, "sm:col-span-2")}>
              <Glyph name="who" />
              <h2 className={cn("mt-5", type.card)}>Who makes MacWall</h2>
              <div className={cn("mt-3 space-y-3", type.body, type.links)}>
                {data.whoParas.map((p) => (
                  <p key={p}>
                    <Rich text={p} />
                  </p>
                ))}
              </div>
            </li>

            {/* Fact sheet, tall */}
            <li
              id="fact-sheet"
              className={cn(
                bento,
                "scroll-mt-24 p-8 sm:col-span-2 md:p-10 lg:row-span-3"
              )}
            >
              <Glyph name="factSheet" className="size-9" />
              <h2 className={cn("mt-6 mb-6 md:mt-8", type.feature)}>
                Fact sheet
              </h2>
              <FactSheet table={data.factSheet} />
            </li>

            {/* Boilerplate */}
            <li className={cn(bento, bentoPad, "sm:col-span-2")}>
              <Glyph name="boilerplate" />
              <h2 className={cn("mt-5", type.card)}>
                About MacWall in one paragraph
              </h2>
              <p className="mt-4 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-strong md:text-[19px] md:leading-[1.42] md:tracking-[0.012em]">
                {data.boilerplate}
              </p>
            </li>

            {/* How we check */}
            <li className={cn(bento, bentoPad, "sm:col-span-2")}>
              <Glyph name="checks" />
              <h2 className={cn("mt-5", type.card)}>
                How we check what this site says
              </h2>
              <Bullets
                className="mt-5"
                items={data.checks.map((c) => (
                  <span key={c.label}>
                    <strong>{c.label}</strong>
                    <span className="text-ink-soft">
                      {": "}
                      <Rich text={c.value} />
                    </span>
                  </span>
                ))}
              />
            </li>

            {/* Downloads */}
            <li
              id="downloads"
              className="scroll-mt-24 font-system sm:col-span-2 lg:col-span-4"
            >
              <h2 className={cn("mt-6 mb-1 px-2 md:mt-10", type.sub)}>
                Logo and images
              </h2>
            </li>
            {data.assets.map((asset, i) => (
              <li
                key={asset.href}
                className={cn("flex", i === 0 ? "sm:col-span-2" : "")}
              >
                <AssetTile asset={asset} className="w-full" />
              </li>
            ))}

            {/* Brand rules */}
            <li className={cn(bento, bentoPad, "sm:col-span-2")}>
              <Glyph name="writing" />
              <h2 className={cn("mt-5", type.card)}>Writing about MacWall</h2>
              <Bullets
                className="mt-5"
                items={[
                  ...data.writingAbout.map((t) => <Rich key={t} text={t} />),
                  data.assetNote,
                ]}
              />
            </li>

            {/* Brand: colours, type, icon rules */}
            <BrandColors data={data} />
            <BrandType data={data} />
            <IconRules data={data} />

            {/* Channels */}
            <li className={cn(bento, bentoPad, "sm:col-span-2")}>
              <Glyph name="contact" />
              <h2 className={cn("mt-5", type.card)}>Contact</h2>
              <div className={cn("mt-3 space-y-3", type.body, type.links)}>
                {data.contactItems.slice(0, 2).map((t) => (
                  <p key={t}>
                    <Rich text={t} />
                  </p>
                ))}
              </div>
              <SocialList data={data} className="mt-6" />
            </li>

            {/* Version */}
            <li className="flex">
              <Link
                href="/changelog"
                prefetch={false}
                className={cn(
                  bento,
                  bentoPad,
                  "group flex w-full flex-col transition-colors duration-300 ease-apple hover:bg-paper-sunk/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:transition-none"
                )}
              >
                <p className={type.label}>Current version</p>
                <p className="mt-2 text-[40px] leading-[1.1] font-semibold tracking-[0em] tabular-nums md:text-stat">
                  {data.version}
                </p>
                <p className={cn("mt-2", type.small, "text-ink-soft")}>
                  Released {data.versionReleased}
                </p>
                <span
                  aria-hidden
                  className="mt-auto flex items-center gap-1.5 pt-8 text-[17px] leading-[1.24] font-semibold tracking-[-0.022em]"
                >
                  See the changelog
                  <ArrowRight />
                </span>
              </Link>
            </li>

            {/* More */}
            {/* The first link finishes the Contact row; the other two share
                the next row half and half, so no row has a hole. */}
            {data.moreLinks.map((link, i) => (
              <li
                key={link.href}
                className={cn("flex", i > 0 && "lg:col-span-2")}
              >
                <LinkTile
                  href={link.href}
                  icon={linkGlyph(link.href)}
                  title={link.label}
                  line={link.detail}
                  cta="Open"
                />
              </li>
            ))}

            <li className="flex sm:col-span-2 lg:col-span-4">
              <PressContactCard data={data} />
            </li>
          </ul>
        </Container>
      </Section>
    </>
  )
}
