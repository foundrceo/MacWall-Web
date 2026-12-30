import { GlobalNavBar } from "./global-nav.client"
import { navItems } from "./nav-items"

/**
 * The global nav: a 44px bar at the very top of every product page, the app
 * icon at the left, the links centred, Download at the right. It scrolls away
 * with the page; the floating ProductNav takes over below the hero.
 *
 * Few links, in the order a visitor decides (owner, 2026-12-31): see the
 * wallpapers, what the app does, what it costs, get help, read; the partner
 * program last. Anything narrower goes in a flyout, in one place only, so
 * the bar stays short. Compare is a flyout link on purpose.
 *
 * Flyouts open on hover (or with the small chevron button that appears on
 * keyboard focus). Every flyout link is in the server HTML, hidden and inert
 * until opened, so crawlers see them all. Under 768px the links move into a
 * full-screen menu sheet.
 *
 * Every href here is a real route under app/(product); check before adding.
 */
export function GlobalNav() {
  return <GlobalNavBar items={navItems} />
}
