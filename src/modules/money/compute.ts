import { addDays, monthKey, parseKey, todayKey } from '@/lib/date'
import type { Contract, Tx } from './types'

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

/** Letzte n Monate als Keys (YYYY-MM), ältester zuerst. */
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
  return new Date(y, m - 1, 1).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })
}

/** Tage bis zur Kündigungsfrist (termEnd − noticeDays). Null, wenn nicht berechenbar. */
export function cancelDeadline(c: Contract): { date: string; daysLeft: number } | null {
  if (!c.termEnd || c.noticeDays == null) return null
  const date = addDays(c.termEnd, -c.noticeDays)
  const daysLeft = Math.round((parseKey(date).getTime() - parseKey(todayKey()).getTime()) / 86400000)
  return { date, daysLeft }
}
