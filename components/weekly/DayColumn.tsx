"use client"

import { PlusIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PriorityBadge } from "@/components/shared/PriorityBadge"
import { cn, isOverdue } from "@/lib/utils"
import type { Todo } from "@/types"

interface DayColumnProps {
  label: string
  date: Date
  todos: Todo[]
  onAdd: () => void
  onEditTodo: (todo: Todo) => void
}

export function DayColumn({ label, date, todos, onAdd, onEditTodo }: DayColumnProps) {
  return (
    <div className="flex min-h-40 flex-col gap-2 rounded-lg border bg-muted/20 p-2">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">{label}</p>
          <p className="text-xs text-muted-foreground">{date.getMonth() + 1}/{date.getDate()}</p>
        </div>
        <Button variant="ghost" size="icon-xs" onClick={onAdd}>
          <PlusIcon />
        </Button>
      </div>
      <div className="flex flex-1 flex-col gap-1.5">
        {todos.length === 0 && (
          <p className="py-4 text-center text-xs text-muted-foreground">할일 없음</p>
        )}
        {todos.map((todo) => {
          const overdue = todo.status !== "done" && isOverdue(todo.dueDate)
          return (
            <button
              key={todo._id}
              onClick={() => onEditTodo(todo)}
              className={cn(
                "flex flex-col gap-1 rounded-md border bg-background p-2 text-left text-xs hover:border-primary",
                todo.status === "done" && "opacity-60",
                overdue && "border-red-300 dark:border-red-800"
              )}
            >
              <span
                className={cn(
                  "font-medium",
                  todo.status === "done" && "line-through",
                  overdue && "text-red-600 dark:text-red-400"
                )}
              >
                {todo.title}
              </span>
              <PriorityBadge priority={todo.priority} className="w-fit" />
            </button>
          )
        })}
      </div>
    </div>
  )
}
