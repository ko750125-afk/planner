import { NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { WeeklyPlan } from "@/models/WeeklyPlan"
import { Todo } from "@/models/Todo"
import { weeklyPlanUpdateSchema } from "@/lib/validation"
import { badRequest, notFound, isValidObjectId, serverError } from "@/lib/api-helpers"

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    if (!isValidObjectId(id)) return badRequest("유효하지 않은 id입니다")
    await connectToDatabase()
    const plan = await WeeklyPlan.findById(id).lean()
    if (!plan) return notFound("주간 계획을 찾을 수 없습니다")
    return NextResponse.json(plan)
  } catch (err) {
    return serverError(err)
  }
}

export async function PUT(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    if (!isValidObjectId(id)) return badRequest("유효하지 않은 id입니다")
    await connectToDatabase()
    const body = await req.json()
    const parsed = weeklyPlanUpdateSchema.safeParse(body)
    if (!parsed.success) {
      return badRequest(parsed.error.issues[0]?.message ?? "잘못된 요청입니다")
    }
    const plan = await WeeklyPlan.findByIdAndUpdate(id, parsed.data, { new: true }).lean()
    if (!plan) return notFound("주간 계획을 찾을 수 없습니다")
    return NextResponse.json(plan)
  } catch (err) {
    return serverError(err)
  }
}

/** goals[goalItemId].done 토글 전용 */
export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    if (!isValidObjectId(id)) return badRequest("유효하지 않은 id입니다")
    await connectToDatabase()
    const body = await req.json()
    const goalItemId: string | undefined = body?.goalItemId
    if (!goalItemId) return badRequest("goalItemId가 필요합니다")

    const plan = await WeeklyPlan.findById(id)
    if (!plan) return notFound("주간 계획을 찾을 수 없습니다")

    const item = plan.goals.id(goalItemId)
    if (!item) return notFound("주간 목표 항목을 찾을 수 없습니다")
    item.done = !item.done
    await plan.save()

    return NextResponse.json(plan)
  } catch (err) {
    return serverError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    if (!isValidObjectId(id)) return badRequest("유효하지 않은 id입니다")
    await connectToDatabase()
    const plan = await WeeklyPlan.findById(id)
    if (!plan) return notFound("주간 계획을 찾을 수 없습니다")

    // soft-detach: 연결된 Todo를 미배정 상태로 전환 (삭제하지 않음)
    await Todo.updateMany({ weeklyPlanId: id }, { $set: { weeklyPlanId: null, dayOfWeek: null } })
    await plan.deleteOne()

    return NextResponse.json({ ok: true })
  } catch (err) {
    return serverError(err)
  }
}
