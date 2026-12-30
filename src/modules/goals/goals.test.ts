import { describe, it, expect } from 'vitest'
import { goalProgress, type Goal } from './types'

const goal = (o: Partial<Goal>): Goal => ({ id: 'g', title: 'T', done: false, ...o }) as Goal

describe('goalProgress', () => {
  it('falls back to the done flag when there are no subtasks', () => {
    expect(goalProgress(goal({ done: false }))).toBe(0)
    expect(goalProgress(goal({ done: true }))).toBe(1)
    expect(goalProgress(goal({ done: false, subtasks: [] }))).toBe(0)
  })

  it('is the fraction of completed subtasks', () => {
    expect(
      goalProgress(goal({ subtasks: [{ title: 'a', done: true }, { title: 'b', done: false }] })),
    ).toBe(0.5)
    expect(
      goalProgress(
        goal({ subtasks: [{ title: 'a', done: true }, { title: 'b', done: true }, { title: 'c', done: false }] }),
      ),
    ).toBeCloseTo(2 / 3)
    expect(goalProgress(goal({ subtasks: [{ title: 'a', done: true }] }))).toBe(1)
  })
})
