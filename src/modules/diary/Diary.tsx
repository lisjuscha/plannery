import { useMemo, useState } from 'react'
import { orderBy } from 'firebase/firestore'
import { Plus, Trash2, BookHeart, RefreshCw, Lightbulb, Search, ImagePlus, X } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { Lightbox } from '@/components/ui/Lightbox'
import { toast } from '@/components/ui/toast'
import { Page } from '@/components/ui/Page'
import { cn } from '@/lib/cn'
import { compressImage } from '@/lib/image'
import { useT, useLang } from '@/i18n'
import { formatLong, todayKey } from '@/lib/date'
import { JOURNAL_PROMPTS } from '@/content/journalPrompts'
import { BIBLE_PROMPTS } from '@/content/biblePrompts'
import { useDiaryPromptMode, setDiaryPromptMode } from '@/app/contentPrefs'
import { MOODS, moodOf, type DiaryEntry, type MoodKey } from './types'

type DiaryFilter = 'all' | 'photos' | 'text'

export function Diary() {
  const t = useT()
  const { items, loading, add, update, remove } = useRepo<DiaryEntry>('diaryEntries', [orderBy('date', 'desc')])
  const [editing, setEditing] = useState<DiaryEntry | null>(null)
  const [creating, setCreating] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<DiaryFilter>('all')
  const [zoom, setZoom] = useState<string | null>(null)

  const close = () => {
    setCreating(false)
    setEditing(null)
  }

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((e) => {
      if (filter === 'photos' && !e.image) return false
      if (filter === 'text' && e.image) return false
      if (!q) return true
      return (e.title ?? '').toLowerCase().includes(q) || e.text.toLowerCase().includes(q)
    })
  }, [items, query, filter])

  const chips: { key: DiaryFilter; label: string }[] = [
    { key: 'all', label: t('Alle', 'All') },
    { key: 'photos', label: t('Fotos', 'Photos') },
    { key: 'text', label: t('Text', 'Text') },
  ]

  return (
    <Page
      title="Journal"
      subtitle={t('Dein Tagebuch', 'Your journal')}
      action={
        <button className="btn-primary" onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" /> {t('Eintrag', 'Entry')}
        </button>
      }
    >
      {/* search + filter */}
      <div className="mb-4 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            className="input pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Einträge durchsuchen', 'Search entries')}
          />
        </div>
        <div className="flex gap-2">
          {chips.map((c) => (
            <button
              key={c.key}
              onClick={() => setFilter(c.key)}
              className={cn('rounded-full border px-3 py-1 text-sm transition-colors', filter === c.key ? 'border-accent bg-accent text-white' : 'border-line text-muted')}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {!loading && items.length === 0 && (
        <EmptyState
          icon={<BookHeart className="h-8 w-8" />}
          title={t('Noch kein Eintrag', 'No entry yet')}
          hint={t('Halte fest, wie dein Tag war, mit Stimmung, Foto und Gedanken.', 'Capture how your day was, with mood, a photo and thoughts.')}
        />
      )}

      {items.length > 0 && shown.length === 0 && (
        <p className="py-10 text-center text-sm text-muted">{t('Nichts gefunden.', 'Nothing found.')}</p>
      )}

      {/* Masonry memory feed */}
      <div className="columns-2 gap-3 [column-fill:_balance]">
        {shown.map((e) => {
          const m = moodOf(e.mood)
          return (
            <article key={e.id} className="mb-3 break-inside-avoid overflow-hidden rounded-2xl border border-line bg-card shadow-soft">
              {e.image && (
                <button type="button" onClick={() => setZoom(e.image!)} className="block w-full" aria-label={t('Foto ansehen', 'View photo')}>
                  <img src={e.image} alt="" className="w-full object-cover" />
                </button>
              )}
              <button type="button" onClick={() => setEditing(e)} className="block w-full p-3 text-left">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] text-muted">{formatLong(e.date)}</p>
                  {m && <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${m.dot}`} aria-label={t(m.label, m.labelEn)} />}
                </div>
                {e.title && <h3 className="mt-0.5 text-base leading-snug">{e.title}</h3>}
                {e.text && <p className="mt-1 line-clamp-6 whitespace-pre-wrap text-sm text-ink/90">{e.text}</p>}
              </button>
            </article>
          )
        })}
      </div>

      <Modal open={creating || !!editing} onClose={close} title={editing ? t('Eintrag bearbeiten', 'Edit entry') : t('Neuer Eintrag', 'New entry')}>
        <DiaryForm
          key={editing?.id ?? 'new'}
          entry={editing}
          onDelete={
            editing
              ? async () => {
                  try {
                    await remove(editing.id)
                    toast(t('Eintrag gelöscht', 'Entry deleted'))
                    close()
                  } catch (err) {
                    toast(err instanceof Error ? err.message : t('Löschen fehlgeschlagen', 'Delete failed'), 'error')
                  }
                }
              : undefined
          }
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

      {zoom && <Lightbox src={zoom} onClose={() => setZoom(null)} />}
    </Page>
  )
}

type DiaryData = Omit<DiaryEntry, 'id' | 'createdAt' | 'updatedAt'>

function DiaryForm({
  entry,
  onSave,
  onCancel,
  onDelete,
}: {
  entry: DiaryEntry | null
  onSave: (data: DiaryData) => void
  onCancel: () => void
  onDelete?: () => void
}) {
  const t = useT()
  const lang = useLang()
  const promptMode = useDiaryPromptMode()
  const prompts = (promptMode === 'bible' ? BIBLE_PROMPTS : JOURNAL_PROMPTS)[lang]
  const [date, setDate] = useState(entry?.date ?? todayKey())
  const [mood, setMood] = useState<MoodKey | undefined>(entry?.mood)
  const [title, setTitle] = useState(entry?.title ?? '')
  const [text, setText] = useState(entry?.text ?? '')
  const [image, setImage] = useState<string | undefined>(entry?.image)
  const [busy, setBusy] = useState(false)
  const [prompt, setPrompt] = useState(() => Math.floor(Math.random() * 997))
  const currentPrompt = prompts[prompt % prompts.length]

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    try {
      setImage(await compressImage(file))
    } catch {
      toast(t('Bild konnte nicht geladen werden', 'Could not load image'), 'error')
    } finally {
      setBusy(false)
      e.target.value = ''
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    onSave({
      date,
      mood,
      title: title.trim() || undefined,
      text: text.trim(),
      image,
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block text-sm">
        <span className="text-muted">{t('Datum', 'Date')}</span>
        <input type="date" className="input mt-1" value={date} onChange={(e) => setDate(e.target.value)} />
      </label>

      {/* Photo */}
      <div className="text-sm">
        <span className="text-muted">{t('Foto (optional)', 'Photo (optional)')}</span>
        {image ? (
          <div className="relative mt-1 overflow-hidden rounded-xl border border-line">
            <img src={image} alt="" className="max-h-56 w-full object-contain" />
            <button
              type="button"
              onClick={() => setImage(undefined)}
              className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white"
              aria-label={t('Foto entfernen', 'Remove photo')}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-line py-4 text-muted">
            <ImagePlus className="h-5 w-5" />
            {busy ? t('Verarbeite…', 'Processing…') : t('Foto hinzufügen', 'Add photo')}
            <input type="file" accept="image/*" className="hidden" onChange={onFile} disabled={busy} />
          </label>
        )}
      </div>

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
      <div className="flex items-center justify-between gap-2 pt-1">
        {onDelete ? (
          <button type="button" className="btn-ghost text-sm text-muted hover:text-red-500" onClick={onDelete}>
            <Trash2 className="h-4 w-4" /> {t('Löschen', 'Delete')}
          </button>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <button type="button" className="btn-ghost" onClick={onCancel}>
            {t('Abbrechen', 'Cancel')}
          </button>
          <button type="submit" className="btn-primary">
            {t('Speichern', 'Save')}
          </button>
        </div>
      </div>
    </form>
  )
}
