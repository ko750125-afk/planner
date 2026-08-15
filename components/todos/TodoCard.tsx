"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PriorityBadge } from "@/components/shared/PriorityBadge"
import { cn, DAY_LABELS, isOverdue } from "@/lib/utils"
import type { Todo } from "@/types"

interface TodoCardBodyProps {
  todo: Todo
}

function TodoCardBody({ todo }: TodoCardBodyProps) {
  const overdue = todo.status !== "done" && isOverdue(todo.dueDate)

  return (
    <CardContent className="flex flex-col gap-2">
      <p className="text-sm font-medium">{todo.title}</p>
      <div className="flex flex-wrap items-center gap-1.5">
        <PriorityBadge priority={todo.priority} />
        {todo.dueDate && (
          <Badge
            variant="outline"
            className={cn(
              "gap-1",
              overdue && "border-red-300 text-red-600 dark:border-red-800 dark:text-red-400"
            )}
          >
            <CalendarIcon className="size-3" />
            {format(new Date(todo.dueDate), "M/d")}
            {overdue && " (지남)"}
          </Badge>
        )}
        {typeof todo.dayOfWeek === "number" && (
          <Badge variant="outline">{DAY_LABELS[todo.dayOfWeek]}</Badge>
        )}
      </div>
    </CardContent>
  )
}

interface TodoCardProps {
  todo: Todo
  onClick?: (todo: Todo) => void
}

export function TodoCard({ todo, onClick }: TodoCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: todo._id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onClick?.(todo)}
      size="sm"
      className={cn(
        "cursor-grab touch-none select-none active:cursor-grabbing",
        isDragging && "opacity-50"
      )}
    >
      <TodoCardBody todo={todo} />
    </Card>
  )
}

/** Static visual copy of TodoCard for use inside a DragOverlay — no useSortable, so it never registers a duplicate draggable id. */
export function TodoCardOverlay({ todo }: { todo: Todo }) {
  return (
    <Card size="sm" className="cursor-grabbing shadow-lg">
      <TodoCardBody todo={todo} />
    </Card>
  )
}
