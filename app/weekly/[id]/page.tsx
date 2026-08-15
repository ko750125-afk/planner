"use client"

import { use, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { WeeklyGoalItem } from "@/components/weekly/WeeklyGoalItem"
import { WeeklyProgressBar } from "@/components/weekly/WeeklyProgressBar"
import { WeekGrid } from "@/components/weekly/WeekGrid"
import { TodoFormDialog } from "@/components/todos/TodoFormDialog"
import { useAppStore } from "@/store"
import type { Todo, WeeklyPlan } from "@/types"

export default function WeeklyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)

  const plan = useAppStore((s) => s.currentWeeklyPlan)
  const fetchWeeklyPlanById = useAppStore((s) => s.fetchWeeklyPlanById)
  const fetchTodos = useAppStore((s) => s.fetchTodos)

  useEffect(() => {
    fetchWeeklyPlanById(id)
    fetchTodos({ weeklyPlanId: id })
  }, [id, fetchWeeklyPlanById, fetchTodos])

  if (!plan || plan._id !== id) {
    return <p className="text-sm text-muted-foreground">불러오는 중...</p>
  }

  // plan._id로 key를 주어, 다른 주간 계획으로 이동할 때 메모/회고 로컬 상태가
  // 새 plan 값으로 깨끗하게 초기화되도록 한다 (동기화용 useEffect 없이).
  return <WeeklyDetailContent key={plan._id} id={id} plan={plan} />
}

function WeeklyDetailContent({ id, plan }: { id: string; plan: WeeklyPlan }) {
  const router = useRouter()

  const updateWeeklyPlan = useAppStore((s) => s.updateWeeklyPlan)
  const deleteWeeklyPlan = useAppStore((s) => s.deleteWeeklyPlan)
  const toggleWeeklyGoal = useAppStore((s) => s.toggleWeeklyGoal)
  const todos = useAppStore((s) => s.todos)

  const [memo, setMemo] = useState(plan.memo)
  const [retrospective, setRetrospective] = useState(plan.retrospective)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [todoDialogOpen, setTodoDialogOpen] = useState(false)
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null)
  const [newTodoDay, setNewTodoDay] = useState<number | null>(null)

  const start = new Date(plan.weekStart)
  const end = new Date(start)
  end.setDate(end.getDate() + 6)

  async function saveMemo() {
    await updateWeeklyPlan(id, { memo })
    toast.success("메모를 저장했습니다")
  }

  async function saveRetrospective() {
    await updateWeeklyPlan(id, { retrospective })
    toast.success("회고를 저장했습니다")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">
          {start.getMonth() + 1}/{start.getDate()} ~ {end.getMonth() + 1}/{end.getDate()}
        </h1>
        <Button variant="destructive" size="sm" onClick={() => setDeleteOpen(true)}>
          <Trash2Icon /> 삭제
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">이번 주 목표</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <WeeklyProgressBar progress={plan.progress} />
          <div className="space-y-1">
            {plan.goals.map((g) => (
              <WeeklyGoalItem key={g._id} item={g} onToggle={() => toggleWeeklyGoal(id, g._id)} />
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">메모</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Textarea rows={3} value={memo} onChange={(e) => setMemo(e.target.value)} />
          <Button size="sm" onClick={saveMemo}>메모 저장</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">회고</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Textarea
            rows={3}
            placeholder="이번 주를 돌아보며..."
            value={retrospective}
            onChange={(e) => setRetrospective(e.target.value)}
          />
          <Button size="sm" onClick={saveRetrospective}>회고 저장</Button>
        </CardContent>
      </Card>

      <div className="space-y-2">
        <h2 className="text-base font-medium">요일별 할 일</h2>
        <WeekGrid
          weekStart={plan.weekStart}
          todos={todos.filter((t) => t.weeklyPlanId === id)}
          onAddForDay={(day) => {
            setEditingTodo(null)
            setNewTodoDay(day)
            setTodoDialogOpen(true)
          }}
          onEditTodo={(todo) => {
            setEditingTodo(todo)
            setNewTodoDay(null)
            setTodoDialogOpen(true)
          }}
        />
      </div>

      <TodoFormDialog
        open={todoDialogOpen}
        onOpenChange={setTodoDialogOpen}
        todo={editingTodo}
        defaultWeeklyPlanId={id}
        defaultDayOfWeek={newTodoDay}
        onSubmit={async (data) => {
          const { addTodo, updateTodo, fetchWeeklyPlanById } = useAppStore.getState()
          if (editingTodo) {
            await updateTodo(editingTodo._id, data)
            toast.success("할일을 수정했습니다")
          } else {
            const created = await addTodo(data)
            if (created) toast.success("할일을 추가했습니다")
            else toast.error("할일 추가에 실패했습니다")
          }
          // 할일 추가/수정이 서버에서 이 주간계획의 progress를 재계산하므로,
          // 화면에 표시 중인 진행률 바가 오래된 값으로 남지 않게 다시 불러온다.
          await fetchWeeklyPlanById(id)
          setTodoDialogOpen(false)
        }}
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="이 주간 계획을 삭제할까요?"
        description="연결된 할일은 삭제되지 않고 미배정 상태로 남습니다."
        onConfirm={async () => {
          try {
            await deleteWeeklyPlan(id)
            toast.success("주간 계획을 삭제했습니다")
            router.push("/weekly")
          } catch {
            toast.error("주간 계획 삭제에 실패했습니다")
            throw new Error("삭제 실패")
          }
        }}
      />
    </div>
  )
}
