import { StateCreator } from "zustand"
import { Todo, TodoStatus } from "@/types"

export interface TodoSlice {
  todos: Todo[]
  todosLoading: boolean
  todosError: string | null
  fetchTodos: (filters?: { status?: TodoStatus; weeklyPlanId?: string; goalId?: string }) => Promise<void>
  addTodo: (payload: Partial<Todo>) => Promise<Todo | null>
  updateTodo: (id: string, payload: Partial<Todo>) => Promise<void>
  deleteTodo: (id: string) => Promise<void>
  reorderTodo: (id: string, status: TodoStatus, order: string) => Promise<void>
}

export const createTodoSlice: StateCreator<TodoSlice, [], [], TodoSlice> = (set, get) => ({
  todos: [],
  todosLoading: false,
  todosError: null,

  fetchTodos: async (filters) => {
    set({ todosLoading: true, todosError: null })
    try {
      const params = new URLSearchParams()
      if (filters?.status) params.set("status", filters.status)
      if (filters?.weeklyPlanId) params.set("weeklyPlanId", filters.weeklyPlanId)
      if (filters?.goalId) params.set("goalId", filters.goalId)
      const qs = params.toString()
      const res = await fetch(`/api/todos${qs ? `?${qs}` : ""}`)
      if (!res.ok) throw new Error("할일 목록을 불러오지 못했습니다")
      const todos: Todo[] = await res.json()
      set({ todos, todosLoading: false })
    } catch (err) {
      set({ todosError: (err as Error).message, todosLoading: false })
    }
  },

  addTodo: async (payload) => {
    try {
      const res = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error("할일 생성에 실패했습니다")
      const todo: Todo = await res.json()
      set({ todos: [...get().todos, todo] })
      return todo
    } catch (err) {
      set({ todosError: (err as Error).message })
      return null
    }
  },

  updateTodo: async (id, payload) => {
    const prev = get().todos
    set({
      todos: prev.map((t) => (t._id === id ? { ...t, ...payload } : t)),
    })
    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error("할일 수정에 실패했습니다")
      const updated: Todo = await res.json()
      set({ todos: get().todos.map((t) => (t._id === id ? updated : t)) })
    } catch (err) {
      set({ todos: prev, todosError: (err as Error).message })
      throw err
    }
  },

  deleteTodo: async (id) => {
    const prev = get().todos
    set({ todos: prev.filter((t) => t._id !== id) })
    try {
      const res = await fetch(`/api/todos/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error("할일 삭제에 실패했습니다")
    } catch (err) {
      set({ todos: prev, todosError: (err as Error).message })
      throw err
    }
  },

  reorderTodo: async (id, status, order) => {
    await get().updateTodo(id, { status, order })
  },
})
