"use client"

import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

interface GoalProgressBarProps {
  progress: number
  className?: string
}

export function GoalProgressBar({ progress, className }: GoalProgressBarProps) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">진행률</span>
        <span className="font-medium tabular-nums">{progress}%</span>
      </div>
      <Progress value={progress} />
    </div>
  )
}
