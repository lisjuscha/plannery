import { useState } from 'react'
import { Plus, Pencil, Trash2, Dumbbell, Clock, Sparkles, X } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Page } from '@/components/ui/Page'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { formatLong } from '@/lib/date'
import { useT } from '@/i18n'
import type { Workout } from '@/modules/wellness/types'
import { WORKOUT_PRESETS, type WorkoutPreset } from './presets'

const TYPES = ['Kraft', 'Cardio', 'Yoga', 'Pilates', 'Laufen', 'Mobility', 'Sonstiges']

/** English display labels. Stored `type` values stay the German strings (backward compatible). */
const WORKOUT_TYPE_EN: Record<string, string> = {
  Kraft: 'Strength',
  Cardio: 'Cardio',
  Yoga: 'Yoga',
  Pilates: 'Pilates',
  Laufen: 'Running',
  Mobility: 'Mobility',
  Sonstiges: 'Other',
}

type WorkoutData = Omit<Workout, 'id' | 'createdAt' | 'updatedAt'>

export function Workouts() {
  const t = useT()
  const { items, loading, add, update, remove } = useRepo<Workout>('workouts')
  const [editing, setEditing] = useState<Workout | null>(null)
  const [creating, setCreating] = useState(false)
  const [presets, setPresets] = useState(false)

  async function addPreset(p: WorkoutPreset) {
    try {
      await add({ title: p.title, type: p.type, durationMin: p.durationMin, notes: p.notes } as WorkoutData)
      toast(t('Workout hinzugefügt', 'Workout added'))
    } catch (e) {
      toast(e instanceof Error ? e.message : t('Fehler', 'Error'), 'error')
    }
  }

  return (
    <Page title="Sport" subtitle={t('Training planen und tracken', 'Plan and track your training')}>
      <div className="mb-4 flex justify-end gap-2">
        <button className="btn-ghost" onClick={() => setPresets(true)}>
          <Sparkles className="h-4 w-4" /> {t('Starter laden', 'Load starters')}
        </button>
        <button className="btn-primary" onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" /> {t('Workout', 'Workout')}
        </button>
      </div>

      {!loading && items.length === 0 && (
        <EmptyState
          icon={<Dumbbell className="h-8 w-8" />}
          title={t('Noch keine Workouts', 'No workouts yet')}
          hint={t('Plane dein Training oder lade dir ein paar Starter.', 'Plan your training or load a few starters.')}
        />
      )}

      <div className="space-y-3">
        {items.map((w) => (
          <article key={w.id} className="card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg">{w.title}</h3>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                  {w.type && <span className="rounded-full bg-accent-soft px-2 py-0.5">{t(w.type, WORKOUT_TYPE_EN[w.type] ?? w.type)}</span>}
                  {w.durationMin != null && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {w.durationMin} min
                    </span>
                  )}
                  {w.day && <span>{formatLong(w.day)}</span>}
                </div>
              </div>
              <div className="flex shrink-0 gap-1">
                <button className="btn-ghost !px-2" aria-label={t('Bearbeiten', 'Edit')} onClick={() => setEditing(w)}>
                  <Pencil className="h-4 w-4" />
                </button>
                <button className="btn-ghost !px-2 text-muted hover:text-red-500" aria-label={t('Löschen', 'Delete')} onClick={() => remove(w.id)}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            {w.notes && <p className="mt-2 whitespace-pre-wrap text-sm text-ink/90">{w.notes}</p>}
          </article>
        ))}
      </div>

      <Modal
        open={creating || !!editing}
        onClose={() => {
          setCreating(false)
          setEditing(null)
        }}
        title={editing ? t('Workout bearbeiten', 'Edit workout') : t('Neues Workout', 'New workout')}
      >
        <WorkoutForm
          key={editing?.id ?? 'new'}
          workout={editing}
          onCancel={() => {
            setCreating(false)
            setEditing(null)
          }}
          onSave={async (data) => {
            try {
              if (editing) await update(editing.id, data)
              else await add(data)
              toast(editing ? t('Workout aktualisiert', 'Workout updated') : t('Workout gespeichert', 'Workout saved'))
              setCreating(false)
              setEditing(null)
            } catch (e) {
              toast(e instanceof Error ? e.message : t('Speichern fehlgeschlagen', 'Could not save'), 'error')
            }
          }}
        />
      </Modal>

      {presets && <PresetSheet onAdd={addPreset} onClose={() => setPresets(false)} />}
    </Page>
  )
}

function PresetSheet({ onAdd, onClose }: { onAdd: (p: WorkoutPreset) => void; onClose: () => void }) {
  const t = useT()
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-card p-5 pb-8 shadow-soft sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-xl">{t('Starter-Workouts', 'Starter workouts')}</h3>
          <button onClick={onClose} className="btn-ghost !px-2" aria-label={t('Schließen', 'Close')}>
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mb-3 text-sm text-muted">{t('Tippe ein Workout an, um es zu übernehmen.', 'Tap a workout to add it.')}</p>
        <div className="space-y-2">
          {WORKOUT_PRESETS.map((p) => (
            <button
              key={p.title}
              onClick={() => onAdd(p)}
              className="flex w-full items-center gap-3 rounded-xl border border-line p-3 text-left transition-colors hover:bg-accent-soft/50"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft/60 text-accent">
                <Dumbbell className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{p.title}</span>
                <span className="block text-xs text-muted">
                  {p.type ? t(p.type, WORKOUT_TYPE_EN[p.type] ?? p.type) : ''}
                  {p.durationMin ? ` · ${p.durationMin} min` : ''}
                </span>
              </span>
              <Plus className="h-4 w-4 shrink-0 text-accent" />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function WorkoutForm({
  workout,
  onSave,
  onCancel,
}: {
  workout: Workout | null
  onSave: (data: WorkoutData) => void
  onCancel: () => void
}) {
  const t = useT()
  const [title, setTitle] = useState(workout?.title ?? '')
  const [type, setType] = useState(workout?.type ?? '')
  const [duration, setDuration] = useState(workout?.durationMin?.toString() ?? '')
  const [day, setDay] = useState(workout?.day ?? '')
  const [notes, setNotes] = useState(workout?.notes ?? '')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    onSave({
      title: title.trim(),
      type: type || undefined,
      durationMin: duration ? Number(duration) : undefined,
      day: day || undefined,
      notes: notes.trim() || undefined,
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block text-sm">
        <span className="text-muted">{t('Titel', 'Title')}</span>
        <input className="input mt-1" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm">
          <span className="text-muted">{t('Art', 'Type')}</span>
          <select className="input mt-1" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">{t('egal', 'Any')}</option>
            {TYPES.map((ty) => (
              <option key={ty} value={ty}>
                {t(ty, WORKOUT_TYPE_EN[ty] ?? ty)}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t('Dauer (min)', 'Duration (min)')}</span>
          <input type="number" min="1" className="input mt-1" value={duration} onChange={(e) => setDuration(e.target.value)} />
        </label>
      </div>
      <label className="block text-sm">
        <span className="text-muted">{t('Geplant für (optional)', 'Planned for (optional)')}</span>
        <input type="date" className="input mt-1" value={day} onChange={(e) => setDay(e.target.value)} />
      </label>
      <label className="block text-sm">
        <span className="text-muted">{t('Übungen / Notizen', 'Exercises / notes')}</span>
        <textarea
          className="input mt-1 min-h-24"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t('3× 12 Kniebeugen\n3× 10 Ausfallschritte\n…', '3× 12 squats\n3× 10 lunges\n…')}
        />
      </label>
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
