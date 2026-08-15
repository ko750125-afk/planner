import { LayoutDashboard, ListTodo, CalendarRange, Target, type LucideIcon } from "lucide-react"

export interface NavItem {
  href: string
  label: string
  icon: LucideIcon
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "대시보드", icon: LayoutDashboard },
  { href: "/todos", label: "할 일", icon: ListTodo },
  { href: "/weekly", label: "주간 계획", icon: CalendarRange },
  { href: "/goals", label: "목표", icon: Target },
]
