import { Schema, model, models } from "mongoose"

const WeeklyGoalItemSchema = new Schema(
  {
    text: { type: String, required: true, trim: true },
    done: { type: Boolean, default: false },
  },
  { _id: true }
)

const WeeklyPlanSchema = new Schema(
  {
    weekStart: { type: Date, required: true, unique: true },
    goals: {
      type: [WeeklyGoalItemSchema],
      default: [],
      validate: {
        validator: (v: unknown[]) => v.length >= 1 && v.length <= 5,
        message: "주간 목표는 1~5개 사이여야 합니다",
      },
    },
    memo: { type: String, default: "" },
    retrospective: { type: String, default: "" },
    goalId: { type: Schema.Types.ObjectId, ref: "Goal", default: null },
    // 이 주에 연결된(weeklyPlanId) Todo들의 완료율(%). Todo 생성/수정/삭제 시
    // lib/progress.ts의 recalculateWeeklyPlanProgress로 재계산되어 저장된다.
    progress: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true }
)

export const WeeklyPlan = models.WeeklyPlan || model("WeeklyPlan", WeeklyPlanSchema)
