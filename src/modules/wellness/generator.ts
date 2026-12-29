import { tr } from '@/i18n'
import type { Ingredient } from './types'

export type Style = 'Klassisch' | 'Asiatisch' | 'Mediterran'
export type MealType = 'Frühstück' | 'Mittag' | 'Abend' | 'Snack'

export const STYLES: Style[] = ['Klassisch', 'Asiatisch', 'Mediterran']
export const MEAL_TYPES: MealType[] = ['Frühstück', 'Mittag', 'Abend', 'Snack']

/** English display labels. The German strings stay the stored values (they are saved to recipes.tags). */
export const STYLE_EN: Record<Style, string> = {
  Klassisch: 'Classic',
  Asiatisch: 'Asian',
  Mediterran: 'Mediterranean',
}
export const MEALTYPE_EN: Record<MealType, string> = {
  Frühstück: 'Breakfast',
  Mittag: 'Lunch',
  Abend: 'Dinner',
  Snack: 'Snack',
}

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

const cookFor = (style: Style): { verb: string; finish: string } =>
  ({
    Klassisch: {
      verb: tr('anbraten', 'pan-fry'),
      finish: tr('mit Salz und Pfeffer abschmecken', 'season with salt and pepper'),
    },
    Asiatisch: {
      verb: tr(
        'in der Pfanne scharf anbraten und mit Sojasauce ablöschen',
        'sear in the pan and deglaze with soy sauce',
      ),
      finish: tr('mit Sesam bestreuen', 'sprinkle with sesame'),
    },
    Mediterran: {
      verb: tr('mit Olivenöl und Kräutern anbraten', 'pan-fry with olive oil and herbs'),
      finish: tr('mit etwas Zitrone und Olivenöl verfeinern', 'finish with a little lemon and olive oil'),
    },
  })[style]

/** Builds a recipe suggestion from the ingredient pool — rule-based, deterministic per call (with randomness). */
export function generateRecipe(pool: Ingredient[], style: Style, mealType: MealType): GenRecipe | null {
  if (pool.length === 0) return null
  const items: GenItem[] = []
  const add = (ing: Ingredient | undefined, grams: number) => ing && items.push({ ingredient: ing, grams })

  const steps: string[] = []
  const c = cookFor(style)

  if (mealType === 'Frühstück') {
    const base = pick(pool, 'Kohlenhydrate') ?? pick(pool, 'Milchprodukte')
    const milk = pick(pool, 'Milchprodukte')
    const fruit = pick(pool, 'Obst')
    const fat = pick(pool, 'Fett')
    add(base, 60)
    if (milk && milk !== base) add(milk, 150)
    add(fruit, 100)
    add(fat, 15)
    if (base) steps.push(tr(`${base.name} in eine Schale geben.`, `Put ${base.name} into a bowl.`))
    if (milk && milk !== base) steps.push(tr(`${milk.name} daruntermischen.`, `Mix in ${milk.name}.`))
    if (fruit) steps.push(tr(`${fruit.name} klein schneiden und dazugeben.`, `Chop ${fruit.name} and add it.`))
    if (fat) steps.push(tr(`${fat.name} darüberstreuen.`, `Scatter ${fat.name} on top.`))
    steps.push(tr('Kurz ziehen lassen und genießen.', 'Let it rest briefly and enjoy.'))
  } else if (mealType === 'Snack') {
    const fruit = pick(pool, 'Obst')
    const milk = pick(pool, 'Milchprodukte')
    const fat = pick(pool, 'Fett')
    add(fruit, 120)
    add(milk, 150)
    add(fat, 20)
    if (milk) steps.push(tr(`${milk.name} in eine Schale geben.`, `Put ${milk.name} into a bowl.`))
    if (fruit) steps.push(tr(`${fruit.name} dazugeben.`, `Add ${fruit.name}.`))
    if (fat) steps.push(tr(`Mit ${fat.name} toppen.`, `Top with ${fat.name}.`))
    steps.push(tr('Fertig.', 'Done.'))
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
    if (carb) steps.push(tr(`${carb.name} nach Packungsangabe garen.`, `Cook ${carb.name} as per package instructions.`))
    if (protein) steps.push(tr(`${protein.name} ${c.verb}.`, `${c.verb} ${protein.name}.`))
    const vegs = [veg1, veg2].filter(Boolean).map((v) => v!.name)
    if (vegs.length)
      steps.push(
        tr(
          `${vegs.join(' und ')} dazugeben und mitgaren.`,
          `Add ${vegs.join(' and ')} and cook along.`,
        ),
      )
    if (spice) steps.push(tr(`Mit ${spice.name} würzen.`, `Season with ${spice.name}.`))
    steps.push(tr(`Alles anrichten und ${c.finish}.`, `Plate everything and ${c.finish}.`))
  }

  if (items.length === 0) return null

  const main = items.find((i) => i.ingredient.category === 'Protein') ?? items[0]
  const side = items.find((i) => i !== main)
  const title =
    mealType === 'Frühstück'
      ? tr(`${main.ingredient.name}-Bowl`, `${main.ingredient.name} bowl`)
      : mealType === 'Snack'
        ? tr(`Snack: ${main.ingredient.name}`, `Snack: ${main.ingredient.name}`)
        : tr(
            `${style}: ${main.ingredient.name}${side ? ` mit ${side.ingredient.name}` : ''}`,
            `${STYLE_EN[style]}: ${main.ingredient.name}${side ? ` with ${side.ingredient.name}` : ''}`,
          )

  return { title, style, mealType, items, steps, nutrition: nutritionOf(items) }
}
