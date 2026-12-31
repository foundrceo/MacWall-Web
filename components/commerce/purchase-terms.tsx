import Link from "next/link"

import { cn } from "@/lib/utils"

import { WordNote } from "./word-note.client"

/**
 * The point-of-sale disclosure under Buy buttons (card networks expect the
 * refund policy and terms next to the button, not only in the footer). The
 * text must stay true of the checkout session. Kept to a line or two: tax and
 * currency are behind the underlined words (owner, 2026-12-31).
 */
export function PurchaseTerms({
  className,
  align = "center",
}: {
  className?: string
  align?: "center" | "start"
}) {
  const link =
    "text-link underline-offset-2 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
  return (
    <p
      className={cn(
        "relative font-system text-fine text-balance text-ink-soft",
        align === "center" ? "text-center" : "text-left",
        className
      )}
    >
      One-time payment, plus{" "}
      <WordNote word="any tax">
        Sales tax, VAT or GST is added where it applies. Prices are in US
        dollars: your local price is an estimate, and Stripe&apos;s rate
        includes its conversion fee. You see the full total before you pay.
      </WordNote>
      . By purchasing you agree to our{" "}
      <Link href="/legal/terms" prefetch={false} className={link}>
        Terms
      </Link>{" "}
      and{" "}
      <Link href="/legal/refund" prefetch={false} className={link}>
        Refund Policy
      </Link>
      .
    </p>
  )
}
