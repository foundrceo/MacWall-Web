import {
  ChartNoAxesColumn,
  CloudUpload,
  Flag,
  Images,
  Mail,
  MessagesSquare,
  Users,
  type LucideIcon,
} from "lucide-react"

export type AdminNavItem = {
  href: string
  label: string
  icon: LucideIcon
}

export type AdminNavGroup = {
  /** Omitted for the first, unlabelled group. */
  label?: string
  items: readonly AdminNavItem[]
}

export const ADMIN_NAV: readonly AdminNavGroup[] = [
  {
    items: [
      {
        href: "/admin",
        label: "Analytics",
        icon: ChartNoAxesColumn,
      },
    ],
  },
  {
    label: "Catalog",
    items: [
      {
        href: "/admin/wallpapers",
        label: "Wallpapers",
        icon: Images,
      },
      {
        href: "/admin/uploads",
        label: "Uploads",
        icon: CloudUpload,
      },
      {
        href: "/admin/reports",
        label: "Reports",
        icon: Flag,
      },
    ],
  },
  {
    label: "Customers",
    items: [
      {
        href: "/admin/feedback",
        label: "Live support",
        icon: MessagesSquare,
      },
      {
        href: "/admin/creators",
        label: "Creators",
        icon: Users,
      },
      {
        href: "/admin/emails",
        label: "Emails",
        icon: Mail,
      },
    ],
  },
]

export function isAdminNavActive(pathname: string, href: string) {
  return href === "/admin"
    ? pathname === "/admin"
    : pathname === href || pathname.startsWith(`${href}/`)
}
