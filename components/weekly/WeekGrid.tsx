"use client"

import { DayColumn } from "./DayColumn"
import { DAY_LABELS, getDateForDayOfWeek } from "@/lib/utils"
import type { Todo } from "@/types"

interface WeekGridProps {
  weekStart: string | Date
  todos: Todo[]
  onAddForDay: (dayOfWeek: number) => void
  onEditTodo: (todo: Todo) => void
}

export function WeekGrid({ weekStart, todos, onAddForDay, onEditTodo }: WeekGridProps) {
  const weekStartDate = new Date(weekStart)

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
      {DAY_LABELS.map((label, dayOfWeek) => (
        <DayColumn
          key={dayOfWeek}
          label={label}
          date={getDateForDayOfWeek(weekStartDate, dayOfWeek)}
          todos={todos.filter((t) => t.dayOfWeek === dayOfWeek)}
          onAdd={() => onAddForDay(dayOfWeek)}
          onEditTodo={onEditTodo}
        />
      ))}
    </div>
  )
}
