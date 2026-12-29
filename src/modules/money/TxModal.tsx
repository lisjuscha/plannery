import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { cn } from '@/lib/cn'
import { useT } from '@/i18n'
import { todayKey } from '@/lib/date'
import { CATEGORY_EN, EXPENSE_CATEGORIES, INCOME_CATEGORIES, type Tx, type TxType } from './types'

export type TxData = Omit<Tx, 'id' | 'createdAt' | 'updatedAt'>

export function TxModal({
  open,
  tx,
  defaultType = 'expense',
  onClose,
  onSave,
}: {
  open: boolean
  tx: Tx | null
  defaultType?: TxType
  onClose: () => void
  onSave: (data: TxData) => void
}) {
  const t = useT()
  return (
    <Modal open={open} onClose={onClose} title={tx ? t('Buchung bearbeiten', 'Edit transaction') : t('Neue Buchung', 'New transaction')}>
      <TxForm key={tx?.id ?? 'new'} tx={tx} defaultType={defaultType} onCancel={onClose} onSave={onSave} />
    </Modal>
  )
}

function TxForm({
  tx,
  defaultType,
  onSave,
  onCancel,
}: {
  tx: Tx | null
  defaultType: TxType
  onSave: (data: TxData) => void
  onCancel: () => void
}) {
  const t = useT()
  const [type, setType] = useState<TxType>(tx?.type ?? defaultType)
  const [amount, setAmount] = useState(tx?.amount?.toString() ?? '')
  const [category, setCategory] = useState(tx?.category ?? '')
  const [date, setDate] = useState(tx?.date ?? todayKey())
  const [note, setNote] = useState(tx?.note ?? '')

  const cats = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const a = Number(amount)
    if (!a || a <= 0) return
    onSave({
      type,
      amount: a,
      category: category || cats[0],
      date,
      note: note.trim() || undefined,
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="inline-flex w-full rounded-full border border-line bg-surface p-1">
        {(['expense', 'income'] as TxType[]).map((ty) => (
          <button
            type="button"
            key={ty}
            onClick={() => setType(ty)}
            className={cn(
              'flex-1 rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
              type === ty ? 'bg-accent text-white' : 'text-muted',
            )}
          >
            {ty === 'expense' ? t('Ausgabe', 'Expense') : t('Einnahme', 'Income')}
          </button>
        ))}
      </div>
      <label className="block text-sm">
        <span className="text-muted">{t('Betrag (€)', 'Amount (€)')}</span>
        <input
          type="number"
          step="0.01"
          min="0"
          className="input mt-1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          autoFocus
        />
      </label>
      <label className="block text-sm">
        <span className="text-muted">{t('Kategorie', 'Category')}</span>
        <select className="input mt-1" value={category || cats[0]} onChange={(e) => setCategory(e.target.value)}>
          {cats.map((c) => (
            <option key={c} value={c}>{t(c, CATEGORY_EN[c] ?? c)}</option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        <span className="text-muted">{t('Datum', 'Date')}</span>
        <input type="date" className="input mt-1" value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      <label className="block text-sm">
        <span className="text-muted">{t('Notiz (optional)', 'Note (optional)')}</span>
        <input className="input mt-1" value={note} onChange={(e) => setNote(e.target.value)} />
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
