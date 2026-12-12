import Image from "next/image"
import { ResendKeyForm } from "@/components/company/resend-key-form.client"
import { Container, Section } from "@/components/product/layout"
import { macwall } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

import { Glyph, type GlyphName } from "./contact-icons"
import {
  Bullets,
  EMAIL_CHECKLIST,
  MAILTO,
  REPLY_LINE,
  SUPPORT,
  SmartLink,
  TileAction,
  bentoPanel,
  bentoTile,
  tileBody,
  tileTitle,
  tileTitleLg,
} from "./contact-parts"

/** The community card's app icons: each network's own logo (no Hugeicons). */
const COMMUNITY = [
  {
    name: "Discord",
    href: macwall.discordInvite,
    icon: "/brand/social/discord.svg",
    bg: "",
  },
  {
    name: "Instagram",
    href: macwall.instagramURL,
    icon: "/brand/social/instagram.svg",
    bg: "",
  },
  {
    name: "TikTok",
    href: macwall.tiktokURL,
    icon: "/brand/social/tiktok.svg",
    bg: "bg-[#070201]",
  },
  {
    name: "YouTube",
    href: macwall.youtubeChannelURL,
    icon: "/brand/social/youtube.svg",
    bg: "bg-[#ff0000]",
  },
] as const

function ChannelCard({
  icon,
  title,
  body,
  href,
  action,
  className,
}: {
  icon: GlyphName
  title: string
  body: string
  href: string
  action: string
  className?: string
}) {
  return (
    <li className={cn("flex", className)}>
      <SmartLink href={href} className={bentoTile}>
        <Glyph name={icon} className="size-7" />
        <h2 className={cn(tileTitle, "mt-5")}>{title}</h2>
        <span className="sr-only">: </span>
        <p className={cn(tileBody, "mt-3")}>{body}</p>
        <TileAction href={href}>{action}</TileAction>
      </SmartLink>
    </li>
  )
}

/**
 * The /contact bento (owner's pick "A · Channel bento", 2026-12-09), in the
 * /legal featured-bento style. Email
 * support is the big tile, the resend-key form the wide one, the rest one
 * channel per tile, and the community card closes the grid.
 */
export function ContactBento() {
  return (
    <Section
      space="none"
      aria-label="Ways to get help"
      className="pb-20 md:pb-28"
    >
      <Container width="wide">
        <ul className="grid gap-4 sm:grid-cols-2 md:gap-5 lg:auto-rows-[minmax(15rem,auto)] lg:grid-cols-4">
          {/* Featured: email */}
          <li className="flex sm:col-span-2 lg:row-span-2">
            <a href={MAILTO} className={bentoTile}>
              <Glyph name="mail" className="size-9" />
              <h2 className={cn(tileTitleLg, "mt-5 md:mt-8")}>Email support</h2>
              <span className="sr-only">: </span>
              <p
                className={cn(
                  tileBody,
                  "mt-3 md:mt-4 md:max-w-[30rem] md:text-[19px] md:leading-[1.42]"
                )}
              >
                Write to {SUPPORT}. {REPLY_LINE}
              </p>
              <Bullets
                label="Help us find it faster"
                items={EMAIL_CHECKLIST}
                className="mt-10 hidden max-w-[30rem] md:block"
              />
              <TileAction href={MAILTO}>{SUPPORT}</TileAction>
            </a>
          </li>

          {/* Wide: resend key (a form, so the tile is not a link) */}
          <li className="flex sm:col-span-2">
            <section
              id="resend-key"
              aria-labelledby="a-resend-key"
              className={cn(bentoPanel, "scroll-mt-24")}
            >
              <Glyph name="key" className="size-7" />
              <h2 id="a-resend-key" className={cn(tileTitle, "mt-5")}>
                Lost your license key?
              </h2>
              <p className={cn(tileBody, "mt-3 max-w-[34rem]")}>
                Enter the email you paid with, or the receipt number from your
                Stripe receipt. We&apos;ll email the key to the address used at
                checkout.
              </p>
              <ResendKeyForm className="mt-auto pt-7" />
            </section>
          </li>

          <ChannelCard
            icon="refund"
            title="Billing and refunds"
            body={`${macwall.name} Pro is a one-time purchase with no subscription, and every license has a ${macwall.refundWindowDays}-day money-back guarantee.`}
            href="/legal/refund"
            action="Refund Policy"
          />
          <ChannelCard
            icon="mac"
            title="License and activation"
            body="Activate a key, find a lost one and move a license to a new Mac."
            href="/docs/license-and-activation"
            action="Read the guide"
          />

          <ChannelCard
            icon="docs"
            title="Help docs"
            body="Setup, playback, Lock Screen, battery and troubleshooting."
            href="/docs"
            action="Browse the docs"
          />
          <ChannelCard
            icon="faq"
            title="Questions, answered"
            body="Short answers on price, licenses, battery and compatibility."
            href="/faq"
            action="Read the FAQ"
          />

          {/* Company facts */}
          <li className="flex sm:col-span-2">
            <SmartLink href="/legal" className={bentoTile}>
              <Glyph name="company" className="size-7" />
              <h2 className={cn(tileTitle, "mt-5")}>Company</h2>
              <span className="sr-only">: </span>
              <p className={cn(tileBody, "mt-3 max-w-[30rem]")}>
                {macwall.name} is sold by {macwall.legalCompanyName}. Our terms
                and policies are in the legal center.
              </p>
              <TileAction href="/legal">Visit the legal center</TileAction>
            </SmartLink>
          </li>

          {/* Closing card: the community */}
          <li className="flex sm:col-span-2 lg:col-span-4">
            <section
              aria-labelledby="a-community"
              className="w-full rounded-bento bg-paper-alt px-6 py-14 text-center font-system squircle md:px-12 md:py-20"
            >
              <h2
                id="a-community"
                className={cn(tileTitleLg, "mx-auto max-w-[24ch]")}
              >
                Follow and join us.
              </h2>
              <p className="mx-auto mt-4 max-w-copy text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft md:text-[21px] md:leading-[1.381] md:tracking-[0.011em]">
                Ask other {macwall.name} users on Discord, or follow{" "}
                {macwall.name} on Instagram, TikTok and YouTube.
              </p>
              <ul className="mt-10 flex flex-wrap items-start justify-center gap-x-8 gap-y-6 md:gap-x-12">
                {COMMUNITY.map((app) => (
                  <li key={app.name}>
                    <a
                      href={app.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex w-20 flex-col items-center gap-2 rounded-[22px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-action"
                    >
                      <span
                        className={cn(
                          "block size-12 overflow-hidden rounded-full shadow-[0_1px_2px_rgb(0_0_0/0.08),0_6px_16px_-6px_rgb(0_0_0/0.25)] transition-transform duration-300 ease-apple group-hover:-translate-y-0.5 motion-reduce:transition-none md:size-14",
                          app.bg
                        )}
                      >
                        <Image
                          src={app.icon}
                          alt=""
                          width={56}
                          height={56}
                          unoptimized
                          className="size-full"
                        />
                      </span>
                      <span className="text-[14px] leading-[1.29] tracking-[-0.016em] text-ink-strong">
                        {app.name}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </li>
        </ul>
      </Container>
    </Section>
  )
}
