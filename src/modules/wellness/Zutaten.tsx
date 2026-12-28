import { useState } from 'react'
import { orderBy } from 'firebase/firestore'
import { Plus, Pencil, Trash2, Star, Carrot, Sparkles } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/cn'
import type { Ingredient, IngredientCategory } from './types'
import { CATEGORIES, SEED_INGREDIENTS } from './ingredients'

export function Zutaten() {
  const { items, loading, add, update, remove } = useRepo<Ingredient>('ingredients', [orderBy('name', 'asc')])
  const [editing, setEditing] = useState<Ingredient | null>(null)
  const [creating, setCreating] = useState(false)
  const [seeding, setSeeding] = useState(false)

  async function loadStarter() {
    setSeeding(true)
    try {
      for (const s of SEED_INGREDIENTS) await add(s)
      toast(`${SEED_INGREDIENTS.length} Zutaten geladen`)
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Fehler beim Laden', 'error')
    } finally {
      setSeeding(false)
    }
  }

  const byCat = (c: IngredientCategory) => items.filter((i) => i.category === c)
  const close = () => {
    setCreating(false)
    setEditing(null)
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button className="btn-primary" onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" /> Zutat
        </button>
      </div>

      {!loading && items.length === 0 && (
        <EmptyState
          icon={<Carrot className="h-8 w-8" />}
          title="Noch keine Zutaten"
          hint="Lade einen Grundstock gängiger Zutaten – Basis für Mahlzeiten und Rezeptvorschläge."
        />
      )}
      {!loading && items.length === 0 && (
        <div className="mt-3 flex justify-center">
          <button className="btn-primary" onClick={loadStarter} disabled={seeding}>
            <Sparkles className="h-4 w-4" /> {seeding ? 'Lädt…' : 'Starter-Zutaten laden'}
          </button>
        </div>
      )}

      <div className="space-y-6">
        {CATEGORIES.map((cat) => {
          const list = byCat(cat)
          if (list.length === 0) return null
          return (
            <div key={cat}>
              <h3 className="mb-2 px-1 text-sm font-medium text-muted">{cat}</h3>
              <ul className="card divide-y divide-line">
                {list.map((i) => (
                  <li key={i.id} className="flex items-center gap-3 px-4 py-3">
                    <button
                      onClick={() => update(i.id, { favorite: !i.favorite })}
                      aria-label="Favorit"
                      className={cn('shrink-0', i.favorite ? 'text-amber-400' : 'text-line hover:text-muted')}
                    >
                      <Star className="h-4 w-4" fill={i.favorite ? 'currentColor' : 'none'} />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="truncate">{i.name}</p>
                      <p className="text-xs text-muted tabular-nums">
                        {i.per100.kcal} kcal · P {i.per100.protein} · K {i.per100.carbs} · F {i.per100.fat} / 100 g
                      </p>
                    </div>
                    <button
                      onClick={() => update(i.id, { inStock: !i.inStock })}
                      className={cn(
                        'shrink-0 rounded-full px-2 py-0.5 text-xs',
                        i.inStock ? 'bg-accent-soft text-ink' : 'text-muted hover:bg-accent-soft/50',
                      )}
                    >
                      Vorrat
                    </button>
                    <button className="btn-ghost !px-2" aria-label="Bearbeiten" onClick={() => setEditing(i)}>
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      className="btn-ghost !px-2 text-muted hover:text-red-500"
                      aria-label="Löschen"
                      onClick={() => remove(i.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>

      <Modal open={creating || !!editing} onClose={close} title={editing ? 'Zutat bearbeiten' : 'Neue Zutat'}>
        <IngredientForm
          key={editing?.id ?? 'new'}
          ingredient={editing}
          onCancel={close}
          onSave={async (data) => {
            try {
              if (editing) await update(editing.id, data)
              else await add(data)
              toast(editing ? 'Zutat aktualisiert' : 'Zutat gespeichert')
              close()
            } catch (e) {
              toast(e instanceof Error ? e.message : 'Speichern fehlgeschlagen', 'error')
            }
          }}
        />
      </Modal>
    </div>
  )
}

type IngredientData = Omit<Ingredient, 'id' | 'createdAt' | 'updatedAt'>

function IngredientForm({
  ingredient,
  onSave,
  onCancel,
}: {
  ingredient: Ingredient | null
  onSave: (d: IngredientData) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(ingredient?.name ?? '')
  const [category, setCategory] = useState<IngredientCategory>(ingredient?.category ?? 'Protein')
  const [kcal, setKcal] = useState(ingredient?.per100.kcal.toString() ?? '')
  const [protein, setProtein] = useState(ingredient?.per100.protein.toString() ?? '')
  const [carbs, setCarbs] = useState(ingredient?.per100.carbs.toString() ?? '')
  const [fat, setFat] = useState(ingredient?.per100.fat.toString() ?? '')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    onSave({
      name: name.trim(),
      category,
      per100: {
        kcal: Number(kcal) || 0,
        protein: Number(protein) || 0,
        carbs: Number(carbs) || 0,
        fat: Number(fat) || 0,
      },
      favorite: ingredient?.favorite ?? false,
      inStock: ingredient?.inStock ?? false,
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block text-sm">
        <span className="text-muted">Name</span>
        <input className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
      </label>
      <label className="block text-sm">
        <span className="text-muted">Kategorie</span>
        <select className="input mt-1" value={category} onChange={(e) => setCategory(e.target.value as IngredientCategory)}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>
      <p className="pt-1 text-sm text-muted">Nährwerte je 100 g</p>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm">
          <span className="text-muted">kcal</span>
          <input type="number" min="0" className="input mt-1" value={kcal} onChange={(e) => setKcal(e.target.value)} />
        </label>
        <label className="block text-sm">
          <span className="text-muted">Protein (g)</span>
          <input type="number" min="0" className="input mt-1" value={protein} onChange={(e) => setProtein(e.target.value)} />
        </label>
        <label className="block text-sm">
          <span className="text-muted">Kohlenhydrate (g)</span>
          <input type="number" min="0" className="input mt-1" value={carbs} onChange={(e) => setCarbs(e.target.value)} />
        </label>
        <label className="block text-sm">
          <span className="text-muted">Fett (g)</span>
          <input type="number" min="0" className="input mt-1" value={fat} onChange={(e) => setFat(e.target.value)} />
        </label>
      </div>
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
