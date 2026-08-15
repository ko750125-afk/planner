import { NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Todo } from "@/models/Todo"
import { todoUpdateSchema } from "@/lib/validation"
import { recalculateLinkedProgress } from "@/lib/progress"
import { badRequest, notFound, isValidObjectId, serverError } from "@/lib/api-helpers"

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    if (!isValidObjectId(id)) return badRequest("유효하지 않은 id입니다")
    await connectToDatabase()
    const todo = await Todo.findById(id).lean()
    if (!todo) return notFound("할일을 찾을 수 없습니다")
    return NextResponse.json(todo)
  } catch (err) {
    return serverError(err)
  }
}

async function updateTodo(req: NextRequest, id: string) {
  await connectToDatabase()
  const body = await req.json()
  const parsed = todoUpdateSchema.safeParse(body)
  if (!parsed.success) {
    return badRequest(parsed.error.issues[0]?.message ?? "잘못된 요청입니다")
  }

  const before = await Todo.findById(id).lean()
  if (!before) return notFound("할일을 찾을 수 없습니다")

  const updated = await Todo.findByIdAndUpdate(id, parsed.data, { new: true })
  if (!updated) return notFound("할일을 찾을 수 없습니다")

  await recalculateLinkedProgress(before, updated)

  return NextResponse.json(updated)
}

export async function PUT(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    if (!isValidObjectId(id)) return badRequest("유효하지 않은 id입니다")
    return await updateTodo(req, id)
  } catch (err) {
    return serverError(err)
  }
}

/** 드래그앤드랍 status/order 변경 등 부분 업데이트 */
export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    if (!isValidObjectId(id)) return badRequest("유효하지 않은 id입니다")
    return await updateTodo(req, id)
  } catch (err) {
    return serverError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    if (!isValidObjectId(id)) return badRequest("유효하지 않은 id입니다")
    await connectToDatabase()
    const todo = await Todo.findById(id)
    if (!todo) return notFound("할일을 찾을 수 없습니다")
    const links = { goalId: todo.goalId, weeklyPlanId: todo.weeklyPlanId }
    await todo.deleteOne()
    await recalculateLinkedProgress(links, null)
    return NextResponse.json({ ok: true })
  } catch (err) {
    return serverError(err)
  }
}
