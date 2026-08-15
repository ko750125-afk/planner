import { NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Goal } from "@/models/Goal"
import { goalCreateSchema } from "@/lib/validation"
import { badRequest, serverError } from "@/lib/api-helpers"

export async function GET() {
  try {
    await connectToDatabase()
    const goals = await Goal.find().sort({ createdAt: -1 }).lean()
    return NextResponse.json(goals)
  } catch (err) {
    return serverError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase()
    const body = await req.json()
    const parsed = goalCreateSchema.safeParse(body)
    if (!parsed.success) {
      return badRequest(parsed.error.issues[0]?.message ?? "잘못된 요청입니다")
    }
    const goal = await Goal.create(parsed.data)
    return NextResponse.json(goal, { status: 201 })
  } catch (err) {
    return serverError(err)
  }
}
