import { useMemo } from 'react'
import { orderBy } from 'firebase/firestore'
import { Flame, Wind, Activity, History } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { EmptyState } from '@/components/ui/EmptyState'
import { addDays, formatLong, todayKey } from '@/lib/date'
import { useT } from '@/i18n'
import { KIND_LABEL, KIND_LABEL_EN, type ResetSession } from './types'

function computeStreak(dates: string[]): number {
  const set = new Set(dates)
  let cursor = set.has(todayKey()) ? todayKey() : set.has(addDays(todayKey(), -1)) ? addDays(todayKey(), -1) : null
  if (!cursor) return 0
  let streak = 0
  while (set.has(cursor)) {
    streak++
    cursor = addDays(cursor, -1)
  }
  return streak
}

export function Verlauf() {
  const t = useT()
  const { items, loading } = useRepo<ResetSession>('resetSessions', [orderBy('date', 'desc')])
  const streak = useMemo(() => computeStreak(items.map((s) => s.date)), [items])
  const minutes = useMemo(() => Math.round(items.reduce((a, s) => a + s.durationSec, 0) / 60), [items])

  return (
    <div>
      <div className="mb-5 grid grid-cols-3 gap-3">
        <div className="card flex flex-col items-center gap-1 p-4 text-center">
          <Flame className="h-5 w-5 text-accent" />
          <span className="text-2xl font-medium tabular-nums">{streak}</span>
          <span className="text-xs text-muted">{t('Tage-Streak', 'Day streak')}</span>
        </div>
        <div className="card flex flex-col items-center gap-1 p-4 text-center">
          <Activity className="h-5 w-5 text-accent" />
          <span className="text-2xl font-medium tabular-nums">{items.length}</span>
          <span className="text-xs text-muted">{t('Sessions', 'Sessions')}</span>
        </div>
        <div className="card flex flex-col items-center gap-1 p-4 text-center">
          <History className="h-5 w-5 text-accent" />
          <span className="text-2xl font-medium tabular-nums">{minutes}</span>
          <span className="text-xs text-muted">{t('Minuten', 'Minutes')}</span>
        </div>
      </div>

      {!loading && items.length === 0 && (
        <EmptyState icon={<Wind className="h-8 w-8" />} title={t('Noch keine Session', 'No sessions yet')} hint={t('Starte eine Atemübung — sie erscheint hier und zählt für deinen Streak.', 'Start a breathing exercise — it will appear here and count toward your streak.')} />
      )}

      {items.length > 0 && (
        <ul className="card divide-y divide-line">
          {items.slice(0, 30).map((s) => (
            <li key={s.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="text-sm">
                  <span className="font-medium">{t(KIND_LABEL[s.kind], KIND_LABEL_EN[s.kind])}</span> · {s.programName}
                </p>
                <p className="text-xs text-muted">{formatLong(s.date)}</p>
              </div>
              <span className="text-xs text-muted tabular-nums">{Math.round(s.durationSec / 60)} min</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
