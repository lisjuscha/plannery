import { useState } from 'react'
import { Plus, Pencil, Trash2, PiggyBank, Target } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { Bar } from '@/components/ui/Ring'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { useT } from '@/i18n'
import { eur, formatLong } from '@/lib/date'
import type { SavingsGoal } from './types'

export function Sparen() {
  const t = useT()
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
          <Plus className="h-4 w-4" /> {t('Sparziel', 'Savings goal')}
        </button>
      </div>

      {!loading && items.length === 0 && (
        <EmptyState
          icon={<PiggyBank className="h-8 w-8" />}
          title={t('Noch keine Sparziele', 'No savings goals yet')}
          hint={t('Lege ein Ziel an (z.B. Urlaub) und verfolge deinen Fortschritt.', 'Set a goal (e.g. holiday) and track your progress.')}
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
                    {t(`${eur(g.saved)} von ${eur(g.target)}`, `${eur(g.saved)} of ${eur(g.target)}`)} · {pct}%
                    {g.deadline && t(` · bis ${formatLong(g.deadline)}`, ` · by ${formatLong(g.deadline)}`)}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button className="btn-ghost !px-2" aria-label={t('Bearbeiten', 'Edit')} onClick={() => setEditing(g)}>
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    className="btn-ghost !px-2 text-muted hover:text-red-500"
                    aria-label={t('Löschen', 'Delete')}
                    onClick={() => remove(g.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <Bar label={done ? t('Ziel erreicht', 'Goal reached') : `${pct}%`} value={g.saved} max={g.target} unit="€" />
              <button className="btn-ghost mt-3 !px-3" onClick={() => setDeposit(g)}>
                <Target className="h-4 w-4" /> {t('Einzahlen', 'Deposit')}
              </button>
            </div>
          )
        })}
      </div>

      <Modal open={creating || !!editing} onClose={close} title={editing ? t('Sparziel bearbeiten', 'Edit savings goal') : t('Neues Sparziel', 'New savings goal')}>
        <GoalForm
          key={editing?.id ?? 'new'}
          goal={editing}
          onCancel={close}
          onSave={async (data) => {
            try {
              if (editing) await update(editing.id, data)
              else await add(data)
              toast(t('Sparziel gespeichert', 'Savings goal saved'))
              close()
            } catch (e) {
              toast(e instanceof Error ? e.message : t('Speichern fehlgeschlagen', 'Save failed'), 'error')
            }
          }}
        />
      </Modal>

      <Modal open={!!deposit} onClose={() => setDeposit(null)} title={t(`Einzahlen – ${deposit?.title ?? ''}`, `Deposit – ${deposit?.title ?? ''}`)}>
        {deposit && (
          <DepositForm
            onCancel={() => setDeposit(null)}
            onSave={async (amount) => {
              try {
                await update(deposit.id, { saved: Math.max(0, deposit.saved + amount) })
                toast(amount >= 0 ? t('Eingezahlt', 'Deposited') : t('Abgebucht', 'Withdrawn'))
                setDeposit(null)
              } catch (e) {
                toast(e instanceof Error ? e.message : t('Fehler', 'Error'), 'error')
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
  const t = useT()
  const [title, setTitle] = useState(goal?.title ?? '')
  const [target, setTarget] = useState(goal?.target?.toString() ?? '')
  const [saved, setSaved] = useState(goal?.saved?.toString() ?? '0')
  const [deadline, setDeadline] = useState(goal?.deadline ?? '')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const tgt = Number(target)
    if (!title.trim() || !tgt) return
    onSave({
      title: title.trim(),
      target: tgt,
      saved: Number(saved) || 0,
      deadline: deadline || undefined,
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block text-sm">
        <span className="text-muted">{t('Titel', 'Title')}</span>
        <input className="input mt-1" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus placeholder={t('z.B. Urlaub', 'e.g. holiday')} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm">
          <span className="text-muted">{t('Zielbetrag (€)', 'Target amount (€)')}</span>
          <input type="number" step="1" min="0" className="input mt-1" value={target} onChange={(e) => setTarget(e.target.value)} />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t('bereits gespart (€)', 'already saved (€)')}</span>
          <input type="number" step="1" min="0" className="input mt-1" value={saved} onChange={(e) => setSaved(e.target.value)} />
        </label>
      </div>
      <label className="block text-sm">
        <span className="text-muted">{t('Zieldatum (optional)', 'Target date (optional)')}</span>
        <input type="date" className="input mt-1" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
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

function DepositForm({ onSave, onCancel }: { onSave: (amount: number) => void; onCancel: () => void }) {
  const t = useT()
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
        <span className="text-muted">{t('Betrag (€) — negativ für Abbuchung', 'Amount (€) — negative to withdraw')}</span>
        <input type="number" step="0.01" className="input mt-1" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
      </label>
      <div className="flex justify-end gap-2 pt-1">
        <button type="button" className="btn-ghost" onClick={onCancel}>
          {t('Abbrechen', 'Cancel')}
        </button>
        <button type="submit" className="btn-primary">
          {t('Übernehmen', 'Apply')}
        </button>
      </div>
    </form>
  )
}
