"use client"

import { NAV_ITEMS } from "@/lib/nav-items"
import { NavLink } from "./NavLink"

export function Header() {
  return (
    <header className="flex items-center border-b px-4 py-3 md:hidden">
      <div className="mr-4 text-base font-semibold whitespace-nowrap">할일 + 계획</div>
      <nav className="flex gap-1 overflow-x-auto">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.href} {...item} />
        ))}
      </nav>
    </header>
  )
}
