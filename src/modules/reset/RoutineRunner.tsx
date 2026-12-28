import { useState } from 'react'
import { Play, Volume2, VolumeX } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { toast } from '@/components/ui/toast'
import { todayKey } from '@/lib/date'
import { SequenceSession } from './SequenceSession'
import { expand, totalSeconds, type Routine } from './sequence'
import type { ResetKind, ResetSession } from './types'

export function RoutineRunner({ routines, kind }: { routines: Routine[]; kind: ResetKind }) {
  const { add } = useRepo<ResetSession>('resetSessions')
  const [active, setActive] = useState<Routine | null>(null)
  const [sound, setSound] = useState(false)

  async function finish(routine: Routine, durationSec: number) {
    setActive(null)
    try {
      await add({
        date: todayKey(),
        kind,
        programName: routine.name,
        durationSec,
      } as Omit<ResetSession, 'id' | 'createdAt' | 'updatedAt'>)
      toast('Session abgeschlossen')
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Konnte Session nicht speichern', 'error')
    }
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button onClick={() => setSound((s) => !s)} className="btn-ghost !px-3" aria-pressed={sound}>
          {sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          Ton {sound ? 'an' : 'aus'}
        </button>
      </div>

      <div className="space-y-3">
        {routines.map((r) => {
          const steps = expand(r)
          const mins = Math.round(totalSeconds(steps) / 60)
          return (
            <article key={r.id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg">{r.name}</h3>
                  <p className="text-sm text-muted">{r.description}</p>
                  <p className="mt-1 text-xs text-muted">
                    {steps.length} Übungen · ca. {mins} min
                  </p>
                </div>
                <button className="btn-primary shrink-0" onClick={() => setActive(r)}>
                  <Play className="h-4 w-4" /> Start
                </button>
              </div>
            </article>
          )
        })}
      </div>

      {active && (
        <SequenceSession
          title={active.name}
          steps={expand(active)}
          sound={sound}
          onDone={(d) => finish(active, d)}
          onExit={() => setActive(null)}
        />
      )}
    </div>
  )
}
