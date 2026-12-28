import { RoutineRunner } from './RoutineRunner'
import { STRETCH_ROUTINES } from './stretches'

export function Dehnen() {
  return <RoutineRunner routines={STRETCH_ROUTINES} kind="dehnen" />
}
