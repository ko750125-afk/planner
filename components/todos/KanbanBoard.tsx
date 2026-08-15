"use client"

import { useState } from "react"
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core"
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable"
import { toast } from "sonner"

import { KanbanColumn } from "@/components/todos/KanbanColumn"
import { TodoCardOverlay } from "@/components/todos/TodoCard"
import { keyBetween } from "@/lib/fractionalIndex"
import { useAppStore } from "@/store"
import type { Todo, TodoStatus } from "@/types"

const STATUSES: TodoStatus[] = ["todo", "doing", "done"]

/**
 * order(fractional-indexing 키) 기준으로만 정렬한다.
 *
 * 한때 "우선순위 High를 상단에 고정"하는 정렬을 시도했으나, 이 정렬 결과를
 * 드래그앤드랍 삽입 위치 계산(targetColumnTodos/originalColumnTodos)에도
 * 그대로 재사용하면서 order 값이 더 이상 화면상 인접 카드 간에 단조증가하지
 * 않게 되어(keyBetween이 역전된 구간을 받아도 조용히 잘못된 키를 반환) 우선순위가
 * 섞인 컬럼에서 같은 우선순위 카드끼리도 재정렬이 되지 않는 문제가 있었다.
 * 우선순위는 PriorityBadge로만 표시하고, 정렬/드래그 순서는 order 하나로 유지한다.
 */
function sortColumn(todos: Todo[]): Todo[] {
  return [...todos].sort((a, b) => (a.order < b.order ? -1 : a.order > b.order ? 1 : 0))
}

function resolveTargetStatus(overId: string, todos: Todo[]): TodoStatus | null {
  if ((STATUSES as string[]).includes(overId)) return overId as TodoStatus
  const overTodo = todos.find((t) => t._id === overId)
  return overTodo ? overTodo.status : null
}

interface KanbanBoardProps {
  todos: Todo[]
  onCardClick: (todo: Todo) => void
}

export function KanbanBoard({ todos, onCardClick }: KanbanBoardProps) {
  const reorderTodo = useAppStore((s) => s.reorderTodo)
  const [activeId, setActiveId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const activeTodo = activeId ? todos.find((t) => t._id === activeId) ?? null : null

  const columns = STATUSES.map((status) => ({
    status,
    todos: sortColumn(todos.filter((t) => t.status === status)),
  }))

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id))
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (!over) return
    if (String(active.id) === String(over.id)) return

    const activeTodo = todos.find((t) => t._id === active.id)
    if (!activeTodo) return

    const targetStatus = resolveTargetStatus(String(over.id), todos)
    if (!targetStatus) return

    // Target column sorted by order, excluding the dragged item itself.
    const targetColumnTodos = sortColumn(
      todos.filter((t) => t.status === targetStatus && t._id !== activeTodo._id)
    )

    let insertIndex = targetColumnTodos.length
    if (String(over.id) !== targetStatus) {
      const overIndex = targetColumnTodos.findIndex((t) => t._id === over.id)
      if (overIndex !== -1) insertIndex = overIndex
    }

    const prevNeighbor = insertIndex > 0 ? targetColumnTodos[insertIndex - 1] : null
    const nextNeighbor = insertIndex < targetColumnTodos.length ? targetColumnTodos[insertIndex] : null

    // Determine the dragged item's current neighbors to detect a true no-op drop.
    const originalColumnTodos = sortColumn(todos.filter((t) => t.status === activeTodo.status))
    const originalIndex = originalColumnTodos.findIndex((t) => t._id === activeTodo._id)
    const originalPrev = originalIndex > 0 ? originalColumnTodos[originalIndex - 1] : null
    const originalNext =
      originalIndex >= 0 && originalIndex < originalColumnTodos.length - 1
        ? originalColumnTodos[originalIndex + 1]
        : null

    const isNoOp =
      targetStatus === activeTodo.status &&
      (prevNeighbor?._id ?? null) === (originalPrev?._id ?? null) &&
      (nextNeighbor?._id ?? null) === (originalNext?._id ?? null)

    if (isNoOp) return

    const newOrder = keyBetween(prevNeighbor?.order ?? null, nextNeighbor?.order ?? null)

    try {
      await reorderTodo(activeTodo._id, targetStatus, newOrder)
    } catch (err) {
      toast.error((err as Error).message ?? "할일 이동에 실패했습니다")
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="flex flex-1 flex-col gap-4 md:flex-row">
        {columns.map((col) => (
          <KanbanColumn key={col.status} status={col.status} todos={col.todos} onCardClick={onCardClick} />
        ))}
      </div>
      <DragOverlay>{activeTodo ? <TodoCardOverlay todo={activeTodo} /> : null}</DragOverlay>
    </DndContext>
  )
}
