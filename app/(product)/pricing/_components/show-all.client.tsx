"use client"

import { useState, type ReactNode } from "react"

import { actionVariants } from "@/components/product/action"
import { cn } from "@/lib/utils"

/**
 * A grid that shows its first 16 cards on phones, with a button for the rest.
 * Every card is in the HTML; from md up they all show and there is no button.
 */
export function ShowAllOnPhones({
  count,
  className,
  children,
}: {
  count: number
  className?: string
  children: ReactNode
}) {
  const [all, setAll] = useState(false)
  return (
    <>
      <ul
        id="all-features"
        className={cn(className, !all && "max-md:[&>:nth-child(n+17)]:hidden")}
      >
        {children}
      </ul>
      {all ? null : (
        <button
          type="button"
          aria-controls="all-features"
          aria-expanded={false}
          onClick={() => setAll(true)}
          className={cn(
            actionVariants({ variant: "secondary", size: "lg" }),
            "mt-5 w-full md:hidden"
          )}
        >
          Show all {count} features
        </button>
      )}
    </>
  )
}
