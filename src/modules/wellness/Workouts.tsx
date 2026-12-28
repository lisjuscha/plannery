import { useState } from 'react'
import { Plus, Pencil, Trash2, Dumbbell, Clock } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { formatLong } from '@/lib/date'
import type { Workout } from './types'

const TYPES = ['Kraft', 'Cardio', 'Yoga', 'Pilates', 'Laufen', 'Mobility', 'Sonstiges']

export function Workouts() {
  const { items, loading, add, update, remove } = useRepo<Workout>('workouts')
  const [editing, setEditing] = useState<Workout | null>(null)
  const [creating, setCreating] = useState(false)

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button className="btn-primary" onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" /> Workout
        </button>
      </div>

      {!loading && items.length === 0 && (
        <EmptyState
          icon={<Dumbbell className="h-8 w-8" />}
          title="Noch keine Workouts"
          hint="Plane dein Training — Kraft, Cardio, Yoga und mehr."
        />
      )}

      <div className="space-y-3">
        {items.map((w) => (
          <article key={w.id} className="card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg">{w.title}</h3>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                  {w.type && <span className="rounded-full bg-accent-soft px-2 py-0.5">{w.type}</span>}
                  {w.durationMin != null && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {w.durationMin} min
                    </span>
                  )}
                  {w.day && <span>{formatLong(w.day)}</span>}
                </div>
              </div>
              <div className="flex shrink-0 gap-1">
                <button className="btn-ghost !px-2" aria-label="Bearbeiten" onClick={() => setEditing(w)}>
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  className="btn-ghost !px-2 text-muted hover:text-red-500"
                  aria-label="Löschen"
                  onClick={() => remove(w.id)}
                >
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
        title={editing ? 'Workout bearbeiten' : 'Neues Workout'}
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
              toast(editing ? 'Workout aktualisiert' : 'Workout gespeichert')
              setCreating(false)
              setEditing(null)
            } catch (e) {
              toast(e instanceof Error ? e.message : 'Speichern fehlgeschlagen', 'error')
            }
          }}
        />
      </Modal>
    </div>
  )
}

type WorkoutData = Omit<Workout, 'id' | 'createdAt' | 'updatedAt'>

function WorkoutForm({
  workout,
  onSave,
  onCancel,
}: {
  workout: Workout | null
  onSave: (data: WorkoutData) => void
  onCancel: () => void
}) {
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
        <span className="text-muted">Titel</span>
        <input className="input mt-1" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm">
          <span className="text-muted">Art</span>
          <select className="input mt-1" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">—</option>
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-muted">Dauer (min)</span>
          <input
            type="number"
            min="1"
            className="input mt-1"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          />
        </label>
      </div>
      <label className="block text-sm">
        <span className="text-muted">Geplant für (optional)</span>
        <input type="date" className="input mt-1" value={day} onChange={(e) => setDay(e.target.value)} />
      </label>
      <label className="block text-sm">
        <span className="text-muted">Übungen / Notizen</span>
        <textarea
          className="input mt-1 min-h-24"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={'3× 12 Kniebeugen\n3× 10 Ausfallschritte\n…'}
        />
      </label>
      <div className="flex justify-end gap-2 pt-1">
        <button type="button" className="btn-ghost" onClick={onCancel}>
          Abbrechen
        </button>
        <button type="submit" className="btn-primary">
          Speichern
        </button>
      </div>
    </form>
  )
}
