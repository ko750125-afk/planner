"use client"

import { useEffect } from "react"
import { useFieldArray, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { PlusIcon, Trash2Icon } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { weeklyPlanCreateSchema } from "@/lib/validation"
import { useAppStore } from "@/store"
import { z } from "zod"

type FormInput = z.input<typeof weeklyPlanCreateSchema>
type FormOutput = z.output<typeof weeklyPlanCreateSchema>

const NONE = "__none__"

interface WeeklyPlanFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultWeekStart: string
  onSubmit: (data: FormOutput) => Promise<void>
}

export function WeeklyPlanForm({ open, onOpenChange, defaultWeekStart, onSubmit }: WeeklyPlanFormProps) {
  const goals = useAppStore((s) => s.goals)
  const fetchGoals = useAppStore((s) => s.fetchGoals)

  const goalItems = [
    { value: NONE, label: "없음" },
    ...goals.map((g) => ({ value: g._id, label: g.title })),
  ]

  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(weeklyPlanCreateSchema),
    defaultValues: {
      weekStart: defaultWeekStart,
      goals: [{ text: "", done: false }],
      memo: "",
      retrospective: "",
      goalId: null,
    },
  })

  const { fields, append, remove } = useFieldArray({ control: form.control, name: "goals" })

  useEffect(() => {
    if (open) {
      fetchGoals()
      form.reset({
        weekStart: defaultWeekStart,
        goals: [{ text: "", done: false }],
        memo: "",
        retrospective: "",
        goalId: null,
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, defaultWeekStart])

  async function handleSubmit(data: FormOutput) {
    await onSubmit(data)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>이번 주 계획 만들기</DialogTitle>
          <DialogDescription>이번 주 목표(1~5개)를 정하고 1년 목표와 연결해보세요.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="weekStart"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>주 시작일 (월요일 기준으로 자동 보정)</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <FormLabel>이번 주 목표 (1~5개)</FormLabel>
              {fields.map((f, index) => (
                <div key={f.id} className="flex items-center gap-2">
                  <FormField
                    control={form.control}
                    name={`goals.${index}.text`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <Input placeholder={`목표 ${index + 1}`} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => remove(index)}
                    disabled={fields.length <= 1}
                  >
                    <Trash2Icon />
                  </Button>
                </div>
              ))}
              {fields.length < 5 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => append({ text: "", done: false })}
                >
                  <PlusIcon /> 목표 추가
                </Button>
              )}
            </div>

            <FormField
              control={form.control}
              name="memo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>메모</FormLabel>
                  <FormControl>
                    <Textarea rows={3} placeholder="이번 주 메모" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="goalId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>연결할 1년 목표</FormLabel>
                  <Select
                    value={field.value ?? NONE}
                    onValueChange={(v) => field.onChange(v === NONE ? null : v)}
                    items={goalItems}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="목표 선택" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value={NONE}>없음</SelectItem>
                      {goals.map((g) => (
                        <SelectItem key={g._id} value={g._id}>
                          {g.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                취소
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "생성 중..." : "생성"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
