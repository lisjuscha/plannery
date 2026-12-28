import { useMemo, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { ChevronLeft, ChevronRight, Plus, Trash2, TrendingUp, TrendingDown } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { eur, monthKey } from '@/lib/date'
import { TxModal, type TxData } from './TxModal'
import { expensesByCategory, monthLabel, monthTotals, shiftMonth, txMonth } from './compute'
import type { Tx } from './types'

export function Uebersicht() {
  const { items, add, remove } = useRepo<Tx>('moneyTx')
  const [ym, setYm] = useState(monthKey())
  const [adding, setAdding] = useState(false)

  const totals = useMemo(() => monthTotals(items, ym), [items, ym])
  const byCat = useMemo(() => expensesByCategory(items, ym), [items, ym])
  const monthTx = useMemo(
    () => items.filter((t) => txMonth(t) === ym).sort((a, b) => (a.date < b.date ? 1 : -1)),
    [items, ym],
  )

  return (
    <div>
      {/* Monats-Navigation */}
      <div className="mb-4 flex items-center justify-between">
        <button className="btn-ghost !px-2" onClick={() => setYm(shiftMonth(ym, -1))} aria-label="Vorheriger Monat">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <span className="text-sm font-medium">{monthLabel(ym)}</span>
        <button
          className="btn-ghost !px-2"
          onClick={() => setYm(shiftMonth(ym, 1))}
          aria-label="Nächster Monat"
          disabled={ym >= monthKey()}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Tiles */}
      <div className="mb-5 grid grid-cols-3 gap-3">
        <div className="card p-4">
          <div className="flex items-center gap-1 text-xs text-muted">
            <TrendingUp className="h-3 w-3" /> Einnahmen
          </div>
          <p className="mt-1 tabular-nums">{eur(totals.income)}</p>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-1 text-xs text-muted">
            <TrendingDown className="h-3 w-3" /> Ausgaben
          </div>
          <p className="mt-1 tabular-nums">{eur(totals.expense)}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-muted">Saldo</p>
          <p className={`mt-1 tabular-nums ${totals.balance < 0 ? 'text-red-500' : 'text-ink'}`}>
            {eur(totals.balance)}
          </p>
        </div>
      </div>

      <div className="mb-4 flex justify-end">
        <button className="btn-primary" onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4" /> Buchung
        </button>
      </div>

      {/* Ausgaben nach Kategorie */}
      {byCat.length > 0 && (
        <div className="card mb-5 p-5">
          <h3 className="mb-3 text-sm font-medium text-muted">Ausgaben nach Kategorie</h3>
          <ResponsiveContainer width="100%" height={Math.max(120, byCat.length * 38)}>
            <BarChart data={byCat} layout="vertical" margin={{ left: 8, right: 16 }}>
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="category"
                width={96}
                tick={{ fontSize: 12, fill: 'rgb(var(--c-muted))' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(v: number) => eur(v)}
                contentStyle={{
                  background: 'rgb(var(--c-card))',
                  border: '1px solid rgb(var(--c-line))',
                  borderRadius: 12,
                  color: 'rgb(var(--c-ink))',
                }}
                cursor={{ fill: 'rgb(var(--c-accent-soft))' }}
              />
              <Bar dataKey="amount" fill="rgb(var(--c-accent))" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Buchungen */}
      {monthTx.length === 0 ? (
        <EmptyState title="Keine Buchungen in diesem Monat" hint="Erfasse Ausgaben und Einnahmen über den Buchen-Button oben." />
      ) : (
        <ul className="card divide-y divide-line">
          {monthTx.map((t) => (
            <li key={t.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate">
                  {t.category}
                  {t.note && <span className="text-muted"> · {t.note}</span>}
                </p>
                <p className="text-xs text-muted">{t.date}</p>
              </div>
              <span className={`tabular-nums ${t.type === 'income' ? 'text-emerald-600' : 'text-ink'}`}>
                {t.type === 'income' ? '+' : '−'}
                {eur(t.amount)}
              </span>
              <button onClick={() => remove(t.id)} className="text-muted hover:text-red-500" aria-label="Löschen">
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
            toast('Buchung gespeichert')
            setAdding(false)
          } catch (e) {
            toast(e instanceof Error ? e.message : 'Speichern fehlgeschlagen', 'error')
          }
        }}
      />
    </div>
  )
}
