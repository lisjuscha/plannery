import { useState } from 'react'
import { orderBy } from 'firebase/firestore'
import { Plus, Pencil, Trash2, BookHeart, RefreshCw, Lightbulb } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { Page } from '@/components/ui/Page'
import { formatLong, todayKey } from '@/lib/date'
import { JOURNAL_PROMPTS } from '@/content/journalPrompts'
import { MOODS, moodOf, type DiaryEntry, type MoodKey } from './types'

export function Diary() {
  const { items, loading, add, update, remove } = useRepo<DiaryEntry>('diaryEntries', [
    orderBy('date', 'desc'),
  ])
  const [editing, setEditing] = useState<DiaryEntry | null>(null)
  const [creating, setCreating] = useState(false)

  const close = () => {
    setCreating(false)
    setEditing(null)
  }

  return (
    <Page
      title="Diary"
      subtitle="Dein Tagebuch"
      action={
        <button className="btn-primary" onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" /> Eintrag
        </button>
      }
    >
      {!loading && items.length === 0 && (
        <EmptyState
          icon={<BookHeart className="h-8 w-8" />}
          title="Noch kein Eintrag"
          hint="Halte fest, wie dein Tag war — mit Stimmung und Gedanken."
        />
      )}

      <div className="space-y-4">
        {items.map((e) => {
          const m = moodOf(e.mood)
          return (
            <article key={e.id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted">{formatLong(e.date)}</p>
                  {e.title && <h3 className="mt-0.5 text-lg">{e.title}</h3>}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {m && (
                    <span className="mr-1 inline-flex items-center gap-1.5 text-xs text-muted">
                      <span className={`h-2.5 w-2.5 rounded-full ${m.dot}`} />
                      {m.label}
                    </span>
                  )}
                  <button className="btn-ghost !px-2" aria-label="Bearbeiten" onClick={() => setEditing(e)}>
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    className="btn-ghost !px-2 text-muted hover:text-red-500"
                    aria-label="Löschen"
                    onClick={async () => {
                      try {
                        await remove(e.id)
                        toast('Eintrag gelöscht')
                      } catch (err) {
                        toast(err instanceof Error ? err.message : 'Löschen fehlgeschlagen', 'error')
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              {e.text && <p className="mt-2 whitespace-pre-wrap text-sm text-ink/90">{e.text}</p>}
            </article>
          )
        })}
      </div>

      <Modal open={creating || !!editing} onClose={close} title={editing ? 'Eintrag bearbeiten' : 'Neuer Eintrag'}>
        <DiaryForm
          key={editing?.id ?? 'new'}
          entry={editing}
          onCancel={close}
          onSave={async (data) => {
            try {
              if (editing) await update(editing.id, data)
              else await add(data)
              toast(editing ? 'Eintrag aktualisiert' : 'Eintrag gespeichert')
              close()
            } catch (err) {
              toast(err instanceof Error ? err.message : 'Speichern fehlgeschlagen', 'error')
            }
          }}
        />
      </Modal>
    </Page>
  )
}

type DiaryData = Omit<DiaryEntry, 'id' | 'createdAt' | 'updatedAt'>

function DiaryForm({
  entry,
  onSave,
  onCancel,
}: {
  entry: DiaryEntry | null
  onSave: (data: DiaryData) => void
  onCancel: () => void
}) {
  const [date, setDate] = useState(entry?.date ?? todayKey())
  const [mood, setMood] = useState<MoodKey | undefined>(entry?.mood)
  const [title, setTitle] = useState(entry?.title ?? '')
  const [text, setText] = useState(entry?.text ?? '')
  const [prompt, setPrompt] = useState(() => Math.floor(Math.random() * JOURNAL_PROMPTS.length))

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    onSave({
      date,
      mood,
      title: title.trim() || undefined,
      text: text.trim(),
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block text-sm">
        <span className="text-muted">Datum</span>
        <input type="date" className="input mt-1" value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      <div className="text-sm">
        <span className="text-muted">Stimmung</span>
        <div className="mt-1 flex flex-wrap gap-2">
          {MOODS.map((m) => (
            <button
              type="button"
              key={m.key}
              onClick={() => setMood(mood === m.key ? undefined : m.key)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${
                mood === m.key ? 'border-accent bg-accent-soft' : 'border-line hover:bg-accent-soft/50'
              }`}
            >
              <span className={`h-2.5 w-2.5 rounded-full ${m.dot}`} />
              {m.label}
            </button>
          ))}
        </div>
      </div>
      <label className="block text-sm">
        <span className="text-muted">Titel (optional)</span>
        <input className="input mt-1" value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <div className="rounded-xl border border-line bg-surface p-3">
        <div className="flex items-start gap-2">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <p className="flex-1 text-sm italic text-muted">{JOURNAL_PROMPTS[prompt]}</p>
          <button
            type="button"
            onClick={() => setPrompt((p) => (p + 1) % JOURNAL_PROMPTS.length)}
            className="shrink-0 text-muted hover:text-ink"
            aria-label="Anderer Impuls"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => setText((t) => (t ? `${t}\n\n${JOURNAL_PROMPTS[prompt]}\n` : `${JOURNAL_PROMPTS[prompt]}\n`))}
          className="mt-2 text-xs text-accent hover:underline"
        >
          Als Startpunkt übernehmen
        </button>
      </div>

      <label className="block text-sm">
        <span className="text-muted">Dein Eintrag</span>
        <textarea
          className="input mt-1 min-h-40"
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoFocus
          placeholder="Wie war dein Tag?"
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
