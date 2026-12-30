import { describe, it, expect } from 'vitest'
import { todayKey, parseKey, addDays, monthKey, mondayOf } from './date'

describe('date helpers', () => {
  it('todayKey formats a Date as local YYYY-MM-DD', () => {
    expect(todayKey(new Date(2026, 11, 5))).toBe('2026-12-05')
    expect(todayKey(new Date(2026, 0, 9))).toBe('2026-01-09')
  })

  it('parseKey round-trips with todayKey', () => {
    const d = parseKey('2026-07-04')
    expect(d.getFullYear()).toBe(2026)
    expect(d.getMonth()).toBe(6)
    expect(d.getDate()).toBe(4)
    expect(todayKey(d)).toBe('2026-07-04')
  })

  it('addDays crosses month and year boundaries', () => {
    expect(addDays('2026-12-30', 2)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29') // leap year
  })

  it('monthKey returns YYYY-MM', () => {
    expect(monthKey(new Date(2026, 0, 15))).toBe('2026-01')
    expect(monthKey(new Date(2026, 11, 1))).toBe('2026-12')
  })

  it('mondayOf returns the Monday of the week', () => {
    for (const key of ['2026-12-30', '2027-01-03', '2026-02-16']) {
      const monday = mondayOf(key)
      expect(parseKey(monday).getDay()).toBe(1) // Monday
      // monday is on or before the day, within the same 7-day window
      expect(monday <= key).toBe(true)
      expect(addDays(monday, 6) >= key).toBe(true)
    }
    // a Monday maps to itself
    const someMonday = mondayOf('2026-12-28')
    expect(mondayOf(someMonday)).toBe(someMonday)
  })
})
