import type { Workout } from '@/modules/wellness/types'

export type WorkoutPreset = Pick<Workout, 'title' | 'type' | 'durationMin' | 'notes'>

/** Ready-made starter workouts. Stored type values stay the German strings (backward compatible). */
export const WORKOUT_PRESETS: WorkoutPreset[] = [
  {
    title: 'Ganzkörper Kraft',
    type: 'Kraft',
    durationMin: 45,
    notes: '3× 12 Kniebeugen\n3× 10 Ausfallschritte\n3× 10 Schulterdrücken\n3× 12 Rudern\n3× 30 Sek Plank',
  },
  {
    title: 'Beine & Po',
    type: 'Kraft',
    durationMin: 40,
    notes: '4× 12 Hip Thrust\n3× 12 Kniebeugen\n3× 12 Ausfallschritte\n3× 15 Wadenheben\n3× 20 Glute Bridge',
  },
  {
    title: 'Oberkörper',
    type: 'Kraft',
    durationMin: 40,
    notes: '3× 10 Liegestütze\n3× 12 Rudern\n3× 10 Schulterdrücken\n3× 12 Bizeps-Curls\n3× 12 Trizeps-Dips',
  },
  {
    title: 'Core & Bauch',
    type: 'Kraft',
    durationMin: 20,
    notes: '3× 30 Sek Plank\n3× 15 Crunches\n3× 20 Russian Twists\n3× 30 Sek Side Plank (je Seite)\n3× 15 Leg Raises',
  },
  {
    title: 'HIIT Cardio',
    type: 'Cardio',
    durationMin: 25,
    notes: '5 Runden, je 40 Sek Arbeit / 20 Sek Pause:\nBurpees\nMountain Climbers\nJumping Jacks\nHigh Knees\nSquat Jumps',
  },
  {
    title: 'Laufen locker',
    type: 'Laufen',
    durationMin: 30,
    notes: '5 Min Warmlaufen\n20 Min lockeres Dauerlauftempo\n5 Min Auslaufen',
  },
  {
    title: 'Mobility & Dehnen',
    type: 'Mobility',
    durationMin: 20,
    notes: 'Hüftöffner\nKatze-Kuh\nBrustöffnung\nHamstring-Dehnung\nSchulterkreisen',
  },
  {
    title: 'Yoga Flow',
    type: 'Yoga',
    durationMin: 30,
    notes: 'Sonnengruß A ×5\nSonnengruß B ×3\nKrieger I & II\nTaube\nabschließende Entspannung',
  },
]
