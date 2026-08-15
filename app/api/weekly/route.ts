import { NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { WeeklyPlan } from "@/models/WeeklyPlan"
import { weeklyPlanCreateSchema } from "@/lib/validation"
import { getWeekStart } from "@/lib/utils"
import { badRequest, conflict, isValidObjectId, serverError, isDuplicateKeyError } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase()
    const weekStartParam = req.nextUrl.searchParams.get("weekStart")
    const goalId = req.nextUrl.searchParams.get("goalId")

    if (weekStartParam) {
      const normalized = getWeekStart(new Date(weekStartParam))
      const plans = await WeeklyPlan.find({ weekStart: normalized }).lean()
      return NextResponse.json(plans)
    }

    if (goalId) {
      if (!isValidObjectId(goalId)) return badRequest("유효하지 않은 goalId입니다")
      const plans = await WeeklyPlan.find({ goalId }).sort({ weekStart: -1 }).lean()
      return NextResponse.json(plans)
    }

    const plans = await WeeklyPlan.find().sort({ weekStart: -1 }).limit(12).lean()
    return NextResponse.json(plans)
  } catch (err) {
    return serverError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase()
    const body = await req.json()
    const parsed = weeklyPlanCreateSchema.safeParse(body)
    if (!parsed.success) {
      return badRequest(parsed.error.issues[0]?.message ?? "잘못된 요청입니다")
    }
    const normalizedWeekStart = getWeekStart(new Date(parsed.data.weekStart))
    const plan = await WeeklyPlan.create({ ...parsed.data, weekStart: normalizedWeekStart })
    return NextResponse.json(plan, { status: 201 })
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      return conflict("이미 해당 주의 계획이 존재합니다")
    }
    return serverError(err)
  }
}
