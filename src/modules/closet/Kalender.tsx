import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/cn'
import { formatLong, todayKey } from '@/lib/date'
import type { Outfit } from './types'

const WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']

const key = (y: number, m0: number, d: number) => `${y}-${String(m0 + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`

export function Kalender() {
  const { items, update } = useRepo<Outfit>('outfits')
  const now = new Date()
  const [y, setY] = useState(now.getFullYear())
  const [m0, setM0] = useState(now.getMonth())
  const [day, setDay] = useState<string | null>(null)

  const byDay = useMemo(() => {
    const map = new Map<string, Outfit[]>()
    for (const o of items) if (o.date) map.set(o.date, [...(map.get(o.date) ?? []), o])
    return map
  }, [items])

  const daysInMonth = new Date(y, m0 + 1, 0).getDate()
  const lead = (new Date(y, m0, 1).getDay() + 6) % 7 // Montag-first
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]

  function shift(delta: number) {
    const d = new Date(y, m0 + delta, 1)
    setY(d.getFullYear())
    setM0(d.getMonth())
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <button className="btn-ghost !px-2" onClick={() => shift(-1)} aria-label="Vorheriger Monat">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <span className="text-sm font-medium">{MONTHS[m0]} {y}</span>
        <button className="btn-ghost !px-2" onClick={() => shift(1)} aria-label="Nächster Monat">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 gap-1 text-center text-xs text-muted">
        {WD.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (d === null) return <div key={i} />
          const k = key(y, m0, d)
          const outfits = byDay.get(k)
          const isToday = k === todayKey()
          return (
            <button
              key={i}
              onClick={() => setDay(k)}
              className={cn(
                'flex aspect-square flex-col items-center justify-start rounded-lg border p-1 text-sm',
                isToday ? 'border-accent' : 'border-line',
                outfits ? 'bg-accent-soft' : 'bg-surface hover:bg-accent-soft/50',
              )}
            >
              <span className={cn('tabular-nums', isToday && 'font-semibold text-accent')}>{d}</span>
              {outfits && <span className="mt-0.5 line-clamp-2 text-[9px] leading-tight text-muted">{outfits[0].name}</span>}
            </button>
          )
        })}
      </div>

      <Modal open={!!day} onClose={() => setDay(null)} title={day ? formatLong(day) : ''}>
        {day && (
          <DaySheet
            dayKey={day}
            planned={byDay.get(day) ?? []}
            all={items}
            onAssign={async (id) => {
              await update(id, { date: day })
              toast('Outfit eingeplant')
            }}
            onRemove={async (id) => {
              await update(id, { date: undefined })
              toast('Aus dem Tag entfernt')
            }}
          />
        )}
      </Modal>
    </div>
  )
}

function DaySheet({
  dayKey,
  planned,
  all,
  onAssign,
  onRemove,
}: {
  dayKey: string
  planned: Outfit[]
  all: Outfit[]
  onAssign: (id: string) => void
  onRemove: (id: string) => void
}) {
  const available = all.filter((o) => o.date !== dayKey)
  const [pick, setPick] = useState('')

  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-sm text-muted">Geplante Outfits</p>
        {planned.length === 0 ? (
          <p className="text-sm text-muted">Noch nichts geplant.</p>
        ) : (
          <ul className="space-y-2">
            {planned.map((o) => (
              <li key={o.id} className="flex items-center justify-between rounded-lg border border-line px-3 py-2 text-sm">
                {o.name}
                <button onClick={() => onRemove(o.id)} className="text-muted hover:text-red-500" aria-label="Entfernen">
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {available.length > 0 && (
        <div className="flex gap-2">
          <select className="input flex-1" value={pick} onChange={(e) => setPick(e.target.value)}>
            <option value="">Outfit wählen…</option>
            {available.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
          <button
            className="btn-primary"
            disabled={!pick}
            onClick={() => {
              onAssign(pick)
              setPick('')
            }}
          >
            Einplanen
          </button>
        </div>
      )}
    </div>
  )
}
