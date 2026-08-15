"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form"
import { todoCreateSchema } from "@/lib/validation"
import { useAppStore } from "@/store"
import type { Todo } from "@/types"

type TodoFormInput = z.input<typeof todoCreateSchema>
type TodoFormOutput = z.output<typeof todoCreateSchema>

interface TodoFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  todo?: Todo | null
  defaultWeeklyPlanId?: string | null
  defaultDayOfWeek?: number | null
  onSubmit: (data: TodoFormOutput) => Promise<void>
  onDelete?: () => void
}

const NONE_VALUE = "none"

const PRIORITY_ITEMS = [
  { value: "high", label: "높음" },
  { value: "medium", label: "보통" },
  { value: "low", label: "낮음" },
]

export function TodoFormDialog({
  open,
  onOpenChange,
  todo,
  defaultWeeklyPlanId = null,
  defaultDayOfWeek = null,
  onSubmit,
  onDelete,
}: TodoFormDialogProps) {
  const isEdit = !!todo
  const weeklyPlans = useAppStore((s) => s.weeklyPlans)
  const goals = useAppStore((s) => s.goals)

  const weeklyPlanItems = [
    { value: NONE_VALUE, label: "없음" },
    ...weeklyPlans.map((plan) => ({ value: plan._id, label: plan.weekStart.slice(0, 10) })),
  ]
  const goalItems = [
    { value: NONE_VALUE, label: "없음" },
    ...goals.map((goal) => ({ value: goal._id, label: goal.title })),
  ]

  const form = useForm<TodoFormInput, unknown, TodoFormOutput>({
    resolver: zodResolver(todoCreateSchema),
    defaultValues: {
      title: "",
      description: "",
      status: "todo",
      priority: "medium",
      dueDate: null,
      dayOfWeek: null,
      weeklyPlanId: null,
      goalId: null,
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        title: todo?.title ?? "",
        description: todo?.description ?? "",
        status: todo?.status ?? "todo",
        priority: todo?.priority ?? "medium",
        // API가 dueDate를 전체 ISO datetime으로 내려주는데 <input type="date">는
        // "yyyy-MM-dd"가 아니면 값을 무조건 빈칸으로 표시하므로 앞 10자만 사용한다.
        dueDate: todo?.dueDate ? todo.dueDate.slice(0, 10) : null,
        dayOfWeek: todo?.dayOfWeek ?? defaultDayOfWeek,
        weeklyPlanId: todo?.weeklyPlanId ?? defaultWeeklyPlanId,
        goalId: todo?.goalId ?? null,
      })
    }
  }, [open, todo, defaultWeeklyPlanId, defaultDayOfWeek, form])

  const handleSubmit = async (data: TodoFormOutput) => {
    await onSubmit(data)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "할일 수정" : "새 할일"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "할일 내용을 수정하세요." : "새로운 할일을 입력하세요."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>제목</FormLabel>
                  <FormControl>
                    <Input placeholder="할일 제목을 입력하세요" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>설명</FormLabel>
                  <FormControl>
                    <Textarea placeholder="설명을 입력하세요 (선택)" {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>우선순위</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange} items={PRIORITY_ITEMS}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="우선순위 선택" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="high">높음</SelectItem>
                        <SelectItem value="medium">보통</SelectItem>
                        <SelectItem value="low">낮음</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>마감일</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                        value={field.value ?? ""}
                        onChange={(e) => field.onChange(e.target.value || null)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="weeklyPlanId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>연결할 주간계획</FormLabel>
                  <Select
                    value={field.value ?? NONE_VALUE}
                    onValueChange={(value) => field.onChange(value === NONE_VALUE ? null : value)}
                    items={weeklyPlanItems}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="주간계획 선택" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value={NONE_VALUE}>없음</SelectItem>
                      {weeklyPlans.map((plan) => (
                        <SelectItem key={plan._id} value={plan._id}>
                          {plan.weekStart.slice(0, 10)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="goalId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>연결할 목표</FormLabel>
                  <Select
                    value={field.value ?? NONE_VALUE}
                    onValueChange={(value) => field.onChange(value === NONE_VALUE ? null : value)}
                    items={goalItems}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="목표 선택" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value={NONE_VALUE}>없음</SelectItem>
                      {goals.map((goal) => (
                        <SelectItem key={goal._id} value={goal._id}>
                          {goal.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className={isEdit && onDelete ? "sm:justify-between" : undefined}>
              {isEdit && onDelete && (
                <Button
                  type="button"
                  variant="ghost"
                  className="text-destructive hover:text-destructive"
                  onClick={onDelete}
                >
                  <Trash2 />
                  삭제
                </Button>
              )}
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  취소
                </Button>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? "저장 중..." : "저장"}
                </Button>
              </div>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
