import { StateCreator } from "zustand"
import { WeeklyPlan } from "@/types"

export interface WeeklySlice {
  weeklyPlans: WeeklyPlan[]
  currentWeeklyPlan: WeeklyPlan | null
  weeklyLoading: boolean
  weeklyError: string | null
  fetchWeeklyPlans: () => Promise<void>
  fetchWeeklyPlanById: (id: string) => Promise<WeeklyPlan | null>
  fetchWeeklyPlanByWeekStart: (weekStart: string) => Promise<WeeklyPlan | null>
  createWeeklyPlan: (payload: Partial<WeeklyPlan>) => Promise<WeeklyPlan | null>
  updateWeeklyPlan: (id: string, payload: Partial<WeeklyPlan>) => Promise<void>
  deleteWeeklyPlan: (id: string) => Promise<void>
  toggleWeeklyGoal: (id: string, goalItemId: string) => Promise<void>
}

export const createWeeklySlice: StateCreator<WeeklySlice, [], [], WeeklySlice> = (set, get) => ({
  weeklyPlans: [],
  currentWeeklyPlan: null,
  weeklyLoading: false,
  weeklyError: null,

  fetchWeeklyPlans: async () => {
    set({ weeklyLoading: true, weeklyError: null })
    try {
      const res = await fetch("/api/weekly")
      if (!res.ok) throw new Error("주간 계획 목록을 불러오지 못했습니다")
      const plans: WeeklyPlan[] = await res.json()
      set({ weeklyPlans: plans, weeklyLoading: false })
    } catch (err) {
      set({ weeklyError: (err as Error).message, weeklyLoading: false })
    }
  },

  fetchWeeklyPlanById: async (id) => {
    set({ weeklyLoading: true, weeklyError: null })
    try {
      const res = await fetch(`/api/weekly/${id}`)
      if (!res.ok) throw new Error("주간 계획을 불러오지 못했습니다")
      const plan: WeeklyPlan = await res.json()
      set({ currentWeeklyPlan: plan, weeklyLoading: false })
      return plan
    } catch (err) {
      set({ weeklyError: (err as Error).message, weeklyLoading: false })
      return null
    }
  },

  fetchWeeklyPlanByWeekStart: async (weekStart) => {
    set({ weeklyLoading: true, weeklyError: null })
    try {
      const res = await fetch(`/api/weekly?weekStart=${encodeURIComponent(weekStart)}`)
      if (!res.ok) throw new Error("주간 계획을 불러오지 못했습니다")
      const plans: WeeklyPlan[] = await res.json()
      const plan = plans[0] ?? null
      set({ currentWeeklyPlan: plan, weeklyLoading: false })
      return plan
    } catch (err) {
      set({ weeklyError: (err as Error).message, weeklyLoading: false })
      return null
    }
  },

  createWeeklyPlan: async (payload) => {
    try {
      const res = await fetch("/api/weekly", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (res.status === 409) throw new Error("이미 해당 주의 계획이 존재합니다")
      if (!res.ok) throw new Error("주간 계획 생성에 실패했습니다")
      const plan: WeeklyPlan = await res.json()
      // 목록은 weekStart 내림차순이므로 새 항목은 맨 앞에 와야 새로고침 없이도 보인다.
      set({ weeklyPlans: [plan, ...get().weeklyPlans], currentWeeklyPlan: plan })
      return plan
    } catch (err) {
      set({ weeklyError: (err as Error).message })
      return null
    }
  },

  updateWeeklyPlan: async (id, payload) => {
    const prevPlans = get().weeklyPlans
    const prevCurrent = get().currentWeeklyPlan
    try {
      const res = await fetch(`/api/weekly/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error("주간 계획 수정에 실패했습니다")
      const updated: WeeklyPlan = await res.json()
      set({
        weeklyPlans: prevPlans.map((p) => (p._id === id ? updated : p)),
        currentWeeklyPlan: prevCurrent?._id === id ? updated : prevCurrent,
      })
    } catch (err) {
      set({ weeklyError: (err as Error).message })
      throw err
    }
  },

  deleteWeeklyPlan: async (id) => {
    const prevPlans = get().weeklyPlans
    set({ weeklyPlans: prevPlans.filter((p) => p._id !== id) })
    try {
      const res = await fetch(`/api/weekly/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error("주간 계획 삭제에 실패했습니다")
    } catch (err) {
      set({ weeklyPlans: prevPlans, weeklyError: (err as Error).message })
      throw err
    }
  },

  toggleWeeklyGoal: async (id, goalItemId) => {
    const prevPlans = get().weeklyPlans
    const prevCurrent = get().currentWeeklyPlan
    try {
      const res = await fetch(`/api/weekly/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goalItemId }),
      })
      if (!res.ok) throw new Error("주간 목표 토글에 실패했습니다")
      const updated: WeeklyPlan = await res.json()
      set({
        weeklyPlans: prevPlans.map((p) => (p._id === id ? updated : p)),
        currentWeeklyPlan: prevCurrent?._id === id ? updated : prevCurrent,
      })
    } catch (err) {
      set({ weeklyError: (err as Error).message })
      throw err
    }
  },
})
