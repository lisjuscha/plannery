import type { BaseDoc } from '@/data/firestore'
import type { MoveDef } from './sequence'

export type ResetKind = 'atmen' | 'dehnen' | 'qigong'

/** Vom Nutzer gebaute, gespeicherte Routine (Dehnen/Qigong). */
export interface SavedRoutine extends BaseDoc {
  name: string
  description?: string
  kind: ResetKind
  moves: MoveDef[]
}

/** Eine abgeschlossene Reset-Session (für Verlauf & Streak). */
export interface ResetSession extends BaseDoc {
  date: string // YYYY-MM-DD (lokaler Tag)
  kind: ResetKind
  programName: string
  durationSec: number
}

export type BreathPhaseType = 'in' | 'hold' | 'out' | 'holdOut'

export interface BreathPhase {
  type: BreathPhaseType
  seconds: number
}

export interface BreathProgram {
  id: string
  name: string
  description: string
  /** Eine Runde; wird für die gewählte Dauer wiederholt. */
  cycle: BreathPhase[]
}

export const PHASE_LABEL: Record<BreathPhaseType, string> = {
  in: 'Einatmen',
  hold: 'Halten',
  out: 'Ausatmen',
  holdOut: 'Halten',
}

export const BREATH_PROGRAMS: BreathProgram[] = [
  {
    id: 'calm',
    name: 'Ruhig (4·6)',
    description: 'Längeres Ausatmen beruhigt — ideal zum Runterkommen.',
    cycle: [
      { type: 'in', seconds: 4 },
      { type: 'out', seconds: 6 },
    ],
  },
  {
    id: 'box',
    name: 'Box (4·4·4·4)',
    description: 'Gleichmäßig — Fokus und Balance.',
    cycle: [
      { type: 'in', seconds: 4 },
      { type: 'hold', seconds: 4 },
      { type: 'out', seconds: 4 },
      { type: 'holdOut', seconds: 4 },
    ],
  },
  {
    id: '478',
    name: 'Einschlafen (4·7·8)',
    description: 'Hilft beim Loslassen und Einschlafen.',
    cycle: [
      { type: 'in', seconds: 4 },
      { type: 'hold', seconds: 7 },
      { type: 'out', seconds: 8 },
    ],
  },
]

export const DURATION_OPTIONS = [
  { label: '1 min', sec: 60 },
  { label: '3 min', sec: 180 },
  { label: '5 min', sec: 300 },
]
