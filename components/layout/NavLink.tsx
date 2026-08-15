"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import type { NavItem } from "@/lib/nav-items"

export function useIsActiveNav(href: string) {
  const pathname = usePathname()
  return href === "/" ? pathname === "/" : pathname.startsWith(href)
}

export function NavLink({ href, label, icon: Icon }: NavItem) {
  const active = useIsActiveNav(href)
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        active && "bg-sidebar-accent text-sidebar-accent-foreground"
      )}
    >
      <Icon className="size-4" />
      {label}
    </Link>
  )
}
