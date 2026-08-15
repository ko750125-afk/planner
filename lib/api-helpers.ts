import { NextResponse } from "next/server"
import mongoose from "mongoose"

export function isValidObjectId(id: string) {
  return mongoose.Types.ObjectId.isValid(id)
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 })
}

export function notFound(message = "리소스를 찾을 수 없습니다") {
  return NextResponse.json({ error: message }, { status: 404 })
}

export function conflict(message: string) {
  return NextResponse.json({ error: message }, { status: 409 })
}

export function serverError(err: unknown) {
  const message = err instanceof Error ? err.message : "서버 오류가 발생했습니다"
  return NextResponse.json({ error: message }, { status: 500 })
}

/** Mongo duplicate-key error (E11000) 여부를 확인한다. */
export function isDuplicateKeyError(err: unknown): boolean {
  return typeof err === "object" && err !== null && "code" in err && (err as { code: unknown }).code === 11000
}
