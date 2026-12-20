import type { Metadata } from "next"
import { Suspense } from "react"

import { ThankYouDeepLinkRedirect } from "@/components/analytics/thank-you-deep-link-redirect"
import { CommerceGlyph } from "@/components/commerce/glyphs"
import { SuccessMark } from "@/components/commerce/status-marks"
import { Container, Section } from "@/components/product/layout"
import { macwall, macwallThankYouPath, mailtoSupport } from "@/lib/macwall-site"
import { macwallThankYouCopy as copy } from "@/lib/macwall-thank-you-copy"
import {
  canonicalSitePath,
  openGraphImageAbsoluteUrl,
  openGraphImageSize,
} from "@/lib/site-url"

import { ThankYouActions, ThankYouActionsView } from "./_components/actions.client"

const PAGE_DESCRIPTION = `Your ${macwall.name} Pro purchase is complete. Check your inbox for your license key, then activate MacWall on every Mac your license covers and unlock the full catalog and Live Lock Screen.`

export const metadata: Metadata = {
  title: "Thank you",
  description: PAGE_DESCRIPTION,
  alternates: { canonical: canonicalSitePath(macwallThankYouPath) },
  openGraph: {
    title: `${macwall.name} App – Thank you`,
    description: PAGE_DESCRIPTION,
    url: canonicalSitePath(macwallThankYouPath),
    siteName: `${macwall.name} App`,
    type: "website",
    images: [
      {
        url: openGraphImageAbsoluteUrl(),
        width: openGraphImageSize.width,
        height: openGraphImageSize.height,
        alt: `${macwall.name} App`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${macwall.name} App – Thank you`,
    description: PAGE_DESCRIPTION,
    images: [openGraphImageAbsoluteUrl()],
  },
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
}

const STEP_GLYPHS = ["mail", "download", "wand"] as const

/**
 * After checkout: Apple's order-confirmation layout. The success mark, the
 * one h1 and the lead; "What happens next" as three numbered tiles; then
 * Open MacWall / Download and the support lines. With `?key=` the app opens
 * on its own (ThankYouDeepLinkRedirect, unchanged).
 */
export default function ThankYouPage() {
  return (
    <>
      <Suspense fallback={null}>
        <ThankYouDeepLinkRedirect />
      </Suspense>

      <Section
        tone="light"
        space="none"
        aria-labelledby="thank-you-title"
        className="pt-16 pb-20 md:pt-24 md:pb-28"
      >
        <Container width="copy" className="text-center font-system">
          <SuccessMark />
          <h1
            id="thank-you-title"
            className="mt-8 text-[40px] leading-[1.1] font-semibold tracking-[0em] text-balance md:text-[56px] md:leading-[1.0715] md:tracking-[-0.005em]"
          >
            {copy.title}
          </h1>
          <p className="mx-auto mt-4 max-w-[34rem] text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft md:mt-5 md:text-[21px] md:leading-[1.381] md:tracking-[0.011em]">
            {copy.lead}
          </p>
        </Container>

        <Container
          width="page"
          className="mt-14 font-system md:mt-16"
          role="region"
          aria-labelledby="thank-you-steps-title"
        >
          <h2
            id="thank-you-steps-title"
            className="text-center text-[21px] leading-[1.19] font-semibold tracking-[0.011em] md:text-[24px] md:leading-[1.167] md:tracking-[0.009em]"
          >
            {copy.stepsTitle}
          </h2>
          <ol className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-5">
            {copy.steps.map((step, index) => (
              <li
                key={step.title}
                className="flex flex-col rounded-tile bg-paper-alt p-7 text-left squircle md:p-8"
              >
                <div className="flex items-center justify-between">
                  <span
                    aria-hidden
                    className="flex size-9 items-center justify-center rounded-full bg-ink-strong text-[15px] font-semibold text-white tabular-nums"
                  >
                    {index + 1}
                  </span>
                  <CommerceGlyph
                    name={STEP_GLYPHS[index] ?? "wand"}
                    className="size-9 text-ink-soft md:size-10"
                  />
                </div>
                <h3 className="mt-8 text-[21px] leading-[1.19] font-semibold tracking-[0.011em] md:text-[24px] md:leading-[1.167] md:tracking-[0.009em]">
                  {step.title}
                </h3>
                <p className="mt-2 text-[17px] leading-[1.47] tracking-[-0.022em] text-pretty text-ink-soft">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </Container>

        <Container width="copy" className="mt-12 text-center font-system md:mt-14">
          <Suspense fallback={<ThankYouActionsView licenseKey={null} />}>
            <ThankYouActions />
          </Suspense>

          <div className="mt-8 space-y-2 text-[14px] leading-[1.43] tracking-[-0.016em] text-pretty text-ink-soft">
            <p>
              {copy.supportLabel}{" "}
              <a
                href={mailtoSupport}
                className="whitespace-nowrap text-link hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
              >
                {macwall.supportEmail}
              </a>
            </p>
            <p className="mx-auto max-w-[25rem]">{copy.supportHint}</p>
            <p className="inline-flex items-center justify-center gap-1.5 pt-1 text-fine">
              <CommerceGlyph name="mail" className="size-4 text-ink-faint md:size-4" />
              <span>License email usually arrives within a few minutes</span>
            </p>
          </div>
        </Container>
      </Section>
    </>
  )
}
