import { Progress } from "@/components/ui/progress"

export function WeeklyProgressBar({ progress }: { progress: number }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">주간 진행률</span>
        <span className="font-medium">{progress}%</span>
      </div>
      <Progress value={progress} />
    </div>
  )
}
