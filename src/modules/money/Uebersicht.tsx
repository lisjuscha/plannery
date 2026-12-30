import { useMemo, useState } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { ChevronLeft, ChevronRight, Plus, Trash2, TrendingUp, TrendingDown, Repeat, Check } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { useT, useLang } from '@/i18n'
import { cn } from '@/lib/cn'
import { eur, monthKey } from '@/lib/date'
import { TxModal, type TxData } from './TxModal'
import { carryInto, expensesByCategory, monthLabel, monthTotals, recurringDueInMonth, shiftMonth, txMonth } from './compute'
import {
  CATEGORY_EN,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  INTERVALS,
  INTERVAL_EN,
  type RecurringTx,
  type Tx,
  type TxType,
} from './types'

// Warm taupe tones, ordered by size (largest category = darkest).
const RAMP = ['#6f5842', '#8a6d4f', '#a0855f', '#b59a78', '#c7b095', '#d8c6ad', '#e6d8c5']
const TOP_N = 6

export function Uebersicht() {
  const t = useT()
  const { items, add, remove } = useRepo<Tx>('moneyTx')
  const recRepo = useRepo<RecurringTx>('recurringTx')
  const [ym, setYm] = useState(monthKey())
  const [adding, setAdding] = useState(false)

  const totals = useMemo(() => monthTotals(items, ym), [items, ym])
  const carry = useMemo(() => carryInto(items, ym), [items, ym])
  const byCat = useMemo(() => expensesByCategory(items, ym), [items, ym])
  const donut = useMemo(() => {
    // Display copy only (never persisted) - translate category labels for the chart.
    const top = byCat.slice(0, TOP_N).map((d) => ({ category: t(d.category, CATEGORY_EN[d.category] ?? d.category), amount: d.amount }))
    const rest = byCat.slice(TOP_N).reduce((a, c) => a + c.amount, 0)
    return rest > 0 ? [...top, { category: t('Sonstige', 'Other'), amount: rest }] : top
  }, [byCat, t])
  const monthTx = useMemo(
    () => items.filter((t) => txMonth(t) === ym).sort((a, b) => (a.date < b.date ? 1 : -1)),
    [items, ym],
  )

  return (
    <div>
      {/* Month navigation */}
      <div className="mb-4 flex items-center justify-between">
        <button className="btn-ghost !px-2" onClick={() => setYm(shiftMonth(ym, -1))} aria-label={t('Vorheriger Monat', 'Previous month')}>
          <ChevronLeft className="h-5 w-5" />
        </button>
        <span className="text-sm font-medium">{monthLabel(ym)}</span>
        <button
          className="btn-ghost !px-2"
          onClick={() => setYm(shiftMonth(ym, 1))}
          aria-label={t('Nächster Monat', 'Next month')}
          disabled={ym >= monthKey()}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Tiles */}
      <div className="mb-5 grid grid-cols-2 gap-3">
        <div className="card p-4">
          <div className="flex items-center gap-1 text-xs text-muted">
            <TrendingUp className="h-3 w-3" /> {t('Einnahmen', 'Income')}
          </div>
          <p className="mt-1 tabular-nums">{eur(totals.income)}</p>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-1 text-xs text-muted">
            <TrendingDown className="h-3 w-3" /> {t('Ausgaben', 'Expenses')}
          </div>
          <p className="mt-1 tabular-nums">{eur(totals.expense)}</p>
        </div>
      </div>

      {/* Carry + running balance */}
      <div className="card mb-5 flex items-center justify-between p-4 text-sm">
        <span className="text-muted">{t('Übertrag Vormonat', 'Carried over')}</span>
        <span className="tabular-nums">{eur(carry)}</span>
      </div>
      <div className="mb-5 flex items-center justify-between rounded-2xl bg-accent-soft/60 px-4 py-3 text-sm">
        <span className="font-medium">{t('Saldo inkl. Übertrag', 'Balance incl. carry')}</span>
        <span className={cn('tabular-nums font-medium', carry + totals.balance < 0 ? 'text-red-500' : 'text-emerald-600')}>
          {eur(carry + totals.balance)}
        </span>
      </div>

      <RecurringSection
        recurring={recRepo.items}
        txs={items}
        ym={ym}
        onAdd={recRepo.add}
        onRemove={recRepo.remove}
        onBook={add}
      />

      <div className="mb-4 flex justify-end">
        <button className="btn-primary" onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4" /> {t('Buchung', 'Transaction')}
        </button>
      </div>

      {/* Expenses by category - donut + legend */}
      {donut.length > 0 && (
        <div className="card mb-5 p-5">
          <h3 className="mb-3 text-sm font-medium text-muted">{t('Ausgaben nach Kategorie', 'Expenses by category')}</h3>
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <div className="relative h-44 w-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donut}
                    dataKey="amount"
                    nameKey="category"
                    innerRadius={56}
                    outerRadius={85}
                    paddingAngle={2}
                    stroke="rgb(var(--c-card))"
                    strokeWidth={2}
                  >
                    {donut.map((_, i) => (
                      <Cell key={i} fill={RAMP[i % RAMP.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v: number) => eur(v)}
                    contentStyle={{
                      background: 'rgb(var(--c-card))',
                      border: '1px solid rgb(var(--c-line))',
                      borderRadius: 12,
                      color: 'rgb(var(--c-ink))',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xs text-muted">{t('gesamt', 'total')}</span>
                <span className="text-sm font-medium tabular-nums">{eur(totals.expense)}</span>
              </div>
            </div>
            <ul className="w-full flex-1 space-y-2">
              {donut.map((d, i) => (
                <li key={d.category} className="flex items-center gap-2 text-sm">
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: RAMP[i % RAMP.length] }} />
                  <span className="flex-1 truncate">{d.category}</span>
                  <span className="tabular-nums text-muted">
                    {eur(d.amount)} · {totals.expense > 0 ? Math.round((d.amount / totals.expense) * 100) : 0}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Transactions */}
      {monthTx.length === 0 ? (
        <EmptyState title={t('Keine Buchungen in diesem Monat', 'No transactions this month')} hint={t('Erfasse Ausgaben und Einnahmen über den Buchen-Button oben.', 'Add expenses and income with the button above.')} />
      ) : (
        <ul className="card divide-y divide-line">
          {monthTx.map((tx) => (
            <li key={tx.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate">
                  {t(tx.category, CATEGORY_EN[tx.category] ?? tx.category)}
                  {tx.note && <span className="text-muted"> · {tx.note}</span>}
                </p>
                <p className="text-xs text-muted">{tx.date}</p>
              </div>
              <span className={`tabular-nums ${tx.type === 'income' ? 'text-emerald-600' : 'text-ink'}`}>
                {tx.type === 'income' ? '+' : '−'}
                {eur(tx.amount)}
              </span>
              <button onClick={() => remove(tx.id)} className="text-muted hover:text-red-500" aria-label={t('Löschen', 'Delete')}>
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <TxModal
        open={adding}
        tx={null}
        onClose={() => setAdding(false)}
        onSave={async (data: TxData) => {
          try {
            await add(data)
            toast(t('Buchung gespeichert', 'Transaction saved'))
            setAdding(false)
          } catch (e) {
            toast(e instanceof Error ? e.message : t('Speichern fehlgeschlagen', 'Save failed'), 'error')
          }
        }}
      />
    </div>
  )
}

type RecurringData = Omit<RecurringTx, 'id' | 'createdAt' | 'updatedAt'>

function RecurringSection({
  recurring,
  txs,
  ym,
  onAdd,
  onRemove,
  onBook,
}: {
  recurring: RecurringTx[]
  txs: Tx[]
  ym: string
  onAdd: (d: RecurringData) => Promise<unknown>
  onRemove: (id: string) => Promise<unknown>
  onBook: (d: TxData) => Promise<unknown>
}) {
  const t = useT()
  const lang = useLang()
  const [manage, setManage] = useState(false)

  const due = useMemo(() => {
    const booked = new Set(txs.filter((x) => txMonth(x) === ym && x.recurringId).map((x) => x.recurringId))
    return recurringDueInMonth(recurring, ym).filter((d) => !booked.has(d.rec.id))
  }, [recurring, txs, ym])

  if (recurring.length === 0 && !manage) {
    return (
      <button onClick={() => setManage(true)} className="btn-ghost mb-5 w-full justify-center text-sm">
        <Repeat className="h-4 w-4" /> {t('Wiederkehrende Buchung einrichten', 'Set up a recurring entry')}
      </button>
    )
  }

  return (
    <div className="card mb-5 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-medium text-muted">
          <Repeat className="h-4 w-4" /> {t('Wiederkehrend', 'Recurring')}
        </h3>
        <button onClick={() => setManage((m) => !m)} className="text-xs text-accent">
          {manage ? t('Fertig', 'Done') : t('Verwalten', 'Manage')}
        </button>
      </div>

      {due.length > 0 && (
        <ul className="mb-3 space-y-2">
          {due.map(({ rec, date }) => (
            <li key={rec.id} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2 text-sm">
              <div className="min-w-0 flex-1">
                <p className="truncate">
                  {t(rec.category, CATEGORY_EN[rec.category] ?? rec.category)}
                  {rec.note && <span className="text-muted"> · {rec.note}</span>}
                </p>
                <p className="text-xs text-muted">{date}</p>
              </div>
              <span className={cn('tabular-nums', rec.type === 'income' ? 'text-emerald-600' : 'text-ink')}>
                {rec.type === 'income' ? '+' : '−'}
                {eur(rec.amount)}
              </span>
              <button
                onClick={async () => {
                  try {
                    await onBook({ type: rec.type, amount: rec.amount, category: rec.category, date, note: rec.note, recurringId: rec.id })
                    toast(t('Übernommen', 'Booked'))
                  } catch (e) {
                    toast(e instanceof Error ? e.message : t('Fehler', 'Error'), 'error')
                  }
                }}
                className="flex h-7 shrink-0 items-center gap-1 rounded-full bg-accent px-2.5 text-xs text-white"
              >
                <Check className="h-3.5 w-3.5" /> {t('übernehmen', 'book')}
              </button>
            </li>
          ))}
        </ul>
      )}

      {due.length === 0 && !manage && <p className="text-sm text-muted">{t('Diesen Monat nichts offen.', 'Nothing due this month.')}</p>}

      {manage && (
        <div className="space-y-2 border-t border-line pt-3">
          {recurring.map((r) => (
            <div key={r.id} className="flex items-center gap-3 text-sm">
              <div className="min-w-0 flex-1">
                <p className="truncate">{t(r.category, CATEGORY_EN[r.category] ?? r.category)}</p>
                <p className="text-xs text-muted">
                  {t(r.interval, INTERVAL_EN[r.interval])} · {t('Tag', 'day')} {r.dayOfMonth}
                </p>
              </div>
              <span className={cn('tabular-nums', r.type === 'income' ? 'text-emerald-600' : 'text-ink')}>
                {r.type === 'income' ? '+' : '−'}
                {eur(r.amount)}
              </span>
              <button onClick={() => onRemove(r.id)} className="shrink-0 text-muted hover:text-red-500" aria-label={t('Löschen', 'Delete')}>
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          <RecurringForm onAdd={onAdd} lang={lang} />
        </div>
      )}
    </div>
  )
}

function RecurringForm({ onAdd, lang }: { onAdd: (d: RecurringData) => Promise<unknown>; lang: 'de' | 'en' }) {
  const t = useT()
  const [type, setType] = useState<TxType>('expense')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0])
  const [interval, setInterval] = useState<RecurringTx['interval']>('monatlich')
  const [dayOfMonth, setDayOfMonth] = useState('1')
  const [startDate, setStartDate] = useState(monthKey() + '-01')
  const cats = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const amt = parseFloat(amount.replace(',', '.'))
    const day = Math.min(31, Math.max(1, parseInt(dayOfMonth, 10) || 1))
    if (!amt || amt <= 0) return
    try {
      await onAdd({ type, amount: amt, category, interval, dayOfMonth: day, startDate })
      setAmount('')
      toast(t('Wiederkehrend gespeichert', 'Recurring saved'))
    } catch (err) {
      toast(err instanceof Error ? err.message : t('Fehler', 'Error'), 'error')
    }
  }

  return (
    <form onSubmit={submit} className="mt-2 space-y-2 rounded-xl bg-surface p-3">
      <div className="flex gap-2">
        <select
          className="input flex-1"
          value={type}
          onChange={(e) => {
            const nt = e.target.value as TxType
            setType(nt)
            setCategory((nt === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES)[0])
          }}
        >
          <option value="expense">{t('Ausgabe', 'Expense')}</option>
          <option value="income">{t('Einnahme', 'Income')}</option>
        </select>
        <input
          className="input w-24"
          inputMode="decimal"
          placeholder={t('Betrag', 'Amount')}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </div>
      <select className="input w-full" value={category} onChange={(e) => setCategory(e.target.value)}>
        {cats.map((c) => (
          <option key={c} value={c}>
            {t(c, CATEGORY_EN[c] ?? c)}
          </option>
        ))}
      </select>
      <div className="flex gap-2">
        <select className="input flex-1" value={interval} onChange={(e) => setInterval(e.target.value as RecurringTx['interval'])}>
          {INTERVALS.map((iv) => (
            <option key={iv} value={iv}>
              {t(iv, INTERVAL_EN[iv])}
            </option>
          ))}
        </select>
        <input
          className="input w-20"
          type="number"
          min={1}
          max={31}
          value={dayOfMonth}
          onChange={(e) => setDayOfMonth(e.target.value)}
          aria-label={t('Tag im Monat', 'Day of month')}
        />
      </div>
      <div className="flex items-center gap-2">
        <input type="date" className="input flex-1" value={startDate} onChange={(e) => setStartDate(e.target.value)} aria-label={t('Start', 'Start')} />
        <button type="submit" className="btn-primary !px-3" aria-label={t('Hinzufügen', 'Add')}>
          <Plus className="h-5 w-5" />
        </button>
      </div>
      <p className="text-[11px] text-muted">{lang === 'de' ? 'Fällige Buchungen erscheinen oben zum Übernehmen.' : 'Due entries appear above to book.'}</p>
    </form>
  )
}
