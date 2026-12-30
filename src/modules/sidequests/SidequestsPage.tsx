import { useMemo, useState } from 'react'
import { orderBy } from 'firebase/firestore'
import { Plus, Trash2, Compass, X, ImagePlus, Link as LinkIcon } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { Lightbox } from '@/components/ui/Lightbox'
import { Page } from '@/components/ui/Page'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/cn'
import { compressImage } from '@/lib/image'
import { useT, useLang } from '@/i18n'
import { STATUS_DOT, STATUS_LABEL, STATUSES, TYPE_LABEL, TYPES, type QuestStatus, type QuestType, type Sidequest } from './types'

type TypeFilter = 'all' | QuestType
type StatusFilter = 'all' | QuestStatus

export function SidequestsPage() {
  const t = useT()
  const lang = useLang()
  const { items, loading, add, update, remove } = useRepo<Sidequest>('sidequests', [orderBy('createdAt', 'desc')])
  const [editing, setEditing] = useState<Sidequest | null>(null)
  const [creating, setCreating] = useState(false)
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [zoom, setZoom] = useState<string | null>(null)

  const close = () => {
    setCreating(false)
    setEditing(null)
  }

  const shown = useMemo(
    () =>
      items.filter((e) => {
        if (typeFilter !== 'all' && e.type !== typeFilter) return false
        if (statusFilter !== 'all' && e.status !== statusFilter) return false
        return true
      }),
    [items, typeFilter, statusFilter],
  )

  const typeChips: { key: TypeFilter; label: string }[] = [
    { key: 'all', label: t('Alle', 'All') },
    ...TYPES.map((ty) => ({ key: ty as TypeFilter, label: TYPE_LABEL[ty][lang] })),
  ]
  const statusChips: { key: StatusFilter; label: string }[] = [
    { key: 'all', label: t('Alle', 'All') },
    ...STATUSES.map((s) => ({ key: s as StatusFilter, label: STATUS_LABEL[s][lang] })),
  ]

  return (
    <Page
      title="Sidequests"
      subtitle={t('Erlebnisse & Neugier', 'Adventures & curiosity')}
      action={
        <button className="btn-primary" onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" /> {t('Eintrag', 'Entry')}
        </button>
      }
    >
      {/* filters */}
      <div className="mb-4 space-y-2">
        <div className="flex flex-wrap gap-2">
          {typeChips.map((c) => (
            <button
              key={c.key}
              onClick={() => setTypeFilter(c.key)}
              className={cn('rounded-full border px-3 py-1 text-sm transition-colors', typeFilter === c.key ? 'border-accent bg-accent text-white' : 'border-line text-muted')}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {statusChips.map((c) => (
            <button
              key={c.key}
              onClick={() => setStatusFilter(c.key)}
              className={cn('rounded-full border px-3 py-1 text-xs transition-colors', statusFilter === c.key ? 'border-accent bg-accent text-white' : 'border-line text-muted')}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {!loading && items.length === 0 && (
        <EmptyState
          icon={<Compass className="h-8 w-8" />}
          title={t('Noch nichts gesammelt', 'Nothing collected yet')}
          hint={t('Sammle Sidequests, die du erleben willst, und Dinge, die dich neugierig machen.', 'Collect sidequests you want to experience and things that spark your curiosity.')}
        />
      )}

      {items.length > 0 && shown.length === 0 && <p className="py-10 text-center text-sm text-muted">{t('Nichts gefunden.', 'Nothing found.')}</p>}

      {/* masonry card grid */}
      <div className="columns-2 gap-3 [column-fill:_balance]">
        {shown.map((e) => (
          <article key={e.id} className="mb-3 break-inside-avoid overflow-hidden rounded-2xl border border-line bg-card shadow-soft">
            {e.image && (
              <button type="button" onClick={() => setZoom(e.image!)} className="block w-full" aria-label={t('Foto ansehen', 'View photo')}>
                <img src={e.image} alt="" className="w-full object-cover" />
              </button>
            )}
            <button type="button" onClick={() => setEditing(e)} className="block w-full p-3 text-left">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] uppercase tracking-[0.14em] text-accent/70">{TYPE_LABEL[e.type][lang]}</span>
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${STATUS_DOT[e.status]}`} aria-label={STATUS_LABEL[e.status][lang]} />
              </div>
              <h3 className="mt-0.5 text-base leading-snug">{e.title}</h3>
              {e.category && <p className="mt-1 text-xs text-muted">{e.category}</p>}
              {e.note && <p className="mt-1 line-clamp-5 whitespace-pre-wrap text-sm text-ink/90">{e.note}</p>}
            </button>
            {e.link && (
              <a
                href={e.link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 border-t border-line px-3 py-2 text-xs text-accent"
              >
                <LinkIcon className="h-3.5 w-3.5" /> {t('Link öffnen', 'Open link')}
              </a>
            )}
          </article>
        ))}
      </div>

      <Modal open={creating || !!editing} onClose={close} title={editing ? t('Eintrag bearbeiten', 'Edit entry') : t('Neuer Eintrag', 'New entry')}>
        <QuestForm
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

type QuestData = Omit<Sidequest, 'id' | 'createdAt' | 'updatedAt'>

function QuestForm({
  entry,
  onSave,
  onCancel,
  onDelete,
}: {
  entry: Sidequest | null
  onSave: (data: QuestData) => void
  onCancel: () => void
  onDelete?: () => void
}) {
  const t = useT()
  const lang = useLang()
  const [title, setTitle] = useState(entry?.title ?? '')
  const [type, setType] = useState<QuestType>(entry?.type ?? 'sidequest')
  const [status, setStatus] = useState<QuestStatus>(entry?.status ?? 'idea')
  const [category, setCategory] = useState(entry?.category ?? '')
  const [note, setNote] = useState(entry?.note ?? '')
  const [link, setLink] = useState(entry?.link ?? '')
  const [image, setImage] = useState<string | undefined>(entry?.image)
  const [busy, setBusy] = useState(false)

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
    if (!title.trim()) return
    onSave({
      title: title.trim(),
      type,
      status,
      category: category.trim() || undefined,
      note: note.trim() || undefined,
      link: link.trim() || undefined,
      image,
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block text-sm">
        <span className="text-muted">{t('Titel', 'Title')}</span>
        <input className="input mt-1" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus placeholder={t('z.B. Nordlichter sehen', 'e.g. see the northern lights')} />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm">
          <span className="text-muted">{t('Art', 'Type')}</span>
          <select className="input mt-1" value={type} onChange={(e) => setType(e.target.value as QuestType)}>
            {TYPES.map((ty) => (
              <option key={ty} value={ty}>
                {TYPE_LABEL[ty][lang]}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t('Status', 'Status')}</span>
          <select className="input mt-1" value={status} onChange={(e) => setStatus(e.target.value as QuestStatus)}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s][lang]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block text-sm">
        <span className="text-muted">{t('Kategorie (optional)', 'Category (optional)')}</span>
        <input className="input mt-1" value={category} onChange={(e) => setCategory(e.target.value)} placeholder={t('z.B. Reise, Lernen, Kreativ', 'e.g. travel, learning, creative')} />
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

      <label className="block text-sm">
        <span className="text-muted">{t('Notiz (optional)', 'Note (optional)')}</span>
        <textarea className="input mt-1 min-h-24" value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('Was reizt dich daran?', 'What draws you to it?')} />
      </label>

      <label className="block text-sm">
        <span className="text-muted">{t('Link (optional)', 'Link (optional)')}</span>
        <input className="input mt-1" type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" />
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
