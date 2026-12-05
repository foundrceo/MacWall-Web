import { Mail01Icon, Shield01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { macwall } from "@/lib/macwall-site"
import { cn } from "@/lib/utils"

const facts: readonly { icon: IconSvgElement; label: string }[] = [
  {
    icon: Shield01Icon,
    label: `${macwall.refundWindowDays}-day money-back`,
  },
  { icon: Mail01Icon, label: "Key by email" },
]

/**
 * Guarantee and delivery, next to the download proof. The gift credit has
 * its own row beside the buy button.
 */
export function PurchaseTrust({
  className,
}: Readonly<{ className?: string }>) {
  return (
    <ul
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-5 gap-y-2",
        className
      )}
    >
      {facts.map((fact) => (
        <li
          key={fact.label}
          className="inline-flex items-center gap-1.5 text-[13.5px] leading-5 font-medium text-zinc-100"
        >
          <HugeiconsIcon
            icon={fact.icon}
            size={15}
            strokeWidth={1.75}
            className="shrink-0 text-zinc-300"
            aria-hidden
          />
          {fact.label}
        </li>
      ))}
    </ul>
  )
}
