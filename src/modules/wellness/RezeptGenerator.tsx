import { useMemo, useState } from 'react'
import { Dice5, Save, UtensilsCrossed } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import type { Ingredient } from './types'
import { generateRecipe, MEAL_TYPES, STYLES, type GenRecipe, type MealType, type Style } from './generator'

export function RezeptGenerator({
  open,
  onClose,
  ingredients,
  onSaveRecipe,
  onLogMeal,
}: {
  open: boolean
  onClose: () => void
  ingredients: Ingredient[]
  onSaveRecipe: (r: GenRecipe) => Promise<void>
  onLogMeal: (r: GenRecipe) => Promise<void>
}) {
  const [style, setStyle] = useState<Style>('Klassisch')
  const [mealType, setMealType] = useState<MealType>('Mittag')
  const [onlyStock, setOnlyStock] = useState(false)
  const [nonce, setNonce] = useState(0)

  const pool = useMemo(
    () => (onlyStock ? ingredients.filter((i) => i.inStock) : ingredients),
    [ingredients, onlyStock],
  )
  const stockCount = useMemo(() => ingredients.filter((i) => i.inStock).length, [ingredients])
  // nonce erzwingt Neu-Würfeln
  const recipe = useMemo(() => generateRecipe(pool, style, mealType), [pool, style, mealType, nonce])

  return (
    <Modal open={open} onClose={onClose} title="Rezept vorschlagen">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm">
            <span className="text-muted">Mahlzeit</span>
            <select className="input mt-1" value={mealType} onChange={(e) => setMealType(e.target.value as MealType)}>
              {MEAL_TYPES.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="text-muted">Stil</span>
            <select className="input mt-1" value={style} onChange={(e) => setStyle(e.target.value as Style)}>
              {STYLES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={onlyStock} onChange={(e) => setOnlyStock(e.target.checked)} />
            <span>Nur Zutaten aus dem Vorrat</span>
          </label>
          <p className="mt-1 text-xs text-muted">
            „Vorrat" = was du zu Hause hast. Im Tab „Zutaten" bei einer Zutat auf „Vorrat" tippen, um sie zu
            markieren. Aktiv schlägt der Generator nur aus diesen Zutaten vor.{' '}
            <span className={stockCount === 0 ? 'text-red-500' : ''}>{stockCount} markiert</span>.
          </p>
        </div>

        {!recipe ? (
          <div className="card p-6 text-center text-sm text-muted">
            {ingredients.length === 0
              ? 'Lege zuerst Zutaten an (Tab „Zutaten").'
              : 'Keine passenden Zutaten für diese Auswahl — Filter lockern oder neu würfeln.'}
          </div>
        ) : (
          <div className="card p-5">
            <h3 className="text-xl">{recipe.title}</h3>
            <p className="mt-0.5 text-xs text-muted tabular-nums">
              {Math.round(recipe.nutrition.kcal)} kcal · P {Math.round(recipe.nutrition.protein)} · K{' '}
              {Math.round(recipe.nutrition.carbs)} · F {Math.round(recipe.nutrition.fat)}
            </p>
            <ul className="mt-3 list-inside list-disc text-sm">
              {recipe.items.map((it, i) => (
                <li key={i}>
                  {it.grams} g {it.ingredient.name}
                </li>
              ))}
            </ul>
            <ol className="mt-3 list-inside list-decimal space-y-1 text-sm text-muted">
              {recipe.steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          </div>
        )}

        <div className="flex flex-wrap justify-between gap-2">
          <button className="btn-ghost" onClick={() => setNonce((n) => n + 1)} disabled={!recipe}>
            <Dice5 className="h-4 w-4" /> Neu würfeln
          </button>
          <div className="flex gap-2">
            <button className="btn-ghost" disabled={!recipe} onClick={() => recipe && onLogMeal(recipe)}>
              <UtensilsCrossed className="h-4 w-4" /> Heute loggen
            </button>
            <button className="btn-primary" disabled={!recipe} onClick={() => recipe && onSaveRecipe(recipe)}>
              <Save className="h-4 w-4" /> Als Rezept
            </button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
