import { useState } from 'react'
import { Plus, Trash2, Check, ShoppingBasket } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import type { ShoppingItem } from './types'

export function Einkauf() {
  const { items, loading, add, update, remove } = useRepo<ShoppingItem>('shoppingItems')
  const [name, setName] = useState('')
  const [qty, setQty] = useState('')

  async function onAdd(e: React.FormEvent) {
    e.preventDefault()
    const n = name.trim()
    if (!n) return
    try {
      await add({ name: n, qty: qty.trim() || undefined, checked: false } as Omit<ShoppingItem, 'id' | 'createdAt' | 'updatedAt'>)
      setName('')
      setQty('')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Hinzufügen fehlgeschlagen', 'error')
    }
  }

  const open = items.filter((i) => !i.checked)
  const done = items.filter((i) => i.checked)
  const checkedCount = done.length

  return (
    <div>
      <form onSubmit={onAdd} className="mb-4 flex gap-2">
        <input
          className="input flex-1"
          placeholder="Was brauchst du?"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="input w-20"
          placeholder="Menge"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
        />
        <button type="submit" className="btn-primary !px-3" aria-label="Hinzufügen">
          <Plus className="h-5 w-5" />
        </button>
      </form>

      {!loading && items.length === 0 && (
        <EmptyState
          icon={<ShoppingBasket className="h-8 w-8" />}
          title="Einkaufsliste ist leer"
          hint="Füge Dinge hinzu oder übernimm Zutaten aus einem Rezept."
        />
      )}

      {open.length > 0 && (
        <ul className="card divide-y divide-line">
          {open.map((it) => (
            <Row key={it.id} item={it} onToggle={() => update(it.id, { checked: true })} onDelete={() => remove(it.id)} />
          ))}
        </ul>
      )}

      {done.length > 0 && (
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-sm text-muted">Erledigt ({checkedCount})</span>
            <button
              className="text-sm text-accent hover:underline"
              onClick={() => done.forEach((d) => remove(d.id))}
            >
              Erledigte löschen
            </button>
          </div>
          <ul className="card divide-y divide-line opacity-70">
            {done.map((it) => (
              <Row key={it.id} item={it} done onToggle={() => update(it.id, { checked: false })} onDelete={() => remove(it.id)} />
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function Row({
  item,
  done,
  onToggle,
  onDelete,
}: {
  item: ShoppingItem
  done?: boolean
  onToggle: () => void
  onDelete: () => void
}) {
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <button
        onClick={onToggle}
        aria-label={done ? 'Wieder offen' : 'Abhaken'}
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
          done ? 'border-accent bg-accent text-white' : 'border-line'
        }`}
      >
        {done && <Check className="h-4 w-4" />}
      </button>
      <div className="min-w-0 flex-1">
        <p className={`truncate ${done ? 'line-through' : ''}`}>
          {item.name} {item.qty && <span className="text-muted">· {item.qty}</span>}
        </p>
        {item.fromRecipe && <p className="truncate text-xs text-muted">aus: {item.fromRecipe}</p>}
      </div>
      <button onClick={onDelete} className="text-muted hover:text-red-500" aria-label="Löschen">
        <Trash2 className="h-4 w-4" />
      </button>
    </li>
  )
}
