import { RoutineRunner } from './RoutineRunner'
import { QIGONG_FORMS } from './qigongForms'

export function Qigong() {
  return <RoutineRunner routines={QIGONG_FORMS} kind="qigong" />
}
