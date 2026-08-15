"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { toast } from "sonner"
import { PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { EmptyState } from "@/components/shared/EmptyState"
import { WeeklyProgressBar } from "@/components/weekly/WeeklyProgressBar"
import { WeeklyPlanForm } from "@/components/weekly/WeeklyPlanForm"
import { useAppStore } from "@/store"
import { getWeekStartISO } from "@/lib/utils"
import type { WeeklyPlan } from "@/types"

export default function WeeklyListPage() {
  const weeklyPlans = useAppStore((s) => s.weeklyPlans)
  const weeklyLoading = useAppStore((s) => s.weeklyLoading)
  const fetchWeeklyPlans = useAppStore((s) => s.fetchWeeklyPlans)
  const createWeeklyPlan = useAppStore((s) => s.createWeeklyPlan)

  const [formOpen, setFormOpen] = useState(false)

  useEffect(() => {
    fetchWeeklyPlans()
  }, [fetchWeeklyPlans])

  const defaultWeekStart = getWeekStartISO(new Date())

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">주간 계획</h1>
        <Button onClick={() => setFormOpen(true)}>
          <PlusIcon /> 새 주간 계획
        </Button>
      </div>

      {!weeklyLoading && weeklyPlans.length === 0 && (
        <EmptyState
          title="아직 만든 주간 계획이 없습니다"
          description="1년 목표를 기반으로 이번 주 계획을 세워보세요."
          action={<Button onClick={() => setFormOpen(true)}>이번 주 계획 만들기</Button>}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {weeklyPlans.slice(0, 4).map((plan) => {
          const start = new Date(plan.weekStart)
          const end = new Date(start)
          end.setDate(end.getDate() + 6)
          return (
            <Link key={plan._id} href={`/weekly/${plan._id}`}>
              <Card className="transition-colors hover:border-primary">
                <CardHeader>
                  <CardTitle className="text-base">
                    {start.getMonth() + 1}/{start.getDate()} ~ {end.getMonth() + 1}/{end.getDate()}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <WeeklyProgressBar progress={plan.progress} />
                  <p className="mt-2 text-xs text-muted-foreground">목표 {plan.goals.length}개</p>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      <WeeklyPlanForm
        open={formOpen}
        onOpenChange={setFormOpen}
        defaultWeekStart={defaultWeekStart}
        onSubmit={async (data) => {
          const plan = await createWeeklyPlan(data as Partial<WeeklyPlan>)
          if (plan) {
            toast.success("주간 계획을 생성했습니다")
            setFormOpen(false)
          } else {
            toast.error("주간 계획 생성에 실패했습니다 (이미 해당 주 계획이 있을 수 있습니다)")
          }
        }}
      />
    </div>
  )
}
