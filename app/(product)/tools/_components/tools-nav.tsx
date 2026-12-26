import { LocalNav } from "@/components/product/local-nav.client"
import { TOOLS_HUB_PATH, tools } from "@/lib/tools/tools"

const LINKS = [
  { label: "All tools", href: TOOLS_HUB_PATH },
  ...tools.map((tool) => ({ label: tool.navName, href: tool.pathname })),
]

/** The /tools local nav: the hub and every tool. */
export function ToolsNav({ current }: { current: string }) {
  return (
    <LocalNav
      title="Tools"
      titleHref={TOOLS_HUB_PATH}
      links={LINKS}
      current={current}
      label="Wallpaper tools"
    />
  )
}
