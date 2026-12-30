import { describe, it, expect } from 'vitest'
import { monthTotals, expensesByCategory, carryInto, shiftMonth, recurringDueInMonth, cancelDeadline } from './compute'
import type { Contract, RecurringTx, Tx } from './types'

const tx = (o: Partial<Tx>): Tx => ({ id: 'x', type: 'expense', amount: 0, category: 'Sonstiges', date: '2026-01-01', ...o }) as Tx

describe('money/compute', () => {
  const txs = [
    tx({ type: 'income', amount: 2000, date: '2026-03-01', category: 'Gehalt' }),
    tx({ type: 'expense', amount: 300, date: '2026-03-05', category: 'Lebensmittel' }),
    tx({ type: 'expense', amount: 200, date: '2026-03-20', category: 'Lebensmittel' }),
    tx({ type: 'expense', amount: 100, date: '2026-03-10', category: 'Transport' }),
    tx({ type: 'income', amount: 50, date: '2026-02-01', category: 'Geschenk' }),
    tx({ type: 'expense', amount: 500, date: '2026-01-15', category: 'Wohnen' }),
  ]

  it('monthTotals sums income, expense and balance for a month', () => {
    expect(monthTotals(txs, '2026-03')).toEqual({ income: 2000, expense: 600, balance: 1400 })
    expect(monthTotals(txs, '2026-04')).toEqual({ income: 0, expense: 0, balance: 0 })
  })

  it('expensesByCategory aggregates expenses only, sorted desc', () => {
    expect(expensesByCategory(txs, '2026-03')).toEqual([
      { category: 'Lebensmittel', amount: 500 },
      { category: 'Transport', amount: 100 },
    ])
  })

  it('carryInto sums net balance strictly before the month', () => {
    // before March: Jan -500 expense, Feb +50 income => -450
    expect(carryInto(txs, '2026-03')).toBe(-450)
    // before Jan: nothing
    expect(carryInto(txs, '2026-01')).toBe(0)
  })

  it('shiftMonth moves across year boundaries', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
    expect(shiftMonth('2026-01', -1)).toBe('2025-12')
    expect(shiftMonth('2026-06', 0)).toBe('2026-06')
  })

  describe('recurringDueInMonth', () => {
    const rec = (o: Partial<RecurringTx>): RecurringTx =>
      ({ id: 'r', type: 'expense', amount: 10, category: 'Abos', interval: 'monatlich', dayOfMonth: 10, startDate: '2026-01-10', ...o }) as RecurringTx

    it('monthly recurs every month on its day', () => {
      const due = recurringDueInMonth([rec({})], '2026-03')
      expect(due).toHaveLength(1)
      expect(due[0].date).toBe('2026-03-10')
    })

    it('quarterly only recurs every third month from start', () => {
      const r = rec({ interval: 'vierteljährlich', dayOfMonth: 15, startDate: '2026-01-15' })
      expect(recurringDueInMonth([r], '2026-02')).toHaveLength(0)
      expect(recurringDueInMonth([r], '2026-04')[0]?.date).toBe('2026-04-15')
    })

    it('clamps the day to the month length', () => {
      const r = rec({ dayOfMonth: 31, startDate: '2026-01-31' })
      expect(recurringDueInMonth([r], '2026-02')[0].date).toBe('2026-02-28')
    })

    it('respects start and end bounds', () => {
      const r = rec({ startDate: '2026-01-10', endDate: '2026-06-30' })
      expect(recurringDueInMonth([r], '2025-12')).toHaveLength(0) // before start
      expect(recurringDueInMonth([r], '2026-07')).toHaveLength(0) // after end
    })
  })

  describe('cancelDeadline', () => {
    const c = (o: Partial<Contract>): Contract => ({ id: 'c', name: 'X', category: 'Abo', amount: 10, interval: 'monatlich', ...o }) as Contract

    it('returns null without termEnd or noticeDays', () => {
      expect(cancelDeadline(c({}))).toBeNull()
      expect(cancelDeadline(c({ termEnd: '2026-12-31' }))).toBeNull()
    })

    it('computes the deadline date from termEnd minus noticeDays', () => {
      const dl = cancelDeadline(c({ termEnd: '2026-12-31', noticeDays: 30 }))
      expect(dl?.date).toBe('2026-12-01')
      expect(typeof dl?.daysLeft).toBe('number')
    })
  })
})
