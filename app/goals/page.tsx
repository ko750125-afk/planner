"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/shared/EmptyState"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { GoalCard } from "@/components/goals/GoalCard"
import { GoalFormDialog } from "@/components/goals/GoalFormDialog"
import { useAppStore } from "@/store"
import type { Goal } from "@/types"

export default function GoalsPage() {
  const { goals, goalsLoading, fetchGoals, addGoal, updateGoal, deleteGoal } = useAppStore()

  const [formOpen, setFormOpen] = useState(false)
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null)
  const [deletingGoal, setDeletingGoal] = useState<Goal | null>(null)
  const [affectedCounts, setAffectedCounts] = useState<{
    goalId: string
    todos: number
    weeklyPlans: number
  } | null>(null)
  const [affectedCountsError, setAffectedCountsError] = useState<string | null>(null)

  useEffect(() => {
    fetchGoals()
  }, [fetchGoals])

  useEffect(() => {
    if (!deletingGoal) return
    const goalId = deletingGoal._id
    let cancelled = false

    async function fetchCount(url: string) {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`요청 실패: ${url}`)
      const data = await res.json()
      return Array.isArray(data) ? data.length : 0
    }

    Promise.all([fetchCount(`/api/todos?goalId=${goalId}`), fetchCount(`/api/weekly?goalId=${goalId}`)])
      .then(([todos, weeklyPlans]) => {
        if (!cancelled) {
          setAffectedCounts({ goalId, todos, weeklyPlans })
          setAffectedCountsError(null)
        }
      })
      .catch(() => {
        if (!cancelled) setAffectedCountsError(goalId)
      })

    return () => {
      cancelled = true
    }
  }, [deletingGoal])

  const affectedCountsForCurrentGoal =
    deletingGoal && affectedCounts?.goalId === deletingGoal._id ? affectedCounts : null
  const affectedCountsFailedForCurrentGoal = deletingGoal && affectedCountsError === deletingGoal._id

  const openCreateDialog = () => {
    setEditingGoal(null)
    setFormOpen(true)
  }

  const openEditDialog = (goal: Goal) => {
    setEditingGoal(goal)
    setFormOpen(true)
  }

  const handleFormSubmit = async (data: { title: string; description: string }) => {
    if (editingGoal) {
      try {
        await updateGoal(editingGoal._id, data)
        toast.success("목표를 수정했습니다")
        setFormOpen(false)
      } catch {
        toast.error("목표 수정에 실패했습니다")
      }
    } else {
      const created = await addGoal(data)
      if (created) {
        toast.success("목표를 생성했습니다")
        setFormOpen(false)
      } else {
        toast.error("목표 생성에 실패했습니다")
      }
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingGoal) return
    try {
      await deleteGoal(deletingGoal._id)
      toast.success("목표를 삭제했습니다")
    } catch {
      toast.error("목표 삭제에 실패했습니다")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-semibold">목표</h1>
        <Button onClick={openCreateDialog}>새 목표</Button>
      </div>

      {goalsLoading && goals.length === 0 ? (
        <p className="text-sm text-muted-foreground">목표를 불러오는 중...</p>
      ) : goals.length === 0 ? (
        <EmptyState
          title="아직 등록된 목표가 없습니다"
          description="1년 동안 이루고 싶은 목표를 추가해보세요."
          action={<Button onClick={openCreateDialog}>새 목표 만들기</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal) => (
            <GoalCard
              key={goal._id}
              goal={goal}
              onEdit={openEditDialog}
              onDelete={setDeletingGoal}
            />
          ))}
        </div>
      )}

      <GoalFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        goal={editingGoal}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        open={!!deletingGoal}
        onOpenChange={(open) => {
          if (!open) setDeletingGoal(null)
        }}
        title={`"${deletingGoal?.title ?? ""}" 목표를 삭제할까요?`}
        description={
          affectedCountsForCurrentGoal
            ? `연결된 할일 ${affectedCountsForCurrentGoal.todos}개, 주간 계획 ${affectedCountsForCurrentGoal.weeklyPlans}개의 목표 연결이 해제됩니다. 할일과 주간 계획 자체는 삭제되지 않습니다.`
            : affectedCountsFailedForCurrentGoal
              ? "연결된 항목 수를 확인하지 못했습니다. 삭제해도 연결된 할일/주간 계획은 삭제되지 않고 연결만 해제됩니다."
              : "연결된 항목 수를 확인하는 중..."
        }
        confirmLabel="삭제"
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
