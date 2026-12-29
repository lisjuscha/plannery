import {
  Droplet,
  Footprints,
  BookOpen,
  Sparkles,
  Heart,
  Leaf,
  Moon,
  Dumbbell,
  Coffee,
  Smile,
  Flower2,
  PenLine,
  type LucideIcon,
} from 'lucide-react'
import type { BaseDoc } from '@/data/firestore'

export interface Habit extends BaseDoc {
  name: string
  icon: string
  order?: number
}

/** Erledigt-Markierung: ein Eintrag = Habit an diesem Tag erledigt. */
export interface HabitLog extends BaseDoc {
  date: string // YYYY-MM-DD
  habitId: string
}

/** Auswählbare Icons (Key → lucide-Icon). */
export const HABIT_ICONS: Record<string, LucideIcon> = {
  droplet: Droplet,
  footprints: Footprints,
  book: BookOpen,
  sparkles: Sparkles,
  heart: Heart,
  leaf: Leaf,
  moon: Moon,
  dumbbell: Dumbbell,
  coffee: Coffee,
  smile: Smile,
  flower: Flower2,
  pen: PenLine,
}

export const HABIT_ICON_KEYS = Object.keys(HABIT_ICONS)

export function habitIcon(key: string): LucideIcon {
  return HABIT_ICONS[key] ?? Sparkles
}

/** Starter-Rituale (wie im Entwurf). */
export const SEED_HABITS: Array<Omit<Habit, 'id' | 'createdAt' | 'updatedAt'>> = [
  { name: 'Wasser', icon: 'droplet', order: 0 },
  { name: 'Bewegung', icon: 'footprints', order: 1 },
  { name: 'Lesen', icon: 'book', order: 2 },
  { name: 'Skincare', icon: 'sparkles', order: 3 },
  { name: 'Dankbarkeit', icon: 'heart', order: 4 },
]
