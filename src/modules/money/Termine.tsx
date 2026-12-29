import { useMemo } from 'react'
import { CalendarClock, Download, AlarmClock } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { useT } from '@/i18n'
import { eur, formatLong, todayKey } from '@/lib/date'
import { cancelDeadline } from './compute'
import type { Contract, SavingsGoal } from './types'

// Internal, display-only kinds (Termin objects are computed, never persisted).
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

const KIND_EN: Record<Kind, string> = {
  Kündigung: 'Cancellation',
  Abbuchung: 'Charge',
  Sparziel: 'Savings goal',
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
  const t = useT()
  const contracts = useRepo<Contract>('contracts')
  const goals = useRepo<SavingsGoal>('savingsGoals')

  const termine = useMemo<Termin[]>(() => {
    const out: Termin[] = []
    const today = todayKey()
    for (const c of contracts.items) {
      if (c.cancelled) continue
      const dl = cancelDeadline(c)
      if (dl && dl.date >= today) out.push({ id: `cancel-${c.id}`, date: dl.date, title: t(`Kündigungsfrist: ${c.name}`, `Notice deadline: ${c.name}`), kind: 'Kündigung' })
      if (c.nextPayment && c.nextPayment >= today)
        out.push({ id: `pay-${c.id}`, date: c.nextPayment, title: t(`Abbuchung: ${c.name} (${eur(c.amount)})`, `Charge: ${c.name} (${eur(c.amount)})`), kind: 'Abbuchung' })
    }
    for (const g of goals.items) {
      if (g.deadline && g.deadline >= today)
        out.push({ id: `goal-${g.id}`, date: g.deadline, title: t(`Sparziel fällig: ${g.title}`, `Savings goal due: ${g.title}`), kind: 'Sparziel' })
    }
    return out.sort((a, b) => (a.date < b.date ? -1 : 1))
  }, [contracts.items, goals.items, t])

  function exportIcs() {
    if (termine.length === 0) return
    const blob = new Blob([buildIcs(termine)], { type: 'text/calendar' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'plannery-termine.ics'
    a.click()
    URL.revokeObjectURL(url)
    toast(t('Kalender exportiert', 'Calendar exported'))
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button className="btn-ghost" onClick={exportIcs} disabled={termine.length === 0}>
          <Download className="h-4 w-4" /> {t('Als Kalender (.ics)', 'As calendar (.ics)')}
        </button>
      </div>

      {termine.length === 0 ? (
        <EmptyState
          icon={<CalendarClock className="h-8 w-8" />}
          title={t('Keine anstehenden Termine', 'No upcoming dates')}
          hint={t('Kündigungsfristen, Abbuchungen und Sparziel-Deadlines erscheinen hier automatisch.', 'Notice deadlines, charges and savings-goal deadlines appear here automatically.')}
        />
      ) : (
        <ul className="card divide-y divide-line">
          {termine.map((ev) => (
            <li key={ev.id} className="flex items-center gap-3 px-4 py-3">
              <AlarmClock className="h-4 w-4 shrink-0 text-muted" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">{ev.title}</p>
                <p className="text-xs text-muted">{formatLong(ev.date)}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${KIND_STYLE[ev.kind]}`}>{t(ev.kind, KIND_EN[ev.kind])}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
