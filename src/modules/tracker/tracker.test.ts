import { describe, it, expect } from 'vitest'
import { daysInMonth, ymd, startOfWeek, firstWeekday, cellKey, withIds } from './tracker'

describe('tracker helpers', () => {
  it('daysInMonth handles leap years', () => {
    expect(daysInMonth(2024, 1)).toBe(29) // Feb 2024 (leap)
    expect(daysInMonth(2026, 1)).toBe(28) // Feb 2026
    expect(daysInMonth(2026, 0)).toBe(31) // Jan
    expect(daysInMonth(2026, 3)).toBe(30) // Apr
  })

  it('ymd formats a Date as local YYYY-MM-DD', () => {
    expect(ymd(new Date(2026, 11, 5))).toBe('2026-12-05')
    expect(ymd(new Date(2026, 0, 9))).toBe('2026-01-09')
  })

  it('startOfWeek returns the Monday 00:00 of the week', () => {
    for (const d of [new Date(2026, 11, 30), new Date(2027, 0, 3), new Date(2026, 1, 16)]) {
      const mon = startOfWeek(d)
      expect(mon.getDay()).toBe(1) // Monday
      expect(mon.getHours()).toBe(0)
      expect(mon.getMinutes()).toBe(0)
      expect(mon.getTime()).toBeLessThanOrEqual(d.getTime())
    }
    // a Monday maps to itself (same date)
    const mon = startOfWeek(new Date(2026, 11, 28))
    expect(startOfWeek(mon).getDate()).toBe(mon.getDate())
  })

  it('firstWeekday is a Monday-based index in range', () => {
    for (let m = 0; m < 12; m++) {
      const idx = firstWeekday(2026, m)
      expect(idx).toBeGreaterThanOrEqual(0)
      expect(idx).toBeLessThanOrEqual(6)
      // consistent with the first day of the month
      expect(idx).toBe((new Date(2026, m, 1).getDay() + 6) % 7)
    }
  })

  it('cellKey builds a padded YYYY-MM-DD', () => {
    expect(cellKey(2026, 0, 5)).toBe('2026-01-05')
    expect(cellKey(2026, 11, 31)).toBe('2026-12-31')
  })

  it('withIds assigns unique ids and preserves fields', () => {
    const out = withIds([
      { label: 'A', color: '#111' },
      { label: 'B', color: '#222' },
    ])
    expect(out).toHaveLength(2)
    expect(out[0]).toMatchObject({ label: 'A', color: '#111' })
    expect(out[0].id).toBeTruthy()
    expect(out[0].id).not.toBe(out[1].id)
  })
})
