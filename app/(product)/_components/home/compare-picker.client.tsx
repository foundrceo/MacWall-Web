"use client"

import { useId, useState, type ReactNode } from "react"

import { ChevronDownIcon } from "@/components/product/icons"

export type ComparePlanId = "trial" | "pro" | "pro-plus"

/**
 * Apple's phone compare: below 768px only two plans fit side by side, so a
 * menu above each column picks which plan it shows. The choice is written to
 * `data-a` and `data-b` on the wrapper; the plan columns (server-rendered
 * children) show or hide themselves from those with `group-data-*` classes,
 * so the server HTML already shows the default pair and nothing flashes.
 * From md up the menus are gone and all three plans show.
 */
export function ComparePicker({
  plans,
  initial,
  children,
}: {
  plans: readonly { id: ComparePlanId; name: string }[]
  /** The two plans shown first, left then right. */
  initial: readonly [ComparePlanId, ComparePlanId]
  children: ReactNode
}) {
  const [pair, setPair] = useState<readonly [ComparePlanId, ComparePlanId]>(initial)
  const baseId = useId()

  /** Picking the plan the other column shows swaps the two. */
  const choose = (slot: 0 | 1, id: ComparePlanId) => {
    setPair((current) => {
      const other = current[slot === 0 ? 1 : 0]
      if (id === other) return slot === 0 ? [id, current[0]] : [current[1], id]
      return slot === 0 ? [id, current[1]] : [current[0], id]
    })
  }

  return (
    <div className="group/compare" data-a={pair[0]} data-b={pair[1]}>
      <div className="grid grid-cols-2 gap-3 px-3 pt-6 md:hidden">
        {([0, 1] as const).map((slot) => {
          const id = `${baseId}-plan-${slot}`
          return (
            <div key={slot} className="relative">
              <label htmlFor={id} className="sr-only">
                {slot === 0 ? "First plan to compare" : "Second plan to compare"}
              </label>
              <select
                id={id}
                value={pair[slot]}
                onChange={(event) =>
                  choose(slot, event.target.value as ComparePlanId)
                }
                className="h-11 w-full cursor-pointer appearance-none rounded-full border border-line bg-paper pr-9 pl-4 font-system text-[14px] font-semibold tracking-[-0.016em] text-ink-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
              >
                {plans.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.name}
                  </option>
                ))}
              </select>
              <ChevronDownIcon
                aria-hidden
                className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-ink-soft"
              />
            </div>
          )
        })}
      </div>
      {children}
    </div>
  )
}
