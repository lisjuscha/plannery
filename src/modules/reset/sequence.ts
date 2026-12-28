/** Ein einzelner Schritt einer geführten Bewegungs-Session. */
export interface SeqStep {
  name: string
  instruction?: string
  seconds: number
  side?: 'Links' | 'Rechts'
}

/** Definition (bilateral wird beim Expandieren zu Links/Rechts). */
export interface MoveDef {
  name: string
  instruction?: string
  seconds: number
  bilateral?: boolean
}

export interface Routine {
  id: string
  name: string
  description: string
  moves: MoveDef[]
}

/** Routine → flache Schrittliste (bilaterale Übungen werden verdoppelt). */
export function expand(routine: Routine): SeqStep[] {
  const steps: SeqStep[] = []
  for (const m of routine.moves) {
    if (m.bilateral) {
      steps.push({ name: m.name, instruction: m.instruction, seconds: m.seconds, side: 'Links' })
      steps.push({ name: m.name, instruction: m.instruction, seconds: m.seconds, side: 'Rechts' })
    } else {
      steps.push({ name: m.name, instruction: m.instruction, seconds: m.seconds })
    }
  }
  return steps
}

export const totalSeconds = (steps: SeqStep[]) => steps.reduce((a, s) => a + s.seconds, 0)
