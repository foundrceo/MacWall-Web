import * as React from "react"

import { cn } from "@/lib/utils"

/** Text field: white well, hairline border, macOS blue focus ring. */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-8 w-full min-w-0 rounded-full border border-line bg-paper px-3.5 py-1 font-system text-[16px] text-ink-strong transition-[border-color,box-shadow] duration-150 outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-[13px] file:font-medium file:text-ink-strong placeholder:text-ink-faint focus-visible:border-action focus-visible:ring-[3px] focus-visible:ring-action/20 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-paper-alt disabled:text-ink-soft aria-invalid:border-tone-red aria-invalid:ring-[3px] aria-invalid:ring-tone-red/15 md:text-[13px]",
        className
      )}
      {...props}
    />
  )
}

export { Input }
