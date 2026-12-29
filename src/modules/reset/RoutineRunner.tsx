import { useMemo, useState } from 'react'
import { Play, Volume2, VolumeX, Plus, Pencil, Trash2 } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { toast } from '@/components/ui/toast'
import { todayKey } from '@/lib/date'
import { useT } from '@/i18n'
import { SequenceSession } from './SequenceSession'
import { expand, totalSeconds, type MoveDef, type Routine } from './sequence'
import type { ResetKind, ResetSession, SavedRoutine } from './types'

export function RoutineRunner({ routines, kind }: { routines: Routine[]; kind: ResetKind }) {
  const t = useT()
  const sessions = useRepo<ResetSession>('resetSessions')
  const saved = useRepo<SavedRoutine>('resetRoutines')
  const [active, setActive] = useState<{ name: string; title: string; moves: MoveDef[] } | null>(null)
  const [sound, setSound] = useState(false)
  const [building, setBuilding] = useState(false)
  const [editing, setEditing] = useState<SavedRoutine | null>(null)

  const mine = useMemo(() => saved.items.filter((r) => r.kind === kind), [saved.items, kind])

  async function finish(name: string, durationSec: number) {
    setActive(null)
    try {
      await sessions.add({ date: todayKey(), kind, programName: name, durationSec } as Omit<ResetSession, 'id' | 'createdAt' | 'updatedAt'>)
      toast(t('Session abgeschlossen', 'Session complete'))
    } catch (e) {
      toast(e instanceof Error ? e.message : t('Konnte Session nicht speichern', 'Could not save session'), 'error')
    }
  }

  const closeBuilder = () => {
    setBuilding(false)
    setEditing(null)
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <button className="btn-ghost !px-3" onClick={() => setSound((s) => !s)} aria-pressed={sound}>
          {sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          {t('Ton', 'Sound')} {sound ? t('an', 'on') : t('aus', 'off')}
        </button>
        <button className="btn-primary" onClick={() => setBuilding(true)}>
          <Plus className="h-4 w-4" /> {t('Eigene Routine', 'Custom routine')}
        </button>
      </div>

      {/* Templates */}
      <p className="mb-2 px-1 text-sm font-medium text-muted">{t('Vorlagen', 'Templates')}</p>
      <div className="space-y-3">
        {routines.map((r) => (
          <RoutineCard
            key={r.id}
            name={t(r.name, r.name_en ?? r.name)}
            description={r.description ? t(r.description, r.description_en ?? r.description) : undefined}
            steps={expand(r)}
            onStart={() => setActive({ name: r.name, title: t(r.name, r.name_en ?? r.name), moves: r.moves })}
          />
        ))}
      </div>

      {/* Custom */}
      {mine.length > 0 && (
        <>
          <p className="mb-2 mt-6 px-1 text-sm font-medium text-muted">{t('Meine Routinen', 'My routines')}</p>
          <div className="space-y-3">
            {mine.map((r) => (
              <RoutineCard
                key={r.id}
                name={r.name}
                description={r.description}
                steps={expand(r as unknown as Routine)}
                onStart={() => setActive({ name: r.name, title: r.name, moves: r.moves })}
                onEdit={() => setEditing(r)}
                onDelete={() => saved.remove(r.id)}
              />
            ))}
          </div>
        </>
      )}

      {active && (
        <SequenceSession
          title={active.title}
          steps={expand({ id: 'run', name: active.name, description: '', moves: active.moves })}
          sound={sound}
          onDone={(d) => finish(active.name, d)}
          onExit={() => setActive(null)}
        />
      )}

      <Modal open={building || !!editing} onClose={closeBuilder} title={editing ? t('Routine bearbeiten', 'Edit routine') : t('Eigene Routine', 'Custom routine')}>
        <RoutineBuilder
          key={editing?.id ?? 'new'}
          routine={editing}
          onCancel={closeBuilder}
          onSave={async (data) => {
            try {
              if (editing) await saved.update(editing.id, data)
              else await saved.add({ ...data, kind } as Omit<SavedRoutine, 'id' | 'createdAt' | 'updatedAt'>)
              toast(t('Routine gespeichert', 'Routine saved'))
              closeBuilder()
            } catch (e) {
              toast(e instanceof Error ? e.message : t('Speichern fehlgeschlagen', 'Save failed'), 'error')
            }
          }}
        />
      </Modal>
    </div>
  )
}

function RoutineCard({
  name,
  description,
  steps,
  onStart,
  onEdit,
  onDelete,
}: {
  name: string
  description?: string
  steps: ReturnType<typeof expand>
  onStart: () => void
  onEdit?: () => void
  onDelete?: () => void
}) {
  const t = useT()
  const mins = Math.round(totalSeconds(steps) / 60)
  return (
    <article className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg">{name}</h3>
          {description && <p className="text-sm text-muted">{description}</p>}
          <p className="mt-1 text-xs text-muted">
            {steps.length} {t('Übungen', 'exercises')} · {t('ca.', 'approx.')} {mins} min
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {onEdit && (
            <button className="btn-ghost !px-2" aria-label={t('Bearbeiten', 'Edit')} onClick={onEdit}>
              <Pencil className="h-4 w-4" />
            </button>
          )}
          {onDelete && (
            <button className="btn-ghost !px-2 text-muted hover:text-red-500" aria-label={t('Löschen', 'Delete')} onClick={onDelete}>
              <Trash2 className="h-4 w-4" />
            </button>
          )}
          <button className="btn-primary" onClick={onStart} disabled={steps.length === 0}>
            <Play className="h-4 w-4" /> Start
          </button>
        </div>
      </div>
    </article>
  )
}

type RoutineData = Omit<SavedRoutine, 'id' | 'createdAt' | 'updatedAt' | 'kind'>

function RoutineBuilder({
  routine,
  onSave,
  onCancel,
}: {
  routine: SavedRoutine | null
  onSave: (d: RoutineData) => void
  onCancel: () => void
}) {
  const t = useT()
  const [name, setName] = useState(routine?.name ?? '')
  const [description, setDescription] = useState(routine?.description ?? '')
  const [moves, setMoves] = useState<MoveDef[]>(routine?.moves ?? [{ name: '', seconds: 30, bilateral: false }])

  const setMove = (i: number, patch: Partial<MoveDef>) =>
    setMoves((ms) => ms.map((m, idx) => (idx === i ? { ...m, ...patch } : m)))
  const addMove = () => setMoves((ms) => [...ms, { name: '', seconds: 30, bilateral: false }])
  const removeMove = (i: number) => setMoves((ms) => ms.filter((_, idx) => idx !== i))

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const clean = moves.filter((m) => m.name.trim() && m.seconds > 0).map((m) => ({
      name: m.name.trim(),
      seconds: Number(m.seconds),
      bilateral: m.bilateral || undefined,
    }))
    if (!name.trim() || clean.length === 0) return
    onSave({ name: name.trim(), description: description.trim() || undefined, moves: clean })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block text-sm">
        <span className="text-muted">{t('Name', 'Name')}</span>
        <input className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} autoFocus placeholder={t('z.B. Morgen-Routine', 'e.g. morning routine')} />
      </label>
      <label className="block text-sm">
        <span className="text-muted">{t('Beschreibung (optional)', 'Description (optional)')}</span>
        <input className="input mt-1" value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>

      <div>
        <span className="text-sm text-muted">{t('Übungen', 'Exercises')}</span>
        <div className="mt-1 space-y-2">
          {moves.map((m, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                className="input flex-1"
                placeholder={t('Übung', 'Exercise')}
                value={m.name}
                onChange={(e) => setMove(i, { name: e.target.value })}
              />
              <input
                type="number"
                min="5"
                step="5"
                className="input w-16"
                value={m.seconds}
                onChange={(e) => setMove(i, { seconds: Number(e.target.value) })}
                aria-label={t('Sekunden', 'Seconds')}
              />
              <label className="flex items-center gap-1 text-xs text-muted" title={t('Links/Rechts', 'Left/Right')}>
                <input type="checkbox" checked={!!m.bilateral} onChange={(e) => setMove(i, { bilateral: e.target.checked })} />
                {t('L/R', 'L/R')}
              </label>
              <button type="button" className="text-muted hover:text-red-500" onClick={() => removeMove(i)} aria-label={t('Übung entfernen', 'Remove exercise')}>
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <button type="button" className="btn-ghost mt-2 !px-3" onClick={addMove}>
          <Plus className="h-4 w-4" /> {t('Übung', 'Exercise')}
        </button>
      </div>

      <div className="flex justify-end gap-2 pt-1">
        <button type="button" className="btn-ghost" onClick={onCancel}>
          {t('Abbrechen', 'Cancel')}
        </button>
        <button type="submit" className="btn-primary">
          {t('Speichern', 'Save')}
        </button>
      </div>
    </form>
  )
}
