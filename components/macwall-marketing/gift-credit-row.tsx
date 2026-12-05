import { GiftIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { friendCredit } from "@/lib/referral/friend-credit"
import { cn } from "@/lib/utils"

/**
 * The $5 coupon on every Pro or Pro+ order. The buyer can use it next time
 * or send it to a friend. Emailed after they pay, gone after 30 days.
 */
export function GiftCreditRow({
  className,
}: Readonly<{ className?: string }>) {
  return (
    <div
      className={cn(
        "flex w-full items-center gap-3 rounded-xl border border-white/[0.14] bg-white/[0.06] px-3.5 py-3 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]",
        className
      )}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-blue-500 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]">
        <HugeiconsIcon
          icon={GiftIcon}
          size={16}
          strokeWidth={1.75}
          aria-hidden
        />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] leading-4 font-medium text-white">
          {friendCredit.amountLabel} coupon with Pro or Pro+
        </span>
        <span className="mt-0.5 block text-[12px] leading-4 text-zinc-400">
          Use it yourself, or share it with a friend. Emailed after you buy.{" "}
          {friendCredit.expiresDays} days.
        </span>
      </span>
    </div>
  )
}
