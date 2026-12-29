import { useState } from 'react'
import { Plus, Pencil, Trash2, FileText, AlertTriangle } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { useT } from '@/i18n'
import { cn } from '@/lib/cn'
import { eur } from '@/lib/date'
import { cancelDeadline } from './compute'
import { CONTRACT_CATEGORIES, CONTRACT_CATEGORY_EN, INTERVALS, INTERVAL_EN, type Contract, type Interval } from './types'

export function Vertraege() {
  const t = useT()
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
          {t('Monatlich aktiv:', 'Active monthly:')} <span className="tabular-nums text-ink">{eur(monthlySum)}</span>
        </span>
        <button className="btn-primary" onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" /> {t('Vertrag', 'Contract')}
        </button>
      </div>

      {!loading && items.length === 0 && (
        <EmptyState
          icon={<FileText className="h-8 w-8" />}
          title={t('Noch keine Verträge', 'No contracts yet')}
          hint={t('Erfasse Abos & Verträge mit Kündigungsfrist — du wirst rechtzeitig erinnert.', 'Add subscriptions & contracts with notice periods — you’ll be reminded in time.')}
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
                    {c.name} {c.cancelled && <span className="text-xs text-muted">· {t('gekündigt', 'cancelled')}</span>}
                  </h3>
                  <p className="text-xs text-muted">
                    {t(c.category, CONTRACT_CATEGORY_EN[c.category] ?? c.category)} · {eur(c.amount)} {t(c.interval, INTERVAL_EN[c.interval] ?? c.interval)}
                    {c.nextPayment && t(` · nächste Abbuchung ${c.nextPayment}`, ` · next charge ${c.nextPayment}`)}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button className="btn-ghost !px-2" aria-label={t('Bearbeiten', 'Edit')} onClick={() => setEditing(c)}>
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    className="btn-ghost !px-2 text-muted hover:text-red-500"
                    aria-label={t('Löschen', 'Delete')}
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
                      ? t(`Kündigungsfrist war am ${dl.date}`, `Notice deadline was on ${dl.date}`)
                      : t(`Kündbar bis ${dl.date} — noch ${dl.daysLeft} Tage`, `Cancellable until ${dl.date} — ${dl.daysLeft} days left`)}
                  </span>
                </div>
              )}

              <button
                className="mt-3 text-sm text-accent hover:underline"
                onClick={() => update(c.id, { cancelled: !c.cancelled })}
              >
                {c.cancelled ? t('Als aktiv markieren', 'Mark as active') : t('Als gekündigt markieren', 'Mark as cancelled')}
              </button>
            </article>
          )
        })}
      </div>

      <Modal open={creating || !!editing} onClose={close} title={editing ? t('Vertrag bearbeiten', 'Edit contract') : t('Neuer Vertrag', 'New contract')}>
        <ContractForm
          key={editing?.id ?? 'new'}
          contract={editing}
          onCancel={close}
          onSave={async (data) => {
            try {
              if (editing) await update(editing.id, data)
              else await add(data)
              toast(t('Vertrag gespeichert', 'Contract saved'))
              close()
            } catch (e) {
              toast(e instanceof Error ? e.message : t('Speichern fehlgeschlagen', 'Save failed'), 'error')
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
  const t = useT()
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
        <span className="text-muted">{t('Name', 'Name')}</span>
        <input className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} autoFocus placeholder={t('z.B. Netflix', 'e.g. Netflix')} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm">
          <span className="text-muted">{t('Kategorie', 'Category')}</span>
          <select className="input mt-1" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CONTRACT_CATEGORIES.map((c) => (
              <option key={c} value={c}>{t(c, CONTRACT_CATEGORY_EN[c] ?? c)}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t('Betrag (€)', 'Amount (€)')}</span>
          <input type="number" step="0.01" min="0" className="input mt-1" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </label>
      </div>
      <label className="block text-sm">
        <span className="text-muted">{t('Intervall', 'Interval')}</span>
        <select className="input mt-1" value={interval} onChange={(e) => setInterval(e.target.value as Interval)}>
          {INTERVALS.map((i) => (
            <option key={i} value={i}>{t(i, INTERVAL_EN[i] ?? i)}</option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        <span className="text-muted">{t('Nächste Abbuchung (optional)', 'Next charge (optional)')}</span>
        <input type="date" className="input mt-1" value={nextPayment} onChange={(e) => setNextPayment(e.target.value)} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm">
          <span className="text-muted">{t('Laufzeitende', 'Term end')}</span>
          <input type="date" className="input mt-1" value={termEnd} onChange={(e) => setTermEnd(e.target.value)} />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t('Kündigungsfrist (Tage)', 'Notice period (days)')}</span>
          <input type="number" min="0" className="input mt-1" value={noticeDays} onChange={(e) => setNoticeDays(e.target.value)} placeholder={t('z.B. 30', 'e.g. 30')} />
        </label>
      </div>
      <p className="text-xs text-muted">
        {t('Laufzeitende + Frist ergeben automatisch „kündbar bis" mit Erinnerung.', 'Term end + notice period automatically produce “cancellable until” with a reminder.')}
      </p>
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
