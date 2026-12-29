import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Pause, Play, X } from 'lucide-react'
import { useT } from '@/i18n'
import { PHASE_LABEL, PHASE_LABEL_EN, type BreathPhase, type BreathProgram } from './types'
import { useWakeLock } from './useWakeLock'

interface Timed extends BreathPhase {
  start: number
  end: number
}

function buildPhases(program: BreathProgram, totalSec: number): Timed[] {
  const out: Timed[] = []
  let t = 0
  let i = 0
  while (t < totalSec) {
    const p = program.cycle[i % program.cycle.length]
    out.push({ ...p, start: t, end: t + p.seconds })
    t += p.seconds
    i++
  }
  return out
}

function phaseAnimStyle(type: BreathPhase['type'] | undefined, seconds: number): CSSProperties {
  switch (type) {
    case 'in':
      return { animation: `breatheIn ${seconds}s linear forwards` }
    case 'out':
      return { animation: `breatheOut ${seconds}s linear forwards` }
    case 'hold':
      return { transform: 'scale(1)' }
    default:
      return { transform: 'scale(0.55)' }
  }
}

export function BreathingSession({
  program,
  totalSec,
  sound,
  onDone,
  onExit,
}: {
  program: BreathProgram
  totalSec: number
  sound: boolean
  onDone: (durationSec: number) => void
  onExit: () => void
}) {
  const t = useT()
  const phases = useMemo(() => buildPhases(program, totalSec), [program, totalSec])
  const [elapsed, setElapsed] = useState(0)
  const [paused, setPaused] = useState(false)

  const baseRef = useRef(0)
  const startRef = useRef(performance.now())
  const runningRef = useRef(true)
  const rafRef = useRef(0)
  const doneRef = useRef(false)
  const lastPhaseRef = useRef(-1)
  const audioRef = useRef<AudioContext | null>(null)
  const wake = useWakeLock()

  function beep(freq: number) {
    if (!sound) return
    try {
      if (!audioRef.current) audioRef.current = new AudioContext()
      const ctx = audioRef.current
      if (ctx.state === 'suspended') ctx.resume()
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.frequency.value = freq
      o.connect(g)
      g.connect(ctx.destination)
      g.gain.setValueAtTime(0.0001, ctx.currentTime)
      g.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25)
      o.start()
      o.stop(ctx.currentTime + 0.26)
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    wake.request()
    const loop = () => {
      if (runningRef.current) {
        const e = baseRef.current + (performance.now() - startRef.current) / 1000
        if (e >= totalSec) {
          if (!doneRef.current) {
            doneRef.current = true
            wake.release()
            onDone(totalSec)
          }
          return
        }
        setElapsed(e)
      }
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function togglePause() {
    if (paused) {
      startRef.current = performance.now()
      runningRef.current = true
      setPaused(false)
    } else {
      baseRef.current += (performance.now() - startRef.current) / 1000
      runningRef.current = false
      setPaused(true)
    }
  }

  function exit() {
    wake.release()
    onExit()
  }

  const idx = phases.findIndex((p) => elapsed >= p.start && elapsed < p.end)
  const phase = phases[idx] ?? phases[phases.length - 1]
  const phaseRemain = phase ? Math.ceil(phase.end - elapsed) : 0
  const totalRemain = Math.max(0, Math.ceil(totalSec - elapsed))

  // Sound on phase change
  useEffect(() => {
    if (idx !== lastPhaseRef.current && idx >= 0) {
      lastPhaseRef.current = idx
      if (phase?.type === 'in') beep(660)
      else if (phase?.type === 'out') beep(440)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx])

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-cream" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <button onClick={exit} className="btn-ghost absolute right-4 top-4 !px-2" aria-label={t('Beenden', 'End')}>
        <X className="h-6 w-6" />
      </button>

      <p className="text-sm text-muted">{t(program.name, program.name_en)}</p>

      <div className="relative my-10 flex h-72 w-72 items-center justify-center">
        <div className="absolute rounded-full bg-accent/20" style={{ width: '18rem', height: '18rem' }} />
        <div
          key={idx}
          className="breath-anim absolute rounded-full bg-accent/40"
          style={{
            width: '18rem',
            height: '18rem',
            ...phaseAnimStyle(phase?.type, phase ? phase.end - phase.start : 0),
            animationPlayState: paused ? 'paused' : 'running',
          }}
        />
        <div className="relative text-center">
          <p className="text-2xl font-medium">{phase ? t(PHASE_LABEL[phase.type], PHASE_LABEL_EN[phase.type]) : ''}</p>
          <p className="text-sm text-muted tabular-nums">{phaseRemain}</p>
        </div>
      </div>

      <p className="text-sm text-muted tabular-nums">{t('noch', 'left')} {Math.floor(totalRemain / 60)}:{String(totalRemain % 60).padStart(2, '0')}</p>

      <button onClick={togglePause} className="btn-primary mt-6 !px-6">
        {paused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
        {paused ? t('Weiter', 'Resume') : t('Pause', 'Pause')}
      </button>
    </div>
  )
}
