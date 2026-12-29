import { useMemo, useState } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { ChevronLeft, ChevronRight, Plus, Trash2, TrendingUp, TrendingDown } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { useT } from '@/i18n'
import { eur, monthKey } from '@/lib/date'
import { TxModal, type TxData } from './TxModal'
import { expensesByCategory, monthLabel, monthTotals, shiftMonth, txMonth } from './compute'
import { CATEGORY_EN, type Tx } from './types'

// Warm taupe tones, ordered by size (largest category = darkest).
const RAMP = ['#6f5842', '#8a6d4f', '#a0855f', '#b59a78', '#c7b095', '#d8c6ad', '#e6d8c5']
const TOP_N = 6

export function Uebersicht() {
  const t = useT()
  const { items, add, remove } = useRepo<Tx>('moneyTx')
  const [ym, setYm] = useState(monthKey())
  const [adding, setAdding] = useState(false)

  const totals = useMemo(() => monthTotals(items, ym), [items, ym])
  const byCat = useMemo(() => expensesByCategory(items, ym), [items, ym])
  const donut = useMemo(() => {
    // Display copy only (never persisted) — translate category labels for the chart.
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

      <div className="mb-4 flex justify-end">
        <button className="btn-primary" onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4" /> {t('Buchung', 'Transaction')}
        </button>
      </div>

      {/* Expenses by category – donut + legend */}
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
