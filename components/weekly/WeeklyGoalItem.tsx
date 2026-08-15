"use client"

import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"
import type { WeeklyGoalItem as WeeklyGoalItemType } from "@/types"

interface WeeklyGoalItemProps {
  item: WeeklyGoalItemType
  onToggle: () => void
}

export function WeeklyGoalItem({ item, onToggle }: WeeklyGoalItemProps) {
  return (
    <label className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted/50">
      <Checkbox checked={item.done} onCheckedChange={onToggle} />
      <span className={cn(item.done && "text-muted-foreground line-through")}>{item.text}</span>
    </label>
  )
}
