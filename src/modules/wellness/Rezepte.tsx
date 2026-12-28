import { useState } from 'react'
import { Plus, Pencil, Trash2, ShoppingBasket, UtensilsCrossed, Sparkles } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { todayKey } from '@/lib/date'
import { RezeptGenerator } from './RezeptGenerator'
import type { GenRecipe } from './generator'
import type { Recipe, ShoppingItem, Meal, Ingredient } from './types'

const lines = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean)

export function Rezepte() {
  const recipes = useRepo<Recipe>('recipes')
  const shopping = useRepo<ShoppingItem>('shoppingItems')
  const ingredients = useRepo<Ingredient>('ingredients')
  const meals = useRepo<Meal>('meals')
  const [editing, setEditing] = useState<Recipe | null>(null)
  const [creating, setCreating] = useState(false)
  const [genOpen, setGenOpen] = useState(false)
  const [added, setAdded] = useState<string | null>(null)

  async function saveGenerated(r: GenRecipe) {
    try {
      await recipes.add({
        title: r.title,
        servings: 1,
        ingredients: r.items.map((it) => `${it.grams} g ${it.ingredient.name}`),
        steps: r.steps.join('\n'),
        tags: [r.style, r.mealType],
      } as Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>)
      toast('Rezept gespeichert')
      setGenOpen(false)
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Speichern fehlgeschlagen', 'error')
    }
  }

  async function logGenerated(r: GenRecipe) {
    try {
      await meals.add({
        date: todayKey(),
        name: r.title,
        kcal: Math.round(r.nutrition.kcal),
        protein: Math.round(r.nutrition.protein),
        carbs: Math.round(r.nutrition.carbs),
        fat: Math.round(r.nutrition.fat),
      } as Omit<Meal, 'id' | 'createdAt' | 'updatedAt'>)
      toast('Als Mahlzeit geloggt')
      setGenOpen(false)
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Loggen fehlgeschlagen', 'error')
    }
  }

  async function addToShopping(r: Recipe) {
    try {
      for (const ing of r.ingredients) {
        await shopping.add({ name: ing, checked: false, fromRecipe: r.title } as Omit<
          ShoppingItem,
          'id' | 'createdAt' | 'updatedAt'
        >)
      }
      setAdded(r.id)
      toast(`${r.ingredients.length} Zutaten in die Einkaufsliste`)
      setTimeout(() => setAdded(null), 2000)
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Fehler beim Hinzufügen', 'error')
    }
  }

  return (
    <div>
      <div className="mb-4 flex justify-end gap-2">
        <button className="btn-ghost" onClick={() => setGenOpen(true)}>
          <Sparkles className="h-4 w-4" /> Vorschlag
        </button>
        <button className="btn-primary" onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" /> Rezept
        </button>
      </div>

      {!recipes.loading && recipes.items.length === 0 && (
        <EmptyState
          icon={<UtensilsCrossed className="h-8 w-8" />}
          title="Noch keine Rezepte"
          hint="Sammle deine Lieblingsrezepte und übernimm die Zutaten mit einem Klick in die Einkaufsliste."
        />
      )}

      <div className="space-y-4">
        {recipes.items.map((r) => (
          <article key={r.id} className="card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-xl">{r.title}</h3>
                <p className="text-xs text-muted">
                  {r.servings ? `${r.servings} Portionen · ` : ''}
                  {r.ingredients.length} Zutaten
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <button className="btn-ghost !px-2" aria-label="Bearbeiten" onClick={() => setEditing(r)}>
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  className="btn-ghost !px-2 text-muted hover:text-red-500"
                  aria-label="Löschen"
                  onClick={() => recipes.remove(r.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {r.tags && r.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {r.tags.map((t) => (
                  <span key={t} className="rounded-full bg-accent-soft px-2 py-0.5 text-xs">
                    {t}
                  </span>
                ))}
              </div>
            )}

            {r.ingredients.length > 0 && (
              <ul className="mt-3 list-inside list-disc text-sm text-ink/90">
                {r.ingredients.map((ing, i) => (
                  <li key={i}>{ing}</li>
                ))}
              </ul>
            )}

            {r.steps && <p className="mt-3 whitespace-pre-wrap text-sm text-muted">{r.steps}</p>}

            <button
              className="btn-ghost mt-3 !px-3"
              onClick={() => addToShopping(r)}
              disabled={r.ingredients.length === 0}
            >
              <ShoppingBasket className="h-4 w-4" />
              {added === r.id ? 'Hinzugefügt ✓' : 'Zutaten in Einkaufsliste'}
            </button>
          </article>
        ))}
      </div>

      <RecipeModal
        open={creating || !!editing}
        recipe={editing}
        onClose={() => {
          setCreating(false)
          setEditing(null)
        }}
        onSave={async (data) => {
          try {
            if (editing) await recipes.update(editing.id, data)
            else await recipes.add(data)
            toast(editing ? 'Rezept aktualisiert' : 'Rezept gespeichert')
            setCreating(false)
            setEditing(null)
          } catch (e) {
            toast(e instanceof Error ? e.message : 'Speichern fehlgeschlagen', 'error')
          }
        }}
      />

      <RezeptGenerator
        open={genOpen}
        onClose={() => setGenOpen(false)}
        ingredients={ingredients.items}
        onSaveRecipe={saveGenerated}
        onLogMeal={logGenerated}
      />
    </div>
  )
}

type RecipeData = Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>

function RecipeModal({
  open,
  recipe,
  onClose,
  onSave,
}: {
  open: boolean
  recipe: Recipe | null
  onClose: () => void
  onSave: (data: RecipeData) => void
}) {
  // key erzwingt frische Felder pro geöffnetem Rezept
  return (
    <Modal open={open} onClose={onClose} title={recipe ? 'Rezept bearbeiten' : 'Neues Rezept'}>
      <RecipeForm key={recipe?.id ?? 'new'} recipe={recipe} onSave={onSave} onCancel={onClose} />
    </Modal>
  )
}

function RecipeForm({
  recipe,
  onSave,
  onCancel,
}: {
  recipe: Recipe | null
  onSave: (data: RecipeData) => void
  onCancel: () => void
}) {
  const [title, setTitle] = useState(recipe?.title ?? '')
  const [servings, setServings] = useState(recipe?.servings?.toString() ?? '')
  const [ingredients, setIngredients] = useState((recipe?.ingredients ?? []).join('\n'))
  const [steps, setSteps] = useState(recipe?.steps ?? '')
  const [tags, setTags] = useState((recipe?.tags ?? []).join(', '))

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    onSave({
      title: title.trim(),
      servings: servings ? Number(servings) : undefined,
      ingredients: lines(ingredients),
      steps: steps.trim() || undefined,
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block text-sm">
        <span className="text-muted">Titel</span>
        <input className="input mt-1" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
      </label>
      <label className="block text-sm">
        <span className="text-muted">Portionen (optional)</span>
        <input
          type="number"
          min="1"
          className="input mt-1"
          value={servings}
          onChange={(e) => setServings(e.target.value)}
        />
      </label>
      <label className="block text-sm">
        <span className="text-muted">Zutaten — eine pro Zeile</span>
        <textarea
          className="input mt-1 min-h-24"
          value={ingredients}
          onChange={(e) => setIngredients(e.target.value)}
          placeholder={'200 g Mehl\n2 Eier\n…'}
        />
      </label>
      <label className="block text-sm">
        <span className="text-muted">Zubereitung (optional)</span>
        <textarea className="input mt-1 min-h-24" value={steps} onChange={(e) => setSteps(e.target.value)} />
      </label>
      <label className="block text-sm">
        <span className="text-muted">Tags (Komma-getrennt)</span>
        <input
          className="input mt-1"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="vegetarisch, schnell"
        />
      </label>
      <div className="flex justify-end gap-2 pt-1">
        <button type="button" className="btn-ghost" onClick={onCancel}>
          Abbrechen
        </button>
        <button type="submit" className="btn-primary">
          Speichern
        </button>
      </div>
    </form>
  )
}
