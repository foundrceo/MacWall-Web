import type { Metadata } from "next"
import type { ReactNode } from "react"

import { AdminProviders } from "@/components/admin/providers"

export const metadata: Metadata = {
  title: "MacWall Admin",
  robots: { index: false, follow: false },
}

/**
 * The admin console: light, system font, 13px UI text, on the site's product
 * tokens (styles/product-theme.css). Headings set their own weight.
 */
export default function AdminLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <div className="min-h-svh bg-paper-alt font-system text-[13px] leading-normal text-ink-strong antialiased selection:bg-action/20">
      <AdminProviders>{children}</AdminProviders>
    </div>
  )
}
