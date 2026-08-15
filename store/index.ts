import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { createTodoSlice, TodoSlice } from "./todoSlice"
import { createWeeklySlice, WeeklySlice } from "./weeklySlice"
import { createGoalSlice, GoalSlice } from "./goalSlice"

export type AppState = TodoSlice & WeeklySlice & GoalSlice

export const useAppStore = create<AppState>()(
  devtools(
    (...a) => ({
      ...createTodoSlice(...a),
      ...createWeeklySlice(...a),
      ...createGoalSlice(...a),
    }),
    { name: "todo-plan-app" }
  )
)
