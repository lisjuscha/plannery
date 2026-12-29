import type { BaseDoc } from '@/data/firestore'

/** Aufgabe/To-do für einen Tag. */
export interface PlannerTask extends BaseDoc {
  date: string // YYYY-MM-DD
  title: string
  done: boolean
}

/** Ziel (ohne festes Datum, optional mit Zieldatum). */
export interface Goal extends BaseDoc {
  title: string
  done: boolean
  due?: string
}
