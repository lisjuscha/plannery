import { useMemo, useState } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { ChevronLeft, ChevronRight, Plus, Trash2, TrendingUp, TrendingDown } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { eur, monthKey } from '@/lib/date'
import { TxModal, type TxData } from './TxModal'
import { expensesByCategory, monthLabel, monthTotals, shiftMonth, txMonth } from './compute'
import type { Tx } from './types'

// Warme Taupe-Töne, nach Größe geordnet (größte Kategorie = dunkelste).
const RAMP = ['#6f5842', '#8a6d4f', '#a0855f', '#b59a78', '#c7b095', '#d8c6ad', '#e6d8c5']
const TOP_N = 6

export function Uebersicht() {
  const { items, add, remove } = useRepo<Tx>('moneyTx')
  const [ym, setYm] = useState(monthKey())
  const [adding, setAdding] = useState(false)

  const totals = useMemo(() => monthTotals(items, ym), [items, ym])
  const byCat = useMemo(() => expensesByCategory(items, ym), [items, ym])
  const donut = useMemo(() => {
    const top = byCat.slice(0, TOP_N)
    const rest = byCat.slice(TOP_N).reduce((a, c) => a + c.amount, 0)
    return rest > 0 ? [...top, { category: 'Sonstige', amount: rest }] : top
  }, [byCat])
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
      <div className="mb-5 grid grid-cols-2 gap-3">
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
      </div>

      <div className="mb-4 flex justify-end">
        <button className="btn-primary" onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4" /> Buchung
        </button>
      </div>

      {/* Ausgaben nach Kategorie – Donut + Legende */}
      {donut.length > 0 && (
        <div className="card mb-5 p-5">
          <h3 className="mb-3 text-sm font-medium text-muted">Ausgaben nach Kategorie</h3>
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
                <span className="text-xs text-muted">gesamt</span>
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
