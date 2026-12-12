import Link from "next/link"

import { macwall } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

/**
 * The point-of-sale disclosure under Buy buttons (card networks expect the
 * refund policy and terms next to the button, not only in the footer). The
 * text must stay true of the checkout session.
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
        "font-system text-fine text-pretty text-ink-soft",
        align === "center" ? "text-center" : "text-left",
        className
      )}
    >
      One-time payment, no subscription. Prices are set in USD; checkout may
      show and charge your local currency, and the total is shown before you
      pay. {macwall.refundWindowDays}-day money-back guarantee. By purchasing
      you agree to our{" "}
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
