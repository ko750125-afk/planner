"use client"

import { useDroppable } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"

import { Badge } from "@/components/ui/badge"
import { TodoCard } from "@/components/todos/TodoCard"
import { cn } from "@/lib/utils"
import type { Todo, TodoStatus } from "@/types"

const STATUS_LABELS: Record<TodoStatus, string> = {
  todo: "할 일",
  doing: "진행 중",
  done: "완료",
}

interface KanbanColumnProps {
  status: TodoStatus
  todos: Todo[]
  onCardClick?: (todo: Todo) => void
}

export function KanbanColumn({ status, todos, onCardClick }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <div className="flex min-w-64 flex-1 flex-col gap-3 rounded-xl bg-muted/40 p-3">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-semibold">{STATUS_LABELS[status]}</h2>
        <Badge variant="secondary">{todos.length}</Badge>
      </div>
      <SortableContext items={todos.map((t) => t._id)} strategy={verticalListSortingStrategy}>
        <div
          ref={setNodeRef}
          className={cn(
            "flex min-h-24 flex-1 flex-col gap-2 rounded-lg transition-colors",
            isOver && "bg-accent/50"
          )}
        >
          {todos.length === 0 ? (
            <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed py-8 text-center text-xs text-muted-foreground">
              카드를 여기로 옮기세요
            </div>
          ) : (
            todos.map((todo) => (
              <TodoCard key={todo._id} todo={todo} onClick={onCardClick} />
            ))
          )}
        </div>
      </SortableContext>
    </div>
  )
}
