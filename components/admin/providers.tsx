"use client"

import type { ReactNode } from "react"
import { Toaster } from "sonner"

import { TooltipProvider } from "@/components/ui/tooltip"

export function AdminProviders({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <TooltipProvider delayDuration={250}>
      {children}
      <Toaster
        theme="light"
        position="bottom-right"
        offset={16}
        toastOptions={{
          classNames: {
            toast:
              "rounded-card! squircle border-line-soft! bg-paper/95! font-system! text-[13px]! text-ink-strong! shadow-[0_12px_40px_-12px_rgb(0_0_0/0.25)]! backdrop-blur-xl",
            description: "text-ink-soft!",
          },
        }}
      />
    </TooltipProvider>
  )
}
