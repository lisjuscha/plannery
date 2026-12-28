import type { BaseDoc } from '@/data/firestore'

export type MoodKey = 'toll' | 'gut' | 'okay' | 'maeh' | 'schlecht'

export interface DiaryEntry extends BaseDoc {
  date: string // YYYY-MM-DD
  mood?: MoodKey
  title?: string
  text: string
}

export const MOODS: { key: MoodKey; label: string; dot: string }[] = [
  { key: 'toll', label: 'Toll', dot: 'bg-emerald-400' },
  { key: 'gut', label: 'Gut', dot: 'bg-teal-400' },
  { key: 'okay', label: 'Okay', dot: 'bg-amber-400' },
  { key: 'maeh', label: 'Mäh', dot: 'bg-orange-400' },
  { key: 'schlecht', label: 'Schlecht', dot: 'bg-rose-400' },
]

export const moodOf = (k?: MoodKey) => MOODS.find((m) => m.key === k)
