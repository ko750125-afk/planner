import { Schema, model, models } from "mongoose"

const TodoSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    status: { type: String, enum: ["todo", "doing", "done"], default: "todo" },
    priority: { type: String, enum: ["high", "medium", "low"], default: "medium" },
    dueDate: { type: Date, default: null },
    dayOfWeek: { type: Number, min: 0, max: 6, default: null },
    order: { type: String, required: true },
    weeklyPlanId: { type: Schema.Types.ObjectId, ref: "WeeklyPlan", default: null },
    goalId: { type: Schema.Types.ObjectId, ref: "Goal", default: null },
  },
  { timestamps: true }
)

TodoSchema.index({ status: 1, order: 1 })
TodoSchema.index({ weeklyPlanId: 1 })
TodoSchema.index({ goalId: 1 })

export const Todo = models.Todo || model("Todo", TodoSchema)
