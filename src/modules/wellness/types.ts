import type { BaseDoc } from '@/data/firestore'

export interface Recipe extends BaseDoc {
  title: string
  servings?: number
  /** Ingredients as individual lines (one per ingredient). */
  ingredients: string[]
  steps?: string
  tags?: string[]
}

export interface Workout extends BaseDoc {
  title: string
  type?: string
  durationMin?: number
  /** Exercises/notes as free text (one line per exercise). */
  notes?: string
  /** Optional planned day (YYYY-MM-DD). */
  day?: string
}

export interface ShoppingItem extends BaseDoc {
  name: string
  qty?: string
  checked: boolean
  fromRecipe?: string
}

/** A logged meal (nutrition per portion/entry). */
export interface Meal extends BaseDoc {
  date: string // YYYY-MM-DD
  name: string
  kcal: number
  protein?: number
  carbs?: number
  fat?: number
  /** Marked as a favourite for quick re-logging. */
  favorite?: boolean
}

/** A water entry (one portion, e.g. 250 ml). */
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

/** English display labels. Stored values stay the German strings (backward compatible). */
export const INGREDIENT_CATEGORY_EN: Record<IngredientCategory, string> = {
  Protein: 'Protein',
  Kohlenhydrate: 'Carbs',
  Gemüse: 'Vegetables',
  Obst: 'Fruit',
  Milchprodukte: 'Dairy',
  Fett: 'Fat',
  Gewürze: 'Spices',
  Sonstiges: 'Other',
}

/** Ingredient with nutrition per 100 g. */
export interface Ingredient extends BaseDoc {
  name: string
  category: IngredientCategory
  per100: { kcal: number; protein: number; carbs: number; fat: number }
  favorite?: boolean
  inStock?: boolean // "in stock" for suggestions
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

/** English display labels. Stored values stay the German strings (backward compatible). */
export const MEAL_SLOT_EN: Record<MealSlot, string> = {
  Frühstück: 'Breakfast',
  Mittag: 'Lunch',
  Abend: 'Dinner',
  Snack: 'Snack',
}

/** A planned entry in the weekly meal plan. */
export interface MealPlanEntry extends BaseDoc {
  date: string // YYYY-MM-DD
  slot: MealSlot
  title: string
  recipeId?: string
}
