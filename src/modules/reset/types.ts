import type { BaseDoc } from '@/data/firestore'
import type { MoveDef } from './sequence'

export type ResetKind = 'atmen' | 'dehnen' | 'qigong'

/** A user-built, saved routine (stretching/qigong). */
export interface SavedRoutine extends BaseDoc {
  name: string
  description?: string
  kind: ResetKind
  moves: MoveDef[]
}

/** A completed reset session (for history & streak). */
export interface ResetSession extends BaseDoc {
  date: string // YYYY-MM-DD (local day)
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
  /** English display name (stored value stays `name`). */
  name_en: string
  description: string
  /** English display description. */
  description_en: string
  /** One round; repeated for the chosen duration. */
  cycle: BreathPhase[]
}

/** German phase labels (displayed, never stored). */
export const PHASE_LABEL: Record<BreathPhaseType, string> = {
  in: 'Einatmen',
  hold: 'Halten',
  out: 'Ausatmen',
  holdOut: 'Halten',
}

/** English display labels for breath phases. */
export const PHASE_LABEL_EN: Record<BreathPhaseType, string> = {
  in: 'Inhale',
  hold: 'Hold',
  out: 'Exhale',
  holdOut: 'Hold',
}

/** German display labels for reset kinds (the `kind` value itself stays the key). */
export const KIND_LABEL: Record<ResetKind, string> = {
  atmen: 'Atmen',
  dehnen: 'Dehnen',
  qigong: 'Qigong',
}

/** English display labels for reset kinds. */
export const KIND_LABEL_EN: Record<ResetKind, string> = {
  atmen: 'Breathing',
  dehnen: 'Stretching',
  qigong: 'Qigong',
}

export const BREATH_PROGRAMS: BreathProgram[] = [
  {
    id: 'calm',
    name: 'Ruhig (4·6)',
    name_en: 'Calm (4·6)',
    description: 'Längeres Ausatmen beruhigt, ideal zum Runterkommen.',
    description_en: 'A longer exhale calms you down, ideal for winding down.',
    cycle: [
      { type: 'in', seconds: 4 },
      { type: 'out', seconds: 6 },
    ],
  },
  {
    id: 'box',
    name: 'Box (4·4·4·4)',
    name_en: 'Box (4·4·4·4)',
    description: 'Gleichmäßig, für Fokus und Balance.',
    description_en: 'Even and steady, for focus and balance.',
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
    name_en: 'Fall asleep (4·7·8)',
    description: 'Hilft beim Loslassen und Einschlafen.',
    description_en: 'Helps you let go and fall asleep.',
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
