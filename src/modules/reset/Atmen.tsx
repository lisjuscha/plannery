import { useState } from 'react'
import { Play, Volume2, VolumeX, Wind } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/date'
import { BreathingSession } from './BreathingSession'
import { BREATH_PROGRAMS, DURATION_OPTIONS, PHASE_LABEL, type BreathProgram, type ResetSession } from './types'

export function Atmen() {
  const { add } = useRepo<ResetSession>('resetSessions')
  const [sec, setSec] = useState(180)
  const [sound, setSound] = useState(false)
  const [active, setActive] = useState<BreathProgram | null>(null)

  async function finish(program: BreathProgram, durationSec: number) {
    setActive(null)
    try {
      await add({
        date: todayKey(),
        kind: 'atmen',
        programName: program.name,
        durationSec,
      } as Omit<ResetSession, 'id' | 'createdAt' | 'updatedAt'>)
      toast('Session abgeschlossen')
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Konnte Session nicht speichern', 'error')
    }
  }

  return (
    <div>
      {/* Steuerung */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-full border border-line bg-surface p-1">
          {DURATION_OPTIONS.map((d) => (
            <button
              key={d.sec}
              onClick={() => setSec(d.sec)}
              className={cn(
                'rounded-full px-3 py-1 text-sm',
                sec === d.sec ? 'bg-accent text-white' : 'text-muted hover:text-ink',
              )}
            >
              {d.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => setSound((s) => !s)}
          className="btn-ghost !px-3"
          aria-pressed={sound}
        >
          {sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          Ton {sound ? 'an' : 'aus'}
        </button>
      </div>

      <div className="space-y-3">
        {BREATH_PROGRAMS.map((p) => (
          <article key={p.id} className="card flex items-center gap-4 p-5">
            <Wind className="h-6 w-6 shrink-0 text-accent" strokeWidth={1.75} />
            <div className="min-w-0 flex-1">
              <h3 className="text-lg">{p.name}</h3>
              <p className="text-sm text-muted">{p.description}</p>
              <p className="mt-1 text-xs text-muted">
                {p.cycle.map((c) => `${PHASE_LABEL[c.type]} ${c.seconds}s`).join(' · ')}
              </p>
            </div>
            <button className="btn-primary shrink-0" onClick={() => setActive(p)}>
              <Play className="h-4 w-4" /> Start
            </button>
          </article>
        ))}
      </div>

      {active && (
        <BreathingSession
          program={active}
          totalSec={sec}
          sound={sound}
          onDone={(d) => finish(active, d)}
          onExit={() => setActive(null)}
        />
      )}
    </div>
  )
}
