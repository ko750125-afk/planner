"use client"

import { useEffect, useMemo } from "react"
import Link from "next/link"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/shared/EmptyState"
import { WeeklyGoalItem } from "@/components/weekly/WeeklyGoalItem"
import { WeeklyProgressBar } from "@/components/weekly/WeeklyProgressBar"
import { useAppStore } from "@/store"
import { getWeekStartISO } from "@/lib/utils"
import type { TodoStatus } from "@/types"

const STATUS_LABELS: Record<TodoStatus, string> = {
  todo: "할 일",
  doing: "진행 중",
  done: "완료",
}

export default function Dashboard() {
  const plan = useAppStore((s) => s.currentWeeklyPlan)
  const weeklyLoading = useAppStore((s) => s.weeklyLoading)
  const fetchWeeklyPlanByWeekStart = useAppStore((s) => s.fetchWeeklyPlanByWeekStart)
  const toggleWeeklyGoal = useAppStore((s) => s.toggleWeeklyGoal)

  const todos = useAppStore((s) => s.todos)
  const fetchTodos = useAppStore((s) => s.fetchTodos)

  const goals = useAppStore((s) => s.goals)
  const fetchGoals = useAppStore((s) => s.fetchGoals)

  const weekStartISO = useMemo(() => getWeekStartISO(new Date()), [])

  useEffect(() => {
    fetchWeeklyPlanByWeekStart(weekStartISO)
    fetchGoals()
  }, [weekStartISO, fetchWeeklyPlanByWeekStart, fetchGoals])

  useEffect(() => {
    if (plan?._id) {
      fetchTodos({ weeklyPlanId: plan._id })
    }
  }, [plan?._id, fetchTodos])

  const weekTodos = plan ? todos.filter((t) => t.weeklyPlanId === plan._id) : []

  const statusCounts: Record<TodoStatus, number> = {
    todo: weekTodos.filter((t) => t.status === "todo").length,
    doing: weekTodos.filter((t) => t.status === "doing").length,
    done: weekTodos.filter((t) => t.status === "done").length,
  }

  const goalTaskCounts = goals
    .map((g) => ({ goal: g, count: weekTodos.filter((t) => t.goalId === g._id).length }))
    .filter((entry) => entry.count > 0)

  if (weeklyLoading && !plan) {
    return <p className="text-sm text-muted-foreground">불러오는 중...</p>
  }

  if (!plan) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">대시보드</h1>
        <EmptyState
          title="이번 주 계획이 아직 없습니다"
          description="1년 목표를 기반으로 이번 주 계획을 세워보세요."
          action={
            <Button render={<Link href="/weekly" />}>이번 주 계획 만들기</Button>
          }
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">대시보드</h1>
        <Button variant="outline" render={<Link href={`/weekly/${plan._id}`} />}>
          주간 계획 상세
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">이번 주 목표</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <WeeklyProgressBar progress={plan.progress} />
            <div className="space-y-1">
              {plan.goals.map((g) => (
                <WeeklyGoalItem key={g._id} item={g} onToggle={() => toggleWeeklyGoal(plan._id, g._id)} />
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">할일 현황</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-3 gap-2 text-center">
            {(Object.keys(STATUS_LABELS) as TodoStatus[]).map((status) => (
              <div key={status} className="rounded-lg border p-3">
                <p className="text-2xl font-semibold">{statusCounts[status]}</p>
                <p className="text-xs text-muted-foreground">{STATUS_LABELS[status]}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {goalTaskCounts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">1년 목표별 이번 주 할일</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {goalTaskCounts.map(({ goal, count }) => (
              <div key={goal._id} className="flex items-center justify-between text-sm">
                <Link href={`/goals`} className="hover:underline">
                  {goal.title}
                </Link>
                <span className="text-muted-foreground">{count}개</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
