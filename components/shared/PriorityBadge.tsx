import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { Priority } from "@/types"

const PRIORITY_CONFIG: Record<Priority, { label: string; className: string }> = {
  high: { label: "높음", className: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300" },
  medium: { label: "보통", className: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300" },
  low: { label: "낮음", className: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400" },
}

export function PriorityBadge({ priority, className }: { priority: Priority; className?: string }) {
  const config = PRIORITY_CONFIG[priority]
  return (
    <Badge variant="secondary" className={cn(config.className, "border-none", className)}>
      {config.label}
    </Badge>
  )
}
