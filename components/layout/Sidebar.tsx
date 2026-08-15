"use client"

import dynamic from "next/dynamic"

import { NAV_ITEMS } from "@/lib/nav-items"
import { NavLink } from "./NavLink"

const SortableNav = dynamic(
  () => import("./SortableNav").then((m) => m.SortableNav),
  {
    ssr: false,
    loading: () => (
      <nav className="flex flex-col gap-1 px-2">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.href} {...item} />
        ))}
      </nav>
    ),
  }
)

export function Sidebar() {
  return (
    <aside className="hidden md:flex w-56 shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground">
      <div className="px-4 py-5 text-lg font-semibold">할일 + 계획</div>
      <SortableNav />
    </aside>
  )
}
