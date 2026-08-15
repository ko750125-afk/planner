import { Schema, model, models } from "mongoose"

const GoalSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    progress: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true }
)

export const Goal = models.Goal || model("Goal", GoalSchema)
