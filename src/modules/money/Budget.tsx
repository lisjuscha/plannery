import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Wallet } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { Bar } from '@/components/ui/Ring'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { eur, monthKey } from '@/lib/date'
import { expensesByCategory } from './compute'
import { EXPENSE_CATEGORIES, type Budget, type Tx } from './types'

export function BudgetTab() {
  const budgets = useRepo<Budget>('budgets')
  const tx = useRepo<Tx>('moneyTx')
  const [editing, setEditing] = useState<Budget | null>(null)
  const [creating, setCreating] = useState(false)

  const spent = useMemo(() => {
    const m = new Map<string, number>()
    for (const e of expensesByCategory(tx.items, monthKey())) m.set(e.category, e.amount)
    return m
  }, [tx.items])

  const close = () => {
    setCreating(false)
    setEditing(null)
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button className="btn-primary" onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" /> Budget
        </button>
      </div>

      {!budgets.loading && budgets.items.length === 0 && (
        <EmptyState
          icon={<Wallet className="h-8 w-8" />}
          title="Noch keine Budgets"
          hint="Setze Monatslimits pro Kategorie und sieh, wie viel noch übrig ist."
        />
      )}

      <div className="space-y-4">
        {budgets.items.map((b) => {
          const used = spent.get(b.category) ?? 0
          const left = b.monthlyLimit - used
          return (
            <div key={b.id} className="card p-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-medium">{b.category}</span>
                <div className="flex items-center gap-2">
                  <span className={`text-sm tabular-nums ${left < 0 ? 'text-red-500' : 'text-muted'}`}>
                    {left < 0 ? `${eur(-left)} drüber` : `${eur(left)} übrig`}
                  </span>
                  <button className="btn-ghost !px-2" aria-label="Bearbeiten" onClick={() => setEditing(b)}>
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    className="btn-ghost !px-2 text-muted hover:text-red-500"
                    aria-label="Löschen"
                    onClick={() => budgets.remove(b.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <Bar label={eur(used)} value={used} max={b.monthlyLimit} unit="€" />
            </div>
          )
        })}
      </div>

      <Modal open={creating || !!editing} onClose={close} title={editing ? 'Budget bearbeiten' : 'Neues Budget'}>
        <BudgetForm
          key={editing?.id ?? 'new'}
          budget={editing}
          usedCategories={budgets.items.map((b) => b.category)}
          onCancel={close}
          onSave={async (data) => {
            try {
              if (editing) await budgets.update(editing.id, data)
              else await budgets.add(data)
              toast('Budget gespeichert')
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

type BudgetData = Omit<Budget, 'id' | 'createdAt' | 'updatedAt'>

function BudgetForm({
  budget,
  usedCategories,
  onSave,
  onCancel,
}: {
  budget: Budget | null
  usedCategories: string[]
  onSave: (d: BudgetData) => void
  onCancel: () => void
}) {
  const available = EXPENSE_CATEGORIES.filter((c) => c === budget?.category || !usedCategories.includes(c))
  const [category, setCategory] = useState(budget?.category ?? available[0] ?? EXPENSE_CATEGORIES[0])
  const [limit, setLimit] = useState(budget?.monthlyLimit?.toString() ?? '')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const l = Number(limit)
    if (!l || l <= 0) return
    onSave({ category, monthlyLimit: l })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block text-sm">
        <span className="text-muted">Kategorie</span>
        <select className="input mt-1" value={category} onChange={(e) => setCategory(e.target.value)} disabled={!!budget}>
          {available.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        <span className="text-muted">Monatslimit (€)</span>
        <input type="number" step="1" min="0" className="input mt-1" value={limit} onChange={(e) => setLimit(e.target.value)} autoFocus />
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
