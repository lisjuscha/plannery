import { describe, it, expect, vi } from 'vitest'

// parseBackup is pure, but the module imports the Firebase app; stub it out.
vi.mock('@/data/firebase', () => ({ db: null }))

import { parseBackup } from './backup'

const validFile = {
  app: 'plannery',
  version: 1,
  exportedAt: '2026-12-30T00:00:00.000Z',
  data: {
    goals: [{ id: 'a' }, { id: 'b' }],
    moneyTx: [{ id: 'c' }],
  },
}

describe('parseBackup', () => {
  it('accepts a valid backup and counts items', () => {
    const res = parseBackup(JSON.stringify(validFile))
    expect(res.total).toBe(3)
    expect(res.counts.goals).toBe(2)
    expect(res.counts.moneyTx).toBe(1)
    expect(res.file.app).toBe('plannery')
  })

  it('rejects invalid JSON', () => {
    expect(() => parseBackup('{not json')).toThrow('kein gültiges JSON')
  })

  it('rejects a file from another app', () => {
    expect(() => parseBackup(JSON.stringify({ ...validFile, app: 'other' }))).toThrow('Keine Plannery-Backup-Datei')
  })

  it('rejects a newer, unsupported version', () => {
    expect(() => parseBackup(JSON.stringify({ ...validFile, version: 99 }))).toThrow(/Version/)
  })

  it('rejects a corrupted (non-array) collection field', () => {
    const bad = { ...validFile, data: { goals: { not: 'an array' } } }
    expect(() => parseBackup(JSON.stringify(bad))).toThrow(/beschädigt/)
  })

  it('rejects a file without data', () => {
    expect(() => parseBackup(JSON.stringify({ app: 'plannery', version: 1, exportedAt: 'x' }))).toThrow(/keine Daten/)
  })
})
