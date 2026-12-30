import type { BaseDoc } from '@/data/firestore'

export type GoalHorizon = 'year' | 'month' | 'week'

export interface SubTask {
  title: string
  done: boolean
}

/**
 * A goal, optionally time-boxed and broken into subtasks.
 * Backward compatible: older goals only carry title/done/due; the rest is optional.
 */
export interface Goal extends BaseDoc {
  title: string
  done: boolean
  due?: string
  horizon?: GoalHorizon
  area?: string
  subtasks?: SubTask[]
  order?: number
}

export const HORIZONS: GoalHorizon[] = ['year', 'month', 'week']

export const HORIZON_LABEL: Record<GoalHorizon, { de: string; en: string }> = {
  year: { de: 'Jahr', en: 'Year' },
  month: { de: 'Monat', en: 'Month' },
  week: { de: 'Woche', en: 'Week' },
}

/** Progress 0..1 from subtasks; falls back to done flag when there are none. */
export function goalProgress(g: Goal): number {
  const subs = g.subtasks ?? []
  if (subs.length === 0) return g.done ? 1 : 0
  return subs.filter((s) => s.done).length / subs.length
}
