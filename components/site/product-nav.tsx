import { navItems } from "./nav-items"
import { ProductNavBar } from "./product-nav.client"

/** The floating bar with the global nav's own links, in the same order. */
export function ProductNav() {
  return (
    <ProductNavBar
      links={navItems.map(({ id, label, href, badge }) => ({
        id,
        label,
        href,
        badge,
      }))}
    />
  )
}
