import type { Ingredient, IngredientCategory } from './types'

export const CATEGORIES: IngredientCategory[] = [
  'Protein',
  'Kohlenhydrate',
  'Gemüse',
  'Obst',
  'Milchprodukte',
  'Fett',
  'Gewürze',
  'Sonstiges',
]

type Seed = Omit<Ingredient, 'id' | 'createdAt' | 'updatedAt'>

const mk = (
  name: string,
  category: IngredientCategory,
  kcal: number,
  protein: number,
  carbs: number,
  fat: number,
): Seed => ({ name, category, per100: { kcal, protein, carbs, fat }, favorite: false, inStock: false })

/** Compact base stock of common ingredients (nutrition per 100 g, rounded). */
export const SEED_INGREDIENTS: Seed[] = [
  // Protein
  mk('Hähnchenbrust', 'Protein', 165, 31, 0, 3.6),
  mk('Lachs', 'Protein', 208, 20, 0, 13),
  mk('Ei', 'Protein', 155, 13, 1.1, 11),
  mk('Tofu', 'Protein', 76, 8, 1.9, 4.8),
  mk('Rinderhack', 'Protein', 250, 26, 0, 17),
  mk('Linsen gekocht', 'Protein', 116, 9, 20, 0.4),
  mk('Kichererbsen gekocht', 'Protein', 164, 9, 27, 2.6),
  // Kohlenhydrate
  mk('Reis gekocht', 'Kohlenhydrate', 130, 2.7, 28, 0.3),
  mk('Nudeln gekocht', 'Kohlenhydrate', 157, 5.8, 31, 0.9),
  mk('Kartoffel', 'Kohlenhydrate', 77, 2, 17, 0.1),
  mk('Haferflocken', 'Kohlenhydrate', 370, 13, 59, 7),
  mk('Quinoa gekocht', 'Kohlenhydrate', 120, 4.4, 21, 1.9),
  mk('Vollkornbrot', 'Kohlenhydrate', 247, 9, 41, 3.4),
  // Gemüse
  mk('Brokkoli', 'Gemüse', 34, 2.8, 7, 0.4),
  mk('Spinat', 'Gemüse', 23, 2.9, 3.6, 0.4),
  mk('Paprika', 'Gemüse', 31, 1, 6, 0.3),
  mk('Tomate', 'Gemüse', 18, 0.9, 3.9, 0.2),
  mk('Zucchini', 'Gemüse', 17, 1.2, 3.1, 0.3),
  mk('Karotte', 'Gemüse', 41, 0.9, 10, 0.2),
  // Obst
  mk('Banane', 'Obst', 89, 1.1, 23, 0.3),
  mk('Apfel', 'Obst', 52, 0.3, 14, 0.2),
  mk('Beeren gemischt', 'Obst', 57, 0.7, 14, 0.3),
  // Milchprodukte
  mk('Magerquark', 'Milchprodukte', 67, 12, 4, 0.3),
  mk('Griechischer Joghurt', 'Milchprodukte', 97, 9, 3.6, 5),
  mk('Gouda', 'Milchprodukte', 356, 25, 2.2, 27),
  // Fett
  mk('Olivenöl', 'Fett', 884, 0, 0, 100),
  mk('Avocado', 'Fett', 160, 2, 9, 15),
  mk('Mandeln', 'Fett', 579, 21, 22, 50),
  // Gewürze
  mk('Knoblauch', 'Gewürze', 149, 6, 33, 0.5),
]
