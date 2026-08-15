export type TodoStatus = "todo" | "doing" | "done"
export type Priority = "high" | "medium" | "low"

export interface Goal {
  _id: string
  title: string
  description: string
  progress: number
  createdAt: string
  updatedAt: string
}

export interface WeeklyGoalItem {
  _id: string
  text: string
  done: boolean
}

export interface WeeklyPlan {
  _id: string
  weekStart: string
  goals: WeeklyGoalItem[]
  memo: string
  retrospective: string
  goalId?: string | null
  progress: number
  createdAt: string
  updatedAt: string
}

export interface Todo {
  _id: string
  title: string
  description?: string
  status: TodoStatus
  priority: Priority
  dueDate?: string | null
  dayOfWeek?: number | null
  order: string
  weeklyPlanId?: string | null
  goalId?: string | null
  createdAt: string
  updatedAt: string
}
