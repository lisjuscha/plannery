import { useState } from 'react'
import { Plus, Pencil, Trash2, ShoppingBasket, UtensilsCrossed, Sparkles } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { todayKey } from '@/lib/date'
import { useT } from '@/i18n'
import { RezeptGenerator } from './RezeptGenerator'
import type { GenRecipe } from './generator'
import type { Recipe, ShoppingItem, Meal, Ingredient } from './types'

const lines = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean)

export function Rezepte() {
  const t = useT()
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
      toast(t('Rezept gespeichert', 'Recipe saved'))
      setGenOpen(false)
    } catch (e) {
      toast(e instanceof Error ? e.message : t('Speichern fehlgeschlagen', 'Could not save'), 'error')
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
      toast(t('Als Mahlzeit geloggt', 'Logged as meal'))
      setGenOpen(false)
    } catch (e) {
      toast(e instanceof Error ? e.message : t('Loggen fehlgeschlagen', 'Could not log'), 'error')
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
      toast(t(`${r.ingredients.length} Zutaten in die Einkaufsliste`, `${r.ingredients.length} ingredients added to the shopping list`))
      setTimeout(() => setAdded(null), 2000)
    } catch (e) {
      toast(e instanceof Error ? e.message : t('Fehler beim Hinzufügen', 'Could not add'), 'error')
    }
  }

  return (
    <div>
      <div className="mb-4 flex justify-end gap-2">
        <button className="btn-ghost" onClick={() => setGenOpen(true)}>
          <Sparkles className="h-4 w-4" /> {t('Vorschlag', 'Suggestion')}
        </button>
        <button className="btn-primary" onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" /> {t('Rezept', 'Recipe')}
        </button>
      </div>

      {!recipes.loading && recipes.items.length === 0 && (
        <EmptyState
          icon={<UtensilsCrossed className="h-8 w-8" />}
          title={t('Noch keine Rezepte', 'No recipes yet')}
          hint={t('Sammle deine Lieblingsrezepte und übernimm die Zutaten mit einem Klick in die Einkaufsliste.', 'Collect your favorite recipes and add their ingredients to the shopping list with one click.')}
        />
      )}

      <div className="space-y-4">
        {recipes.items.map((r) => (
          <article key={r.id} className="card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-xl">{r.title}</h3>
                <p className="text-xs text-muted">
                  {r.servings ? t(`${r.servings} Portionen · `, `${r.servings} servings · `) : ''}
                  {t(`${r.ingredients.length} Zutaten`, `${r.ingredients.length} ingredients`)}
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <button className="btn-ghost !px-2" aria-label={t('Bearbeiten', 'Edit')} onClick={() => setEditing(r)}>
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  className="btn-ghost !px-2 text-muted hover:text-red-500"
                  aria-label={t('Löschen', 'Delete')}
                  onClick={() => recipes.remove(r.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {r.tags && r.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {r.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-accent-soft px-2 py-0.5 text-xs">
                    {tag}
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
              {added === r.id ? t('Hinzugefügt ✓', 'Added ✓') : t('Zutaten in Einkaufsliste', 'Ingredients to shopping list')}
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
            toast(editing ? t('Rezept aktualisiert', 'Recipe updated') : t('Rezept gespeichert', 'Recipe saved'))
            setCreating(false)
            setEditing(null)
          } catch (e) {
            toast(e instanceof Error ? e.message : t('Speichern fehlgeschlagen', 'Could not save'), 'error')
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
  const t = useT()
  // key forces fresh fields per opened recipe
  return (
    <Modal open={open} onClose={onClose} title={recipe ? t('Rezept bearbeiten', 'Edit recipe') : t('Neues Rezept', 'New recipe')}>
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
  const t = useT()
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
        <span className="text-muted">{t('Titel', 'Title')}</span>
        <input className="input mt-1" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
      </label>
      <label className="block text-sm">
        <span className="text-muted">{t('Portionen (optional)', 'Servings (optional)')}</span>
        <input
          type="number"
          min="1"
          className="input mt-1"
          value={servings}
          onChange={(e) => setServings(e.target.value)}
        />
      </label>
      <label className="block text-sm">
        <span className="text-muted">{t('Zutaten — eine pro Zeile', 'Ingredients — one per line')}</span>
        <textarea
          className="input mt-1 min-h-24"
          value={ingredients}
          onChange={(e) => setIngredients(e.target.value)}
          placeholder={t('200 g Mehl\n2 Eier\n…', '200 g flour\n2 eggs\n…')}
        />
      </label>
      <label className="block text-sm">
        <span className="text-muted">{t('Zubereitung (optional)', 'Preparation (optional)')}</span>
        <textarea className="input mt-1 min-h-24" value={steps} onChange={(e) => setSteps(e.target.value)} />
      </label>
      <label className="block text-sm">
        <span className="text-muted">{t('Tags (Komma-getrennt)', 'Tags (comma-separated)')}</span>
        <input
          className="input mt-1"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder={t('vegetarisch, schnell', 'vegetarian, quick')}
        />
      </label>
      <div className="flex justify-end gap-2 pt-1">
        <button type="button" className="btn-ghost" onClick={onCancel}>
          {t('Abbrechen', 'Cancel')}
        </button>
        <button type="submit" className="btn-primary">
          {t('Speichern', 'Save')}
        </button>
      </div>
    </form>
  )
}
