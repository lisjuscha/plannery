import type { BaseDoc } from '@/data/firestore'

export type MoodKey = 'toll' | 'gut' | 'okay' | 'maeh' | 'schlecht'

export interface DiaryEntry extends BaseDoc {
  date: string // YYYY-MM-DD
  mood?: MoodKey
  title?: string
  text: string
  /** Optional photo as a compressed data URL (kept plaintext like closet photos). */
  image?: string
}

export const MOODS: { key: MoodKey; label: string; labelEn: string; dot: string }[] = [
  { key: 'toll', label: 'Toll', labelEn: 'Great', dot: 'bg-emerald-400' },
  { key: 'gut', label: 'Gut', labelEn: 'Good', dot: 'bg-teal-400' },
  { key: 'okay', label: 'Okay', labelEn: 'Okay', dot: 'bg-amber-400' },
  { key: 'maeh', label: 'Mäh', labelEn: 'Meh', dot: 'bg-orange-400' },
  { key: 'schlecht', label: 'Schlecht', labelEn: 'Bad', dot: 'bg-rose-400' },
]

export const moodOf = (k?: MoodKey) => MOODS.find((m) => m.key === k)
