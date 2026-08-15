"use client"

import { Pencil, Trash2 } from "lucide-react"

import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { GoalProgressBar } from "@/components/goals/GoalProgressBar"
import type { Goal } from "@/types"

interface GoalCardProps {
  goal: Goal
  onEdit: (goal: Goal) => void
  onDelete: (goal: Goal) => void
}

export function GoalCard({ goal, onEdit, onDelete }: GoalCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{goal.title}</CardTitle>
        {goal.description && <CardDescription>{goal.description}</CardDescription>}
        <CardAction className="flex gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="목표 수정"
            onClick={() => onEdit(goal)}
          >
            <Pencil />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="목표 삭제"
            onClick={() => onDelete(goal)}
          >
            <Trash2 />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <GoalProgressBar progress={goal.progress} />
      </CardContent>
    </Card>
  )
}
