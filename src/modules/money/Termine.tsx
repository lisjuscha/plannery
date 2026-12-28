import { useMemo } from 'react'
import { CalendarClock, Download, AlarmClock } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { eur, formatLong, todayKey } from '@/lib/date'
import { cancelDeadline } from './compute'
import type { Contract, SavingsGoal } from './types'

type Kind = 'Kündigung' | 'Abbuchung' | 'Sparziel'
interface Termin {
  id: string
  date: string
  title: string
  kind: Kind
}

const KIND_STYLE: Record<Kind, string> = {
  Kündigung: 'bg-amber-100 text-amber-900',
  Abbuchung: 'bg-accent-soft text-ink',
  Sparziel: 'bg-emerald-100 text-emerald-900',
}

function icsDate(d: string) {
  return d.replace(/-/g, '')
}

function buildIcs(termine: Termin[]): string {
  const now = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Plannery//Money//DE', 'CALSCALE:GREGORIAN']
  for (const t of termine) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${t.id}@plannery`,
      `DTSTAMP:${now}`,
      `DTSTART;VALUE=DATE:${icsDate(t.date)}`,
      `SUMMARY:${t.title.replace(/\n/g, ' ')}`,
      'END:VEVENT',
    )
  }
  lines.push('END:VCALENDAR')
  return lines.join('\r\n')
}

export function Termine() {
  const contracts = useRepo<Contract>('contracts')
  const goals = useRepo<SavingsGoal>('savingsGoals')

  const termine = useMemo<Termin[]>(() => {
    const out: Termin[] = []
    const today = todayKey()
    for (const c of contracts.items) {
      if (c.cancelled) continue
      const dl = cancelDeadline(c)
      if (dl && dl.date >= today) out.push({ id: `cancel-${c.id}`, date: dl.date, title: `Kündigungsfrist: ${c.name}`, kind: 'Kündigung' })
      if (c.nextPayment && c.nextPayment >= today)
        out.push({ id: `pay-${c.id}`, date: c.nextPayment, title: `Abbuchung: ${c.name} (${eur(c.amount)})`, kind: 'Abbuchung' })
    }
    for (const g of goals.items) {
      if (g.deadline && g.deadline >= today)
        out.push({ id: `goal-${g.id}`, date: g.deadline, title: `Sparziel fällig: ${g.title}`, kind: 'Sparziel' })
    }
    return out.sort((a, b) => (a.date < b.date ? -1 : 1))
  }, [contracts.items, goals.items])

  function exportIcs() {
    if (termine.length === 0) return
    const blob = new Blob([buildIcs(termine)], { type: 'text/calendar' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'plannery-termine.ics'
    a.click()
    URL.revokeObjectURL(url)
    toast('Kalender exportiert')
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button className="btn-ghost" onClick={exportIcs} disabled={termine.length === 0}>
          <Download className="h-4 w-4" /> Als Kalender (.ics)
        </button>
      </div>

      {termine.length === 0 ? (
        <EmptyState
          icon={<CalendarClock className="h-8 w-8" />}
          title="Keine anstehenden Termine"
          hint="Kündigungsfristen, Abbuchungen und Sparziel-Deadlines erscheinen hier automatisch."
        />
      ) : (
        <ul className="card divide-y divide-line">
          {termine.map((t) => (
            <li key={t.id} className="flex items-center gap-3 px-4 py-3">
              <AlarmClock className="h-4 w-4 shrink-0 text-muted" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">{t.title}</p>
                <p className="text-xs text-muted">{formatLong(t.date)}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${KIND_STYLE[t.kind]}`}>{t.kind}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
