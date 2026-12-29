/** Alle Firestore-Collections unter users/{uid}/. Eine Quelle für Module + Backup. */
export const COLLECTIONS = [
  'plannerEntries',
  'goals',
  'habits',
  'habitLog',
  'diaryEntries',
  'moneyTx',
  'savingsGoals',
  'budgets',
  'closetItems',
  'outfits',
  'posts',
  'collabs',
  'recipes',
  'workouts',
  'shoppingItems',
  'meals',
  'water',
  'ingredients',
  'mealPlan',
  'resetSessions',
  'resetRoutines',
  'contracts',
  'positions',
  'settings',
] as const

export type CollectionName = (typeof COLLECTIONS)[number]
