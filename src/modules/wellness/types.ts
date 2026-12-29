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

/** Eine geloggte Mahlzeit (Nährwerte je Portion/Eintrag). */
export interface Meal extends BaseDoc {
  date: string // YYYY-MM-DD
  name: string
  kcal: number
  protein?: number
  carbs?: number
  fat?: number
}

/** Ein Wasser-Eintrag (eine Portion, z.B. 250 ml). */
export interface WaterEntry extends BaseDoc {
  date: string
  ml: number
}

export interface NutritionGoals {
  kcal: number
  protein: number
  carbs: number
  fat: number
  waterMl: number
}

export type IngredientCategory =
  | 'Protein'
  | 'Kohlenhydrate'
  | 'Gemüse'
  | 'Obst'
  | 'Milchprodukte'
  | 'Fett'
  | 'Gewürze'
  | 'Sonstiges'

/** Zutat mit Nährwerten je 100 g. */
export interface Ingredient extends BaseDoc {
  name: string
  category: IngredientCategory
  per100: { kcal: number; protein: number; carbs: number; fat: number }
  favorite?: boolean
  inStock?: boolean // „im Vorrat" für Vorschläge
}

export const DEFAULT_GOALS: NutritionGoals = {
  kcal: 2000,
  protein: 90,
  carbs: 230,
  fat: 70,
  waterMl: 2000,
}

export type MealSlot = 'Frühstück' | 'Mittag' | 'Abend' | 'Snack'
export const MEAL_SLOTS: MealSlot[] = ['Frühstück', 'Mittag', 'Abend', 'Snack']

/** Ein geplanter Eintrag im Wochen-Essensplan. */
export interface MealPlanEntry extends BaseDoc {
  date: string // YYYY-MM-DD
  slot: MealSlot
  title: string
  recipeId?: string
}
