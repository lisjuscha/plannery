import { addDays, formatMonth, monthKey, parseKey, todayKey } from '@/lib/date'
import type { Contract, Interval, RecurringTx, Tx } from './types'

export const txMonth = (t: Tx) => t.date.slice(0, 7)

export function monthTotals(txs: Tx[], ym: string) {
  let income = 0
  let expense = 0
  for (const t of txs) {
    if (txMonth(t) !== ym) continue
    if (t.type === 'income') income += t.amount
    else expense += t.amount
  }
  return { income, expense, balance: income - expense }
}

export function expensesByCategory(txs: Tx[], ym: string): { category: string; amount: number }[] {
  const map = new Map<string, number>()
  for (const t of txs) {
    if (t.type !== 'expense' || txMonth(t) !== ym) continue
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount)
  }
  return [...map.entries()].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount)
}

/** Last n months as keys (YYYY-MM), oldest first. */
export function lastMonths(n: number): string[] {
  const out: string[] = []
  const d = new Date()
  for (let i = n - 1; i >= 0; i--) {
    out.push(monthKey(new Date(d.getFullYear(), d.getMonth() - i, 1)))
  }
  return out
}

export function shiftMonth(ym: string, delta: number): string {
  const [y, m] = ym.split('-').map(Number)
  return monthKey(new Date(y, m - 1 + delta, 1))
}

export function monthLabel(ym: string): string {
  const [y, m] = ym.split('-').map(Number)
  return formatMonth(y, m - 1)
}

/** Days in a month (ym = YYYY-MM). */
function daysInYm(ym: string): number {
  const [y, m] = ym.split('-').map(Number)
  return new Date(y, m, 0).getDate()
}

/** Carried balance: net of all income minus expenses booked strictly before `ym`. */
export function carryInto(txs: Tx[], ym: string): number {
  let bal = 0
  for (const t of txs) {
    if (txMonth(t) < ym) bal += t.type === 'income' ? t.amount : -t.amount
  }
  return bal
}

const INTERVAL_MONTHS: Record<Interval, number> = {
  monatlich: 1,
  vierteljährlich: 3,
  halbjährlich: 6,
  jährlich: 12,
}

export interface RecurringDue {
  rec: RecurringTx
  date: string // YYYY-MM-DD the occurrence falls on
}

/** Recurring templates whose interval lands in `ym`, with the occurrence date. */
export function recurringDueInMonth(recs: RecurringTx[], ym: string): RecurringDue[] {
  const [y, m] = ym.split('-').map(Number) // m = 1..12
  const out: RecurringDue[] = []
  for (const r of recs) {
    const startYm = r.startDate.slice(0, 7)
    if (ym < startYm) continue
    if (r.endDate && ym > r.endDate.slice(0, 7)) continue
    const [sy, sm] = startYm.split('-').map(Number)
    const monthsSince = (y - sy) * 12 + (m - sm)
    if (monthsSince % INTERVAL_MONTHS[r.interval] !== 0) continue
    const day = Math.min(r.dayOfMonth, daysInYm(ym))
    out.push({ rec: r, date: `${ym}-${String(day).padStart(2, '0')}` })
  }
  return out
}

/** Days until the notice deadline (termEnd − noticeDays). Null if not computable. */
export function cancelDeadline(c: Contract): { date: string; daysLeft: number } | null {
  if (!c.termEnd || c.noticeDays == null) return null
  const date = addDays(c.termEnd, -c.noticeDays)
  const daysLeft = Math.round((parseKey(date).getTime() - parseKey(todayKey()).getTime()) / 86400000)
  return { date, daysLeft }
}
