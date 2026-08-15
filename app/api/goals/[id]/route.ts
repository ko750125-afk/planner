import { NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Goal } from "@/models/Goal"
import { Todo } from "@/models/Todo"
import { WeeklyPlan } from "@/models/WeeklyPlan"
import { goalUpdateSchema } from "@/lib/validation"
import { badRequest, notFound, isValidObjectId, serverError } from "@/lib/api-helpers"

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    if (!isValidObjectId(id)) return badRequest("유효하지 않은 id입니다")
    await connectToDatabase()
    const goal = await Goal.findById(id).lean()
    if (!goal) return notFound("목표를 찾을 수 없습니다")
    return NextResponse.json(goal)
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
    const parsed = goalUpdateSchema.safeParse(body)
    if (!parsed.success) {
      return badRequest(parsed.error.issues[0]?.message ?? "잘못된 요청입니다")
    }
    const goal = await Goal.findByIdAndUpdate(id, parsed.data, { new: true })
    if (!goal) return notFound("목표를 찾을 수 없습니다")
    return NextResponse.json(goal)
  } catch (err) {
    return serverError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    if (!isValidObjectId(id)) return badRequest("유효하지 않은 id입니다")
    await connectToDatabase()
    const goal = await Goal.findById(id)
    if (!goal) return notFound("목표를 찾을 수 없습니다")

    // soft-detach: 연결된 Todo/WeeklyPlan의 goalId 참조 해제
    await Todo.updateMany({ goalId: id }, { $set: { goalId: null } })
    await WeeklyPlan.updateMany({ goalId: id }, { $set: { goalId: null } })
    await goal.deleteOne()

    return NextResponse.json({ ok: true })
  } catch (err) {
    return serverError(err)
  }
}
