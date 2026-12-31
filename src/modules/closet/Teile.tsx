import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Shirt, ImagePlus } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/cn'
import { useT } from '@/i18n'
import { compressImage } from '@/lib/image'
import { removeBg } from '@/lib/removeBg'
import { Lightbox } from '@/components/ui/Lightbox'
import {
  CLOTHING_CATEGORIES,
  SEASONS,
  CATEGORY_EN,
  SEASON_EN,
  type ClosetItem,
  type ClothingCategory,
  type Season,
} from './types'

/** Effective seasons of an item: the new multi-field, else the legacy single field. */
function itemSeasons(it: ClosetItem): Season[] {
  return it.seasons ?? (it.season ? [it.season] : [])
}

export function Teile() {
  const t = useT()
  const { items, loading, add, update, remove } = useRepo<ClosetItem>('closetItems')
  const [editing, setEditing] = useState<ClosetItem | null>(null)
  const [creating, setCreating] = useState(false)
  const [filter, setFilter] = useState<ClothingCategory | 'Alle'>('Alle')
  const [zoom, setZoom] = useState<string | null>(null)

  const shown = useMemo(
    () => (filter === 'Alle' ? items : items.filter((i) => i.category === filter)),
    [items, filter],
  )
  const close = () => {
    setCreating(false)
    setEditing(null)
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-2">
        <select
          className="input w-auto"
          value={filter}
          onChange={(e) => setFilter(e.target.value as ClothingCategory | 'Alle')}
        >
          <option value="Alle">{t('Alle', 'All')} ({items.length})</option>
          {CLOTHING_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {t(c, CATEGORY_EN[c])}
            </option>
          ))}
        </select>
        <button className="btn-primary" onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" /> {t('Teil', 'Item')}
        </button>
      </div>

      {!loading && items.length === 0 && (
        <EmptyState
          icon={<Shirt className="h-8 w-8" />}
          title={t('Noch keine Teile', 'No items yet')}
          hint={t('Füge Kleidungsstücke mit Foto hinzu. Daraus baust du später Outfits.', 'Add clothing items with photos. You’ll build outfits from them later.')}
        />
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {shown.map((it) => (
          <div key={it.id} className="card overflow-hidden">
            <div className="aspect-square bg-surface">
              {it.image ? (
                <button type="button" onClick={() => setZoom(it.image!)} className="block h-full w-full" aria-label={t('Bild ansehen', 'View photo')}>
                  <img src={it.image} alt={it.name} className="h-full w-full object-contain" />
                </button>
              ) : (
                <div className="flex h-full w-full items-center justify-center text-line">
                  <Shirt className="h-10 w-10" />
                </div>
              )}
            </div>
            <div className="flex items-start justify-between gap-1 p-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{it.name}</p>
                <p className="truncate text-xs text-muted">
                  {t(it.category, CATEGORY_EN[it.category])}
                  {it.color ? ` · ${it.color}` : ''}
                  {itemSeasons(it).length > 0 ? ` · ${itemSeasons(it).map((s) => t(s, SEASON_EN[s])).join(', ')}` : ''}
                </p>
              </div>
              <div className="flex shrink-0">
                <button className="btn-ghost !px-1.5" aria-label={t('Bearbeiten', 'Edit')} onClick={() => setEditing(it)}>
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  className="btn-ghost !px-1.5 text-muted hover:text-red-500"
                  aria-label={t('Löschen', 'Delete')}
                  onClick={() => remove(it.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={creating || !!editing} onClose={close} title={editing ? t('Teil bearbeiten', 'Edit item') : t('Neues Teil', 'New item')}>
        <ItemForm
          key={editing?.id ?? 'new'}
          item={editing}
          onCancel={close}
          onSave={async (data) => {
            try {
              if (editing) await update(editing.id, data)
              else await add(data)
              toast(t('Teil gespeichert', 'Item saved'))
              close()
            } catch (e) {
              toast(e instanceof Error ? e.message : t('Speichern fehlgeschlagen', 'Save failed'), 'error')
            }
          }}
        />
      </Modal>
      {zoom && <Lightbox src={zoom} onClose={() => setZoom(null)} />}
    </div>
  )
}

type ItemData = Omit<ClosetItem, 'id' | 'createdAt' | 'updatedAt'>

function ItemForm({
  item,
  onSave,
  onCancel,
}: {
  item: ClosetItem | null
  onSave: (d: ItemData) => void
  onCancel: () => void
}) {
  const t = useT()
  const [name, setName] = useState(item?.name ?? '')
  const [category, setCategory] = useState<ClothingCategory>(item?.category ?? 'Oberteile')
  const [color, setColor] = useState(item?.color ?? '')
  const [seasons, setSeasons] = useState<Season[]>(item ? itemSeasons(item) : [])
  const [image, setImage] = useState<string | undefined>(item?.image)
  const [busy, setBusy] = useState(false)
  const [saving, setSaving] = useState(false)
  const [cutout, setCutout] = useState(true)

  const toggleSeason = (s: Season) =>
    setSeasons((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    try {
      setImage(cutout ? await removeBg(file) : await compressImage(file))
    } catch {
      // Background removal can fail (e.g. model load) → fall back to the plain photo.
      try {
        setImage(await compressImage(file))
        if (cutout) toast(t('Freistellen nicht möglich - Foto unverändert übernommen.', 'Couldn’t cut out - kept the plain photo.'))
      } catch {
        toast(t('Bild konnte nicht verarbeitet werden', 'Could not process image'), 'error')
      }
    } finally {
      setBusy(false)
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (saving || !name.trim()) return
    setSaving(true)
    try {
      await onSave({
        name: name.trim(),
        category,
        color: color.trim() || undefined,
        seasons: seasons.length ? seasons : undefined,
        image,
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-3"
      onKeyDown={(e) => {
        // Enter in a single-line field must not submit (and never double-save).
        if (e.key === 'Enter' && (e.target as HTMLElement).tagName !== 'TEXTAREA') e.preventDefault()
      }}
    >
      <div className="flex items-center gap-3">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface">
          {image ? (
            <img src={image} alt="" className="h-full w-full object-contain" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-line">
              <Shirt className="h-8 w-8" />
            </div>
          )}
        </div>
        <label className="btn-ghost cursor-pointer">
          <ImagePlus className="h-4 w-4" /> {busy ? t('Verarbeite…', 'Processing…') : image ? t('Foto ändern', 'Change photo') : t('Foto wählen', 'Choose photo')}
          <input type="file" accept="image/*" hidden onChange={onFile} disabled={busy} />
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm text-muted">
        <input type="checkbox" checked={cutout} onChange={(e) => setCutout(e.target.checked)} className="h-4 w-4 accent-accent" />
        {t('Hintergrund automatisch entfernen', 'Remove background automatically')}
      </label>
      <label className="block text-sm">
        <span className="text-muted">{t('Name', 'Name')}</span>
        <input className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} autoFocus placeholder={t('z.B. Leinenhemd beige', 'e.g. beige linen shirt')} />
      </label>
      <label className="block text-sm">
        <span className="text-muted">{t('Kategorie', 'Category')}</span>
        <select className="input mt-1" value={category} onChange={(e) => setCategory(e.target.value as ClothingCategory)}>
          {CLOTHING_CATEGORIES.map((c) => (
            <option key={c} value={c}>{t(c, CATEGORY_EN[c])}</option>
          ))}
        </select>
      </label>
      <div className="text-sm">
        <span className="text-muted">{t('Saison (mehrere möglich)', 'Season (multiple)')}</span>
        <div className="mt-1 flex flex-wrap gap-2">
          {SEASONS.map((s) => {
            const on = seasons.includes(s)
            return (
              <button
                type="button"
                key={s}
                onClick={() => toggleSeason(s)}
                aria-pressed={on}
                className={cn(
                  'rounded-full border px-3 py-1 text-sm transition-colors',
                  on ? 'border-accent bg-accent text-white' : 'border-line text-muted hover:text-ink',
                )}
              >
                {t(s, SEASON_EN[s])}
              </button>
            )
          })}
        </div>
      </div>
      <label className="block text-sm">
        <span className="text-muted">{t('Farbe (optional)', 'Color (optional)')}</span>
        <input className="input mt-1" value={color} onChange={(e) => setColor(e.target.value)} placeholder={t('z.B. beige', 'e.g. beige')} />
      </label>
      <div className="flex justify-end gap-2 pt-1">
        <button type="button" className="btn-ghost" onClick={onCancel}>
          {t('Abbrechen', 'Cancel')}
        </button>
        <button type="submit" className="btn-primary" disabled={busy || saving}>
          {saving ? t('Speichere…', 'Saving…') : t('Speichern', 'Save')}
        </button>
      </div>
    </form>
  )
}
