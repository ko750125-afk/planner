import { connectToDatabase } from "@/lib/mongodb"
import { Todo } from "@/models/Todo"
import { Goal } from "@/models/Goal"
import { WeeklyPlan } from "@/models/WeeklyPlan"

/** 연결된 goalId를 가진 Todo들의 완료율을 계산해 Goal.progress에 저장한다. */
export async function recalculateGoalProgress(goalId: string | null | undefined) {
  if (!goalId) return
  await connectToDatabase()
  const total = await Todo.countDocuments({ goalId })
  const done = await Todo.countDocuments({ goalId, status: "done" })
  const progress = total === 0 ? 0 : Math.round((done / total) * 100)
  await Goal.findByIdAndUpdate(goalId, { progress })
}

/** 연결된 weeklyPlanId를 가진 Todo들의 완료율을 계산해 WeeklyPlan.progress에 저장한다. */
export async function recalculateWeeklyPlanProgress(weeklyPlanId: string | null | undefined) {
  if (!weeklyPlanId) return
  await connectToDatabase()
  const total = await Todo.countDocuments({ weeklyPlanId })
  const done = await Todo.countDocuments({ weeklyPlanId, status: "done" })
  const progress = total === 0 ? 0 : Math.round((done / total) * 100)
  await WeeklyPlan.findByIdAndUpdate(weeklyPlanId, { progress })
}

type ProgressLinks = { goalId?: unknown; weeklyPlanId?: unknown }

/**
 * Todo 생성/수정/삭제로 goalId/weeklyPlanId 연결이 바뀌었을 때 영향받는
 * Goal과 WeeklyPlan의 progress를 재계산한다. 생성 시 `before`는 null,
 * 삭제 시 `after`는 null로 넘긴다. 연결이 그대로여도(before===after)
 * 상태(status)만 바뀐 경우를 반영하기 위해 해당 id는 항상 재계산한다.
 */
export async function recalculateLinkedProgress(
  before: ProgressLinks | null,
  after: ProgressLinks | null
) {
  const beforeGoalId = before?.goalId?.toString() ?? null
  const afterGoalId = after?.goalId?.toString() ?? null
  if (beforeGoalId) await recalculateGoalProgress(beforeGoalId)
  if (afterGoalId && afterGoalId !== beforeGoalId) await recalculateGoalProgress(afterGoalId)

  const beforeWeeklyPlanId = before?.weeklyPlanId?.toString() ?? null
  const afterWeeklyPlanId = after?.weeklyPlanId?.toString() ?? null
  if (beforeWeeklyPlanId) await recalculateWeeklyPlanProgress(beforeWeeklyPlanId)
  if (afterWeeklyPlanId && afterWeeklyPlanId !== beforeWeeklyPlanId) {
    await recalculateWeeklyPlanProgress(afterWeeklyPlanId)
  }
}
