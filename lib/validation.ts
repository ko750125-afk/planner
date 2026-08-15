import { z } from "zod"

export const goalCreateSchema = z.object({
  title: z.string().trim().min(1, "제목을 입력해주세요"),
  description: z.string().optional().default(""),
})

export const goalUpdateSchema = goalCreateSchema.partial()

export const weeklyGoalItemSchema = z.object({
  text: z.string().trim().min(1, "주간 목표 내용을 입력해주세요"),
  done: z.boolean().optional().default(false),
})

export const weeklyPlanCreateSchema = z.object({
  weekStart: z.string().min(1, "주 시작일이 필요합니다"),
  goals: z.array(weeklyGoalItemSchema).min(1, "주간 목표는 최소 1개 이상이어야 합니다").max(5, "주간 목표는 최대 5개까지 가능합니다"),
  memo: z.string().optional().default(""),
  retrospective: z.string().optional().default(""),
  goalId: z.string().nullable().optional(),
})

export const weeklyPlanUpdateSchema = z.object({
  goals: z.array(weeklyGoalItemSchema).min(1).max(5).optional(),
  memo: z.string().optional(),
  retrospective: z.string().optional(),
  goalId: z.string().nullable().optional(),
})

export const todoCreateSchema = z.object({
  title: z.string().trim().min(1, "제목을 입력해주세요"),
  description: z.string().optional().default(""),
  status: z.enum(["todo", "doing", "done"]).optional().default("todo"),
  priority: z.enum(["high", "medium", "low"]).optional().default("medium"),
  dueDate: z.string().nullable().optional(),
  dayOfWeek: z.number().min(0).max(6).nullable().optional(),
  order: z.string().optional(),
  weeklyPlanId: z.string().nullable().optional(),
  goalId: z.string().nullable().optional(),
})

export const todoUpdateSchema = z.object({
  title: z.string().trim().min(1).optional(),
  description: z.string().optional(),
  status: z.enum(["todo", "doing", "done"]).optional(),
  priority: z.enum(["high", "medium", "low"]).optional(),
  dueDate: z.string().nullable().optional(),
  dayOfWeek: z.number().min(0).max(6).nullable().optional(),
  order: z.string().optional(),
  weeklyPlanId: z.string().nullable().optional(),
  goalId: z.string().nullable().optional(),
})
