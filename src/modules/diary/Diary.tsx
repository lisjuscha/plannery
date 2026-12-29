import { useState } from 'react'
import { orderBy } from 'firebase/firestore'
import { Plus, Pencil, Trash2, BookHeart, RefreshCw, Lightbulb } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { Page } from '@/components/ui/Page'
import { useT, useLang } from '@/i18n'
import { formatLong, todayKey } from '@/lib/date'
import { JOURNAL_PROMPTS } from '@/content/journalPrompts'
import { BIBLE_PROMPTS } from '@/content/biblePrompts'
import { useDiaryPromptMode, setDiaryPromptMode } from '@/app/contentPrefs'
import { MOODS, moodOf, type DiaryEntry, type MoodKey } from './types'

export function Diary() {
  const t = useT()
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
      subtitle={t('Dein Tagebuch', 'Your journal')}
      action={
        <button className="btn-primary" onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" /> {t('Eintrag', 'Entry')}
        </button>
      }
    >
      {!loading && items.length === 0 && (
        <EmptyState
          icon={<BookHeart className="h-8 w-8" />}
          title={t('Noch kein Eintrag', 'No entry yet')}
          hint={t('Halte fest, wie dein Tag war — mit Stimmung und Gedanken.', 'Capture how your day was — with mood and thoughts.')}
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
                      {t(m.label, m.labelEn)}
                    </span>
                  )}
                  <button className="btn-ghost !px-2" aria-label={t('Bearbeiten', 'Edit')} onClick={() => setEditing(e)}>
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    className="btn-ghost !px-2 text-muted hover:text-red-500"
                    aria-label={t('Löschen', 'Delete')}
                    onClick={async () => {
                      try {
                        await remove(e.id)
                        toast(t('Eintrag gelöscht', 'Entry deleted'))
                      } catch (err) {
                        toast(err instanceof Error ? err.message : t('Löschen fehlgeschlagen', 'Delete failed'), 'error')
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

      <Modal open={creating || !!editing} onClose={close} title={editing ? t('Eintrag bearbeiten', 'Edit entry') : t('Neuer Eintrag', 'New entry')}>
        <DiaryForm
          key={editing?.id ?? 'new'}
          entry={editing}
          onCancel={close}
          onSave={async (data) => {
            try {
              if (editing) await update(editing.id, data)
              else await add(data)
              toast(editing ? t('Eintrag aktualisiert', 'Entry updated') : t('Eintrag gespeichert', 'Entry saved'))
              close()
            } catch (err) {
              toast(err instanceof Error ? err.message : t('Speichern fehlgeschlagen', 'Save failed'), 'error')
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
  const t = useT()
  const lang = useLang()
  const promptMode = useDiaryPromptMode()
  const prompts = (promptMode === 'bible' ? BIBLE_PROMPTS : JOURNAL_PROMPTS)[lang]
  const [date, setDate] = useState(entry?.date ?? todayKey())
  const [mood, setMood] = useState<MoodKey | undefined>(entry?.mood)
  const [title, setTitle] = useState(entry?.title ?? '')
  const [text, setText] = useState(entry?.text ?? '')
  const [prompt, setPrompt] = useState(() => Math.floor(Math.random() * 997))
  const currentPrompt = prompts[prompt % prompts.length]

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
        <span className="text-muted">{t('Datum', 'Date')}</span>
        <input type="date" className="input mt-1" value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      <div className="text-sm">
        <span className="text-muted">{t('Stimmung', 'Mood')}</span>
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
              {t(m.label, m.labelEn)}
            </button>
          ))}
        </div>
      </div>
      <label className="block text-sm">
        <span className="text-muted">{t('Titel (optional)', 'Title (optional)')}</span>
        <input className="input mt-1" value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <div className="rounded-xl border border-line bg-surface p-3">
        <div className="mb-2 inline-flex rounded-full border border-line bg-card p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setDiaryPromptMode('journal')}
            className={`rounded-full px-3 py-1 transition-colors ${promptMode === 'journal' ? 'bg-accent text-white' : 'text-muted'}`}
          >
            {t('Journal-Impuls', 'Journal prompt')}
          </button>
          <button
            type="button"
            onClick={() => setDiaryPromptMode('bible')}
            className={`rounded-full px-3 py-1 transition-colors ${promptMode === 'bible' ? 'bg-accent text-white' : 'text-muted'}`}
          >
            {t('Bibel-Impuls', 'Bible prompt')}
          </button>
        </div>
        <div className="flex items-start gap-2">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <p className="flex-1 text-sm italic text-muted">{currentPrompt}</p>
          <button
            type="button"
            onClick={() => setPrompt((p) => p + 1)}
            className="shrink-0 text-muted hover:text-ink"
            aria-label={t('Anderer Impuls', 'Another prompt')}
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => setText((v) => (v ? `${v}\n\n${currentPrompt}\n` : `${currentPrompt}\n`))}
          className="mt-2 text-xs text-accent hover:underline"
        >
          {t('Als Startpunkt übernehmen', 'Use as a starting point')}
        </button>
      </div>

      <label className="block text-sm">
        <span className="text-muted">{t('Dein Eintrag', 'Your entry')}</span>
        <textarea
          className="input mt-1 min-h-40"
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoFocus
          placeholder={t('Wie war dein Tag?', 'How was your day?')}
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
