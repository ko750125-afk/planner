"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { TodoFormDialog } from "@/components/todos/TodoFormDialog"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { useAppStore } from "@/store"
import type { Todo } from "@/types"

const KanbanBoard = dynamic(
  () => import("@/components/todos/KanbanBoard").then((m) => m.KanbanBoard),
  { ssr: false }
)

export default function TodosPage() {
  const { todos, fetchTodos, fetchWeeklyPlans, fetchGoals, addTodo, updateTodo, deleteTodo } = useAppStore()

  const [formOpen, setFormOpen] = useState(false)
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null)
  const [deletingTodo, setDeletingTodo] = useState<Todo | null>(null)

  useEffect(() => {
    fetchTodos()
    fetchWeeklyPlans()
    fetchGoals()
  }, [fetchTodos, fetchWeeklyPlans, fetchGoals])

  const openCreateDialog = () => {
    setEditingTodo(null)
    setFormOpen(true)
  }

  const openEditDialog = (todo: Todo) => {
    setEditingTodo(todo)
    setFormOpen(true)
  }

  const handleDeleteRequest = () => {
    if (!editingTodo) return
    setDeletingTodo(editingTodo)
    setFormOpen(false)
  }

  const handleConfirmDelete = async () => {
    if (!deletingTodo) return
    try {
      await deleteTodo(deletingTodo._id)
      toast.success("할일을 삭제했습니다")
    } catch {
      toast.error("할일 삭제에 실패했습니다")
    }
  }

  const handleFormSubmit = async (data: Partial<Todo>) => {
    if (editingTodo) {
      try {
        await updateTodo(editingTodo._id, data)
        toast.success("할일을 수정했습니다")
        setFormOpen(false)
      } catch {
        toast.error("할일 수정에 실패했습니다")
      }
    } else {
      const created = await addTodo(data)
      if (created) {
        toast.success("할일을 생성했습니다")
        setFormOpen(false)
      } else {
        toast.error("할일 생성에 실패했습니다")
      }
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-semibold">할 일</h1>
        <Button onClick={openCreateDialog}>새 할일</Button>
      </div>

      <KanbanBoard todos={todos} onCardClick={openEditDialog} />

      <TodoFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        todo={editingTodo}
        onSubmit={handleFormSubmit}
        onDelete={handleDeleteRequest}
      />

      <ConfirmDialog
        open={!!deletingTodo}
        onOpenChange={(open) => {
          if (!open) setDeletingTodo(null)
        }}
        title={`"${deletingTodo?.title ?? ""}" 할일을 삭제할까요?`}
        description="삭제하면 되돌릴 수 없습니다."
        confirmLabel="삭제"
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
