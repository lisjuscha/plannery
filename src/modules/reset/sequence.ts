/** A single step of a guided movement session. */
export interface SeqStep {
  name: string
  /** English display name (optional; templates provide it, custom routines don't). */
  name_en?: string
  instruction?: string
  /** English display instruction. */
  instruction_en?: string
  seconds: number
  side?: 'Links' | 'Rechts'
}

/** Definition (bilateral is expanded into Links/Rechts). */
export interface MoveDef {
  name: string
  /** English display name (optional; templates provide it, custom routines don't). */
  name_en?: string
  instruction?: string
  /** English display instruction. */
  instruction_en?: string
  seconds: number
  bilateral?: boolean
}

export interface Routine {
  id: string
  name: string
  /** English display name. */
  name_en?: string
  description: string
  /** English display description. */
  description_en?: string
  moves: MoveDef[]
}

/** Routine → flat step list (bilateral exercises are doubled). */
export function expand(routine: Routine): SeqStep[] {
  const steps: SeqStep[] = []
  for (const m of routine.moves) {
    if (m.bilateral) {
      steps.push({ name: m.name, name_en: m.name_en, instruction: m.instruction, instruction_en: m.instruction_en, seconds: m.seconds, side: 'Links' })
      steps.push({ name: m.name, name_en: m.name_en, instruction: m.instruction, instruction_en: m.instruction_en, seconds: m.seconds, side: 'Rechts' })
    } else {
      steps.push({ name: m.name, name_en: m.name_en, instruction: m.instruction, instruction_en: m.instruction_en, seconds: m.seconds })
    }
  }
  return steps
}

export const totalSeconds = (steps: SeqStep[]) => steps.reduce((a, s) => a + s.seconds, 0)
