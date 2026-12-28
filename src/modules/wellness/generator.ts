import type { Ingredient } from './types'

export type Style = 'Klassisch' | 'Asiatisch' | 'Mediterran'
export type MealType = 'Frühstück' | 'Mittag' | 'Abend' | 'Snack'

export const STYLES: Style[] = ['Klassisch', 'Asiatisch', 'Mediterran']
export const MEAL_TYPES: MealType[] = ['Frühstück', 'Mittag', 'Abend', 'Snack']

export interface GenItem {
  ingredient: Ingredient
  grams: number
}
export interface GenRecipe {
  title: string
  style: Style
  mealType: MealType
  items: GenItem[]
  steps: string[]
  nutrition: { kcal: number; protein: number; carbs: number; fat: number }
}

const rand = <T,>(arr: T[]): T | undefined => (arr.length ? arr[Math.floor(Math.random() * arr.length)] : undefined)

function pick(pool: Ingredient[], cat: Ingredient['category']): Ingredient | undefined {
  const inCat = pool.filter((i) => i.category === cat)
  const favs = inCat.filter((i) => i.favorite)
  return rand(favs.length ? favs : inCat)
}

function nutritionOf(items: GenItem[]) {
  return items.reduce(
    (a, { ingredient, grams }) => {
      const f = grams / 100
      return {
        kcal: a.kcal + ingredient.per100.kcal * f,
        protein: a.protein + ingredient.per100.protein * f,
        carbs: a.carbs + ingredient.per100.carbs * f,
        fat: a.fat + ingredient.per100.fat * f,
      }
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  )
}

const cook: Record<Style, { verb: string; finish: string }> = {
  Klassisch: { verb: 'anbraten', finish: 'mit Salz und Pfeffer abschmecken' },
  Asiatisch: { verb: 'in der Pfanne scharf anbraten und mit Sojasauce ablöschen', finish: 'mit Sesam bestreuen' },
  Mediterran: { verb: 'mit Olivenöl und Kräutern anbraten', finish: 'mit etwas Zitrone und Olivenöl verfeinern' },
}

/** Erzeugt einen Rezeptvorschlag aus dem Zutaten-Pool – regelbasiert, deterministisch pro Aufruf (mit Zufall). */
export function generateRecipe(pool: Ingredient[], style: Style, mealType: MealType): GenRecipe | null {
  if (pool.length === 0) return null
  const items: GenItem[] = []
  const add = (ing: Ingredient | undefined, grams: number) => ing && items.push({ ingredient: ing, grams })

  const steps: string[] = []
  const c = cook[style]

  if (mealType === 'Frühstück') {
    const base = pick(pool, 'Kohlenhydrate') ?? pick(pool, 'Milchprodukte')
    const milk = pick(pool, 'Milchprodukte')
    const fruit = pick(pool, 'Obst')
    const fat = pick(pool, 'Fett')
    add(base, 60)
    if (milk && milk !== base) add(milk, 150)
    add(fruit, 100)
    add(fat, 15)
    if (base) steps.push(`${base.name} in eine Schale geben.`)
    if (milk && milk !== base) steps.push(`${milk.name} daruntermischen.`)
    if (fruit) steps.push(`${fruit.name} klein schneiden und dazugeben.`)
    if (fat) steps.push(`${fat.name} darüberstreuen.`)
    steps.push('Kurz ziehen lassen und genießen.')
  } else if (mealType === 'Snack') {
    const fruit = pick(pool, 'Obst')
    const milk = pick(pool, 'Milchprodukte')
    const fat = pick(pool, 'Fett')
    add(fruit, 120)
    add(milk, 150)
    add(fat, 20)
    if (milk) steps.push(`${milk.name} in eine Schale geben.`)
    if (fruit) steps.push(`${fruit.name} dazugeben.`)
    if (fat) steps.push(`Mit ${fat.name} toppen.`)
    steps.push('Fertig.')
  } else {
    const protein = pick(pool, 'Protein')
    const carb = pick(pool, 'Kohlenhydrate')
    const veg1 = pick(pool, 'Gemüse')
    let veg2 = pick(pool, 'Gemüse')
    if (veg2 === veg1) veg2 = undefined
    const fat = pick(pool, 'Fett')
    const spice = pick(pool, 'Gewürze')
    add(protein, 150)
    add(carb, 120)
    add(veg1, 100)
    add(veg2, 100)
    add(fat, 10)
    add(spice, 5)
    if (carb) steps.push(`${carb.name} nach Packungsangabe garen.`)
    if (protein) steps.push(`${protein.name} ${c.verb}.`)
    const vegs = [veg1, veg2].filter(Boolean).map((v) => v!.name)
    if (vegs.length) steps.push(`${vegs.join(' und ')} dazugeben und mitgaren.`)
    if (spice) steps.push(`Mit ${spice.name} würzen.`)
    steps.push(`Alles anrichten und ${c.finish}.`)
  }

  if (items.length === 0) return null

  const main = items.find((i) => i.ingredient.category === 'Protein') ?? items[0]
  const side = items.find((i) => i !== main)
  const title =
    mealType === 'Frühstück'
      ? `${main.ingredient.name}-Bowl`
      : mealType === 'Snack'
        ? `Snack: ${main.ingredient.name}`
        : `${style}: ${main.ingredient.name}${side ? ` mit ${side.ingredient.name}` : ''}`

  return { title, style, mealType, items, steps, nutrition: nutritionOf(items) }
}
