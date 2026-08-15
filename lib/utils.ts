import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { startOfWeek, addDays, isBefore, startOfDay, format } from "date-fns"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** 월요일을 주 시작으로 하는 주 시작일(00:00:00)을 반환한다. */
export function getWeekStart(date: Date = new Date()): Date {
  return startOfWeek(date, { weekStartsOn: 1 })
}

/**
 * 월요일을 주 시작으로 하는 주 시작일을 "yyyy-MM-dd" 로컬 날짜 문자열로 반환한다.
 * `.toISOString()`은 UTC로 변환되어 UTC+9 등 시간대에서 날짜가 하루(경우에 따라
 * 주 전체가) 밀리는 버그를 일으키므로, 날짜 input value나 API 쿼리에 쓸 문자열은
 * 반드시 이 함수로 만들 것 — 절대 `getWeekStart(...).toISOString()`을 쓰지 않는다.
 */
export function getWeekStartISO(date: Date = new Date()): string {
  return format(getWeekStart(date), "yyyy-MM-dd")
}

/** 주 시작일 기준 요일 인덱스(0=월 ~ 6=일)에 해당하는 실제 날짜를 반환한다. */
export function getDateForDayOfWeek(weekStart: Date, dayOfWeek: number): Date {
  return addDays(weekStart, dayOfWeek)
}

/** 마감일이 오늘 이전(자정 기준)인지 여부를 반환한다. */
export function isOverdue(dueDate: Date | string | null | undefined): boolean {
  if (!dueDate) return false
  return isBefore(startOfDay(new Date(dueDate)), startOfDay(new Date()))
}

export const DAY_LABELS = ["월", "화", "수", "목", "금", "토", "일"] as const
