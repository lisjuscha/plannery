import { useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, X, SkipForward, SkipBack } from 'lucide-react'
import { Ring } from '@/components/ui/Ring'
import { useT } from '@/i18n'
import { useWakeLock } from './useWakeLock'
import { totalSeconds, type SeqStep } from './sequence'

interface Timed extends SeqStep {
  start: number
  end: number
}

export function SequenceSession({
  title,
  steps,
  sound,
  onDone,
  onExit,
}: {
  title: string
  steps: SeqStep[]
  sound: boolean
  onDone: (durationSec: number) => void
  onExit: () => void
}) {
  const t = useT()
  const total = useMemo(() => totalSeconds(steps), [steps])
  const timed = useMemo<Timed[]>(() => {
    let t = 0
    return steps.map((s) => {
      const start = t
      t += s.seconds
      return { ...s, start, end: t }
    })
  }, [steps])

  const [elapsed, setElapsed] = useState(0)
  const [paused, setPaused] = useState(false)
  const baseRef = useRef(0)
  const startRef = useRef(performance.now())
  const runningRef = useRef(true)
  const rafRef = useRef(0)
  const doneRef = useRef(false)
  const lastStepRef = useRef(-1)
  const audioRef = useRef<AudioContext | null>(null)
  const wake = useWakeLock()

  function beep() {
    if (!sound) return
    try {
      if (!audioRef.current) audioRef.current = new AudioContext()
      const ctx = audioRef.current
      if (ctx.state === 'suspended') ctx.resume()
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.frequency.value = 560
      o.connect(g)
      g.connect(ctx.destination)
      g.gain.setValueAtTime(0.0001, ctx.currentTime)
      g.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.22)
      o.start()
      o.stop(ctx.currentTime + 0.24)
    } catch {
      /* ignore */
    }
  }

  function finish() {
    if (doneRef.current) return
    doneRef.current = true
    wake.release()
    onDone(total)
  }

  useEffect(() => {
    wake.request()
    const loop = () => {
      if (runningRef.current) {
        const e = baseRef.current + (performance.now() - startRef.current) / 1000
        if (e >= total) {
          finish()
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

  function seek(t: number) {
    const clamped = Math.max(0, t)
    if (clamped >= total) return finish()
    baseRef.current = clamped
    startRef.current = performance.now()
    setElapsed(clamped)
  }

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

  const idx = Math.min(
    timed.length - 1,
    Math.max(0, timed.findIndex((s) => elapsed >= s.start && elapsed < s.end)),
  )
  const step = timed[idx]
  const next = timed[idx + 1]
  const stepElapsed = step ? elapsed - step.start : 0
  const stepRemain = step ? Math.ceil(step.end - elapsed) : 0
  const totalRemain = Math.max(0, Math.ceil(total - elapsed))

  useEffect(() => {
    if (idx !== lastStepRef.current) {
      lastStepRef.current = idx
      beep()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx])

  function back() {
    if (step && elapsed - step.start > 3) seek(step.start)
    else seek(timed[Math.max(0, idx - 1)].start)
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center bg-cream px-6" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 1rem)' }}>
      <div className="flex w-full items-center justify-between">
        <p className="text-sm text-muted">{title}</p>
        <button onClick={() => { wake.release(); onExit() }} className="btn-ghost !px-2" aria-label={t('Beenden', 'End')}>
          <X className="h-6 w-6" />
        </button>
      </div>

      <p className="mt-6 text-xs text-muted">
        {t('Schritt', 'Step')} {idx + 1} / {timed.length}
      </p>

      <div className="my-6">
        <Ring value={step ? stepElapsed : 0} max={step?.seconds ?? 1} size={200} stroke={14}>
          <span className="text-4xl font-medium tabular-nums">{stepRemain}</span>
          <span className="text-xs text-muted">{t('Sek.', 'sec')}</span>
        </Ring>
      </div>

      <h2 className="text-center text-2xl">
        {step && t(step.name, step.name_en ?? step.name)}
        {step?.side && <span className="text-muted"> · {t(step.side, step.side === 'Links' ? 'Left' : 'Right')}</span>}
      </h2>
      {step?.instruction && <p className="mt-2 max-w-md text-center text-sm text-muted">{t(step.instruction, step.instruction_en ?? step.instruction)}</p>}

      {next && (
        <p className="mt-4 text-center text-xs text-muted">
          {t('Als Nächstes:', 'Next:')} {t(next.name, next.name_en ?? next.name)}
          {next.side ? ` · ${t(next.side, next.side === 'Links' ? 'Left' : 'Right')}` : ''}
        </p>
      )}

      <div className="mt-auto mb-8 flex items-center gap-3 pt-8">
        <button onClick={back} className="btn-ghost !px-3" aria-label={t('Zurück', 'Back')}>
          <SkipBack className="h-5 w-5" />
        </button>
        <button onClick={togglePause} className="btn-primary !px-6">
          {paused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
          {paused ? t('Weiter', 'Resume') : t('Pause', 'Pause')}
        </button>
        <button onClick={() => step && seek(step.end)} className="btn-ghost !px-3" aria-label={t('Überspringen', 'Skip')}>
          <SkipForward className="h-5 w-5" />
        </button>
      </div>

      <p className="mb-6 text-xs text-muted tabular-nums">
        {t('gesamt noch', 'total left')} {Math.floor(totalRemain / 60)}:{String(totalRemain % 60).padStart(2, '0')}
      </p>
    </div>
  )
}
