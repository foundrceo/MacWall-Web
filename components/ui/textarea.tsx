import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full resize-none rounded-[18px] border border-line bg-paper px-3 py-2 font-system text-[16px] leading-relaxed text-ink-strong transition-[border-color,box-shadow] duration-150 outline-none placeholder:text-ink-faint focus-visible:border-action focus-visible:ring-[3px] focus-visible:ring-action/20 disabled:cursor-not-allowed disabled:bg-paper-alt disabled:text-ink-soft aria-invalid:border-tone-red aria-invalid:ring-[3px] aria-invalid:ring-tone-red/15 md:text-[13px]",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
