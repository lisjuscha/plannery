import type { BaseDoc } from '@/data/firestore'

export interface Recipe extends BaseDoc {
  title: string
  servings?: number
  /** Zutaten als einzelne Zeilen (eine pro Zutat). */
  ingredients: string[]
  steps?: string
  tags?: string[]
}

export interface Workout extends BaseDoc {
  title: string
  type?: string
  durationMin?: number
  /** Übungen/Notizen als Freitext (eine Zeile pro Übung). */
  notes?: string
  /** optionaler geplanter Tag (YYYY-MM-DD). */
  day?: string
}

export interface ShoppingItem extends BaseDoc {
  name: string
  qty?: string
  checked: boolean
  fromRecipe?: string
}
