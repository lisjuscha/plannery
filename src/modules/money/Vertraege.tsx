import { useState } from 'react'
import { Plus, Pencil, Trash2, FileText, AlertTriangle } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/cn'
import { eur } from '@/lib/date'
import { cancelDeadline } from './compute'
import { CONTRACT_CATEGORIES, INTERVALS, type Contract, type Interval } from './types'

export function Vertraege() {
  const { items, loading, add, update, remove } = useRepo<Contract>('contracts')
  const [editing, setEditing] = useState<Contract | null>(null)
  const [creating, setCreating] = useState(false)

  const sorted = [...items].sort((a, b) => Number(a.cancelled) - Number(b.cancelled))
  const monthlySum = items
    .filter((c) => !c.cancelled && c.interval === 'monatlich')
    .reduce((s, c) => s + c.amount, 0)

  const close = () => {
    setCreating(false)
    setEditing(null)
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm text-muted">
          Monatlich aktiv: <span className="tabular-nums text-ink">{eur(monthlySum)}</span>
        </span>
        <button className="btn-primary" onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" /> Vertrag
        </button>
      </div>

      {!loading && items.length === 0 && (
        <EmptyState
          icon={<FileText className="h-8 w-8" />}
          title="Noch keine Verträge"
          hint="Erfasse Abos & Verträge mit Kündigungsfrist — du wirst rechtzeitig erinnert."
        />
      )}

      <div className="space-y-3">
        {sorted.map((c) => {
          const dl = cancelDeadline(c)
          const soon = dl && dl.daysLeft >= 0 && dl.daysLeft <= 30
          const passed = dl && dl.daysLeft < 0
          return (
            <article key={c.id} className={cn('card p-5', c.cancelled && 'opacity-60')}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-lg">
                    {c.name} {c.cancelled && <span className="text-xs text-muted">· gekündigt</span>}
                  </h3>
                  <p className="text-xs text-muted">
                    {c.category} · {eur(c.amount)} {c.interval}
                    {c.nextPayment && ` · nächste Abbuchung ${c.nextPayment}`}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button className="btn-ghost !px-2" aria-label="Bearbeiten" onClick={() => setEditing(c)}>
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    className="btn-ghost !px-2 text-muted hover:text-red-500"
                    aria-label="Löschen"
                    onClick={() => remove(c.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {dl && !c.cancelled && (
                <div
                  className={cn(
                    'mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-sm',
                    passed ? 'bg-line text-muted' : soon ? 'bg-amber-100 text-amber-900' : 'bg-accent-soft text-ink',
                  )}
                >
                  {(soon || passed) && <AlertTriangle className="h-4 w-4 shrink-0" />}
                  <span>
                    {passed
                      ? `Kündigungsfrist war am ${dl.date}`
                      : `Kündbar bis ${dl.date} — noch ${dl.daysLeft} Tage`}
                  </span>
                </div>
              )}

              <button
                className="mt-3 text-sm text-accent hover:underline"
                onClick={() => update(c.id, { cancelled: !c.cancelled })}
              >
                {c.cancelled ? 'Als aktiv markieren' : 'Als gekündigt markieren'}
              </button>
            </article>
          )
        })}
      </div>

      <Modal open={creating || !!editing} onClose={close} title={editing ? 'Vertrag bearbeiten' : 'Neuer Vertrag'}>
        <ContractForm
          key={editing?.id ?? 'new'}
          contract={editing}
          onCancel={close}
          onSave={async (data) => {
            try {
              if (editing) await update(editing.id, data)
              else await add(data)
              toast('Vertrag gespeichert')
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

type ContractData = Omit<Contract, 'id' | 'createdAt' | 'updatedAt'>

function ContractForm({
  contract,
  onSave,
  onCancel,
}: {
  contract: Contract | null
  onSave: (d: ContractData) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(contract?.name ?? '')
  const [category, setCategory] = useState(contract?.category ?? CONTRACT_CATEGORIES[0])
  const [amount, setAmount] = useState(contract?.amount?.toString() ?? '')
  const [interval, setInterval] = useState<Interval>(contract?.interval ?? 'monatlich')
  const [nextPayment, setNextPayment] = useState(contract?.nextPayment ?? '')
  const [termEnd, setTermEnd] = useState(contract?.termEnd ?? '')
  const [noticeDays, setNoticeDays] = useState(contract?.noticeDays?.toString() ?? '')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !amount) return
    onSave({
      name: name.trim(),
      category,
      amount: Number(amount),
      interval,
      nextPayment: nextPayment || undefined,
      termEnd: termEnd || undefined,
      noticeDays: noticeDays ? Number(noticeDays) : undefined,
      cancelled: contract?.cancelled ?? false,
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block text-sm">
        <span className="text-muted">Name</span>
        <input className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} autoFocus placeholder="z.B. Netflix" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm">
          <span className="text-muted">Kategorie</span>
          <select className="input mt-1" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CONTRACT_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-muted">Betrag (€)</span>
          <input type="number" step="0.01" min="0" className="input mt-1" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </label>
      </div>
      <label className="block text-sm">
        <span className="text-muted">Intervall</span>
        <select className="input mt-1" value={interval} onChange={(e) => setInterval(e.target.value as Interval)}>
          {INTERVALS.map((i) => (
            <option key={i}>{i}</option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        <span className="text-muted">Nächste Abbuchung (optional)</span>
        <input type="date" className="input mt-1" value={nextPayment} onChange={(e) => setNextPayment(e.target.value)} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm">
          <span className="text-muted">Laufzeitende</span>
          <input type="date" className="input mt-1" value={termEnd} onChange={(e) => setTermEnd(e.target.value)} />
        </label>
        <label className="block text-sm">
          <span className="text-muted">Kündigungsfrist (Tage)</span>
          <input type="number" min="0" className="input mt-1" value={noticeDays} onChange={(e) => setNoticeDays(e.target.value)} placeholder="z.B. 30" />
        </label>
      </div>
      <p className="text-xs text-muted">
        Laufzeitende + Frist ergeben automatisch „kündbar bis" mit Erinnerung.
      </p>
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
