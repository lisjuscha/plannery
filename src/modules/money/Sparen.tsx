import { useState } from 'react'
import { Plus, Pencil, Trash2, PiggyBank, Target } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { Bar } from '@/components/ui/Ring'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { eur, formatLong } from '@/lib/date'
import type { SavingsGoal } from './types'

export function Sparen() {
  const { items, loading, add, update, remove } = useRepo<SavingsGoal>('savingsGoals')
  const [editing, setEditing] = useState<SavingsGoal | null>(null)
  const [creating, setCreating] = useState(false)
  const [deposit, setDeposit] = useState<SavingsGoal | null>(null)

  const close = () => {
    setCreating(false)
    setEditing(null)
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button className="btn-primary" onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" /> Sparziel
        </button>
      </div>

      {!loading && items.length === 0 && (
        <EmptyState
          icon={<PiggyBank className="h-8 w-8" />}
          title="Noch keine Sparziele"
          hint="Lege ein Ziel an (z.B. Urlaub) und verfolge deinen Fortschritt."
        />
      )}

      <div className="space-y-4">
        {items.map((g) => {
          const pct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0
          const done = g.saved >= g.target && g.target > 0
          return (
            <div key={g.id} className="card p-5">
              <div className="mb-2 flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg">{g.title}</h3>
                  <p className="text-xs text-muted">
                    {eur(g.saved)} von {eur(g.target)} · {pct}%
                    {g.deadline && ` · bis ${formatLong(g.deadline)}`}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button className="btn-ghost !px-2" aria-label="Bearbeiten" onClick={() => setEditing(g)}>
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    className="btn-ghost !px-2 text-muted hover:text-red-500"
                    aria-label="Löschen"
                    onClick={() => remove(g.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <Bar label={done ? 'Ziel erreicht' : `${pct}%`} value={g.saved} max={g.target} unit="€" />
              <button className="btn-ghost mt-3 !px-3" onClick={() => setDeposit(g)}>
                <Target className="h-4 w-4" /> Einzahlen
              </button>
            </div>
          )
        })}
      </div>

      <Modal open={creating || !!editing} onClose={close} title={editing ? 'Sparziel bearbeiten' : 'Neues Sparziel'}>
        <GoalForm
          key={editing?.id ?? 'new'}
          goal={editing}
          onCancel={close}
          onSave={async (data) => {
            try {
              if (editing) await update(editing.id, data)
              else await add(data)
              toast('Sparziel gespeichert')
              close()
            } catch (e) {
              toast(e instanceof Error ? e.message : 'Speichern fehlgeschlagen', 'error')
            }
          }}
        />
      </Modal>

      <Modal open={!!deposit} onClose={() => setDeposit(null)} title={`Einzahlen – ${deposit?.title ?? ''}`}>
        {deposit && (
          <DepositForm
            onCancel={() => setDeposit(null)}
            onSave={async (amount) => {
              try {
                await update(deposit.id, { saved: Math.max(0, deposit.saved + amount) })
                toast(amount >= 0 ? 'Eingezahlt' : 'Abgebucht')
                setDeposit(null)
              } catch (e) {
                toast(e instanceof Error ? e.message : 'Fehler', 'error')
              }
            }}
          />
        )}
      </Modal>
    </div>
  )
}

type GoalData = Omit<SavingsGoal, 'id' | 'createdAt' | 'updatedAt'>

function GoalForm({
  goal,
  onSave,
  onCancel,
}: {
  goal: SavingsGoal | null
  onSave: (d: GoalData) => void
  onCancel: () => void
}) {
  const [title, setTitle] = useState(goal?.title ?? '')
  const [target, setTarget] = useState(goal?.target?.toString() ?? '')
  const [saved, setSaved] = useState(goal?.saved?.toString() ?? '0')
  const [deadline, setDeadline] = useState(goal?.deadline ?? '')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const t = Number(target)
    if (!title.trim() || !t) return
    onSave({
      title: title.trim(),
      target: t,
      saved: Number(saved) || 0,
      deadline: deadline || undefined,
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block text-sm">
        <span className="text-muted">Titel</span>
        <input className="input mt-1" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus placeholder="z.B. Urlaub" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm">
          <span className="text-muted">Zielbetrag (€)</span>
          <input type="number" step="1" min="0" className="input mt-1" value={target} onChange={(e) => setTarget(e.target.value)} />
        </label>
        <label className="block text-sm">
          <span className="text-muted">bereits gespart (€)</span>
          <input type="number" step="1" min="0" className="input mt-1" value={saved} onChange={(e) => setSaved(e.target.value)} />
        </label>
      </div>
      <label className="block text-sm">
        <span className="text-muted">Zieldatum (optional)</span>
        <input type="date" className="input mt-1" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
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

function DepositForm({ onSave, onCancel }: { onSave: (amount: number) => void; onCancel: () => void }) {
  const [amount, setAmount] = useState('')

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const a = Number(amount)
        if (a) onSave(a)
      }}
      className="space-y-3"
    >
      <label className="block text-sm">
        <span className="text-muted">Betrag (€) — negativ für Abbuchung</span>
        <input type="number" step="0.01" className="input mt-1" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
      </label>
      <div className="flex justify-end gap-2 pt-1">
        <button type="button" className="btn-ghost" onClick={onCancel}>
          Abbrechen
        </button>
        <button type="submit" className="btn-primary">
          Übernehmen
        </button>
      </div>
    </form>
  )
}
