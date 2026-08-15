"use client"

import { useState } from "react"
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

import { cn } from "@/lib/utils"
import { NAV_ITEMS, type NavItem } from "@/lib/nav-items"
import { NavLink } from "./NavLink"

const STORAGE_KEY = "nav-order"

function loadOrder(): string[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

function sortByOrder(items: NavItem[], order: string[] | null): NavItem[] {
  if (!order) return items
  const byHref = new Map(items.map((item) => [item.href, item]))
  const sorted = order.map((href) => byHref.get(href)).filter((item): item is NavItem => !!item)
  const missing = items.filter((item) => !order.includes(item.href))
  return [...sorted, ...missing]
}

function SortableNavItem({ item }: { item: NavItem }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.href,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn("cursor-grab touch-none active:cursor-grabbing", isDragging && "opacity-50")}
    >
      <NavLink {...item} />
    </div>
  )
}

export function SortableNav() {
  // 이 컴포넌트는 dynamic({ ssr: false })로만 로드되어 항상 클라이언트에서 마운트되므로
  // 하이드레이션 불일치 걱정 없이 초기값에서 바로 localStorage를 읽을 수 있다.
  const [items, setItems] = useState<NavItem[]>(() => sortByOrder(NAV_ITEMS, loadOrder()))

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    setItems((prev) => {
      const oldIndex = prev.findIndex((i) => i.href === active.id)
      const newIndex = prev.findIndex((i) => i.href === over.id)
      if (oldIndex === -1 || newIndex === -1) return prev
      const next = arrayMove(prev, oldIndex, newIndex)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next.map((i) => i.href)))
      return next
    })
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={items.map((i) => i.href)} strategy={verticalListSortingStrategy}>
        <nav className="flex flex-col gap-1 px-2">
          {items.map((item) => (
            <SortableNavItem key={item.href} item={item} />
          ))}
        </nav>
      </SortableContext>
    </DndContext>
  )
}
