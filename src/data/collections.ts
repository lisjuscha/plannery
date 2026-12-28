/** Alle Firestore-Collections unter users/{uid}/. Eine Quelle für Module + Backup. */
export const COLLECTIONS = [
  'plannerEntries',
  'goals',
  'diaryEntries',
  'moneyTx',
  'savingsGoals',
  'closetItems',
  'outfits',
  'posts',
  'collabs',
  'recipes',
  'workouts',
  'shoppingItems',
] as const

export type CollectionName = (typeof COLLECTIONS)[number]
