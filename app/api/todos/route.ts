import { NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Todo } from "@/models/Todo"
import { todoCreateSchema } from "@/lib/validation"
import { keyBetween } from "@/lib/fractionalIndex"
import { recalculateLinkedProgress } from "@/lib/progress"
import { badRequest, isValidObjectId, serverError } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase()
    const { searchParams } = req.nextUrl
    const filter: Record<string, string> = {}
    const status = searchParams.get("status")
    const weeklyPlanId = searchParams.get("weeklyPlanId")
    const goalId = searchParams.get("goalId")
    if (status) filter.status = status
    if (weeklyPlanId) {
      if (!isValidObjectId(weeklyPlanId)) return badRequest("유효하지 않은 weeklyPlanId입니다")
      filter.weeklyPlanId = weeklyPlanId
    }
    if (goalId) {
      if (!isValidObjectId(goalId)) return badRequest("유효하지 않은 goalId입니다")
      filter.goalId = goalId
    }

    const todos = await Todo.find(filter).sort({ order: 1 }).lean()
    return NextResponse.json(todos)
  } catch (err) {
    return serverError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase()
    const body = await req.json()
    const parsed = todoCreateSchema.safeParse(body)
    if (!parsed.success) {
      return badRequest(parsed.error.issues[0]?.message ?? "잘못된 요청입니다")
    }

    const data = parsed.data
    let order = data.order
    if (!order) {
      const last = await Todo.findOne({ status: data.status ?? "todo" }).sort({ order: -1 }).lean()
      order = keyBetween(last?.order ?? null, null)
    }

    const todo = await Todo.create({ ...data, order })

    await recalculateLinkedProgress(null, todo)

    return NextResponse.json(todo, { status: 201 })
  } catch (err) {
    return serverError(err)
  }
}
