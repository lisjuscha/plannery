import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Layers, Check } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { Lightbox } from '@/components/ui/Lightbox'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/cn'
import { useT } from '@/i18n'
import { formatLong } from '@/lib/date'
import type { ClosetItem, ClothingCategory, Outfit } from './types'

/** Which figure row each clothing category belongs to. */
const FIGURE_SLOTS: { key: string; cats: ClothingCategory[] }[] = [
  { key: 'top', cats: ['Oberteile', 'Jacken'] },
  { key: 'mid', cats: ['Kleider', 'Hosen', 'Röcke'] },
  { key: 'shoes', cats: ['Schuhe'] },
]
const SIDE_CATS: ClothingCategory[] = ['Accessoires', 'Sonstiges']

function FigureTile({ item, onZoom }: { item: ClosetItem; onZoom: (src: string) => void }) {
  const t = useT()
  return (
    <div className="h-16 w-16 overflow-hidden rounded-lg bg-surface" title={item.name}>
      {item.image ? (
        <button type="button" onClick={() => onZoom(item.image!)} className="block h-full w-full" aria-label={t('Bild ansehen', 'View photo')}>
          <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
        </button>
      ) : (
        <div className="flex h-full w-full items-center justify-center p-1 text-center text-[10px] text-muted">{item.name}</div>
      )}
    </div>
  )
}

function FigureLayout({ items, onZoom }: { items: ClosetItem[]; onZoom: (src: string) => void }) {
  const rows = FIGURE_SLOTS.map((slot) => ({
    key: slot.key,
    items: items.filter((it) => slot.cats.includes(it.category)),
  })).filter((r) => r.items.length > 0)
  const side = items.filter((it) => SIDE_CATS.includes(it.category))

  return (
    <div className="mt-3 flex gap-3">
      <div className="flex flex-1 flex-col items-center gap-2">
        {rows.map((r) => (
          <div key={r.key} className="flex flex-wrap justify-center gap-2">
            {r.items.map((it) => (
              <FigureTile key={it.id} item={it} onZoom={onZoom} />
            ))}
          </div>
        ))}
      </div>
      {side.length > 0 && (
        <div className="flex w-16 shrink-0 flex-col gap-2 border-l border-line pl-3">
          {side.map((it) => (
            <FigureTile key={it.id} item={it} onZoom={onZoom} />
          ))}
        </div>
      )}
    </div>
  )
}

export function Outfits() {
  const t = useT()
  const outfits = useRepo<Outfit>('outfits')
  const closet = useRepo<ClosetItem>('closetItems')
  const [editing, setEditing] = useState<Outfit | null>(null)
  const [creating, setCreating] = useState(false)
  const [zoom, setZoom] = useState<string | null>(null)

  const itemMap = useMemo(() => new Map(closet.items.map((i) => [i.id, i])), [closet.items])
  const close = () => {
    setCreating(false)
    setEditing(null)
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button className="btn-primary" onClick={() => setCreating(true)} disabled={closet.items.length === 0}>
          <Plus className="h-4 w-4" /> {t('Outfit', 'Outfit')}
        </button>
      </div>

      {closet.items.length === 0 && (
        <EmptyState
          icon={<Layers className="h-8 w-8" />}
          title={t('Erst Teile anlegen', 'Add items first')}
          hint={t('Füge im Tab Teile Kleidungsstücke hinzu, dann kannst du Outfits zusammenstellen.', 'Add clothing in the Items tab, then you can build outfits.')}
        />
      )}

      {closet.items.length > 0 && !outfits.loading && outfits.items.length === 0 && (
        <EmptyState icon={<Layers className="h-8 w-8" />} title={t('Noch keine Outfits', 'No outfits yet')} hint={t('Stelle deine Lieblingskombinationen zusammen.', 'Put together your favorite combinations.')} />
      )}

      <div className="space-y-4">
        {outfits.items.map((o) => {
          const its = (o.itemIds ?? []).map((id) => itemMap.get(id)).filter(Boolean) as ClosetItem[]
          return (
            <article key={o.id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg">{o.name}</h3>
                  {o.date && <p className="text-xs text-muted">{t('geplant für', 'planned for')} {formatLong(o.date)}</p>}
                </div>
                <div className="flex shrink-0 gap-1">
                  <button className="btn-ghost !px-2" aria-label={t('Bearbeiten', 'Edit')} onClick={() => setEditing(o)}>
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    className="btn-ghost !px-2 text-muted hover:text-red-500"
                    aria-label={t('Löschen', 'Delete')}
                    onClick={() => outfits.remove(o.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <FigureLayout items={its} onZoom={setZoom} />
            </article>
          )
        })}
      </div>

      {zoom && <Lightbox src={zoom} onClose={() => setZoom(null)} />}

      <Modal open={creating || !!editing} onClose={close} title={editing ? t('Outfit bearbeiten', 'Edit outfit') : t('Neues Outfit', 'New outfit')}>
        <OutfitForm
          key={editing?.id ?? 'new'}
          outfit={editing}
          items={closet.items}
          onCancel={close}
          onSave={async (data) => {
            try {
              if (editing) await outfits.update(editing.id, data)
              else await outfits.add(data)
              toast(t('Outfit gespeichert', 'Outfit saved'))
              close()
            } catch (e) {
              toast(e instanceof Error ? e.message : t('Speichern fehlgeschlagen', 'Save failed'), 'error')
            }
          }}
        />
      </Modal>
    </div>
  )
}

type OutfitData = Omit<Outfit, 'id' | 'createdAt' | 'updatedAt'>

function OutfitForm({
  outfit,
  items,
  onSave,
  onCancel,
}: {
  outfit: Outfit | null
  items: ClosetItem[]
  onSave: (d: OutfitData) => void
  onCancel: () => void
}) {
  const t = useT()
  const [name, setName] = useState(outfit?.name ?? '')
  const [selected, setSelected] = useState<string[]>(outfit?.itemIds ?? [])
  const [saving, setSaving] = useState(false)

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (saving || !name.trim() || selected.length === 0) return
    setSaving(true)
    try {
      // The planned day is managed in the calendar, not here, so `date` is left untouched.
      await onSave({ name: name.trim(), itemIds: selected })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-3"
      onKeyDown={(e) => {
        if (e.key === 'Enter' && (e.target as HTMLElement).tagName !== 'TEXTAREA') e.preventDefault()
      }}
    >
      <label className="block text-sm">
        <span className="text-muted">{t('Name', 'Name')}</span>
        <input className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} autoFocus placeholder={t('z.B. Büro-Look', 'e.g. office look')} />
      </label>
      <label className="block text-sm">
        <span className="text-muted">{t('Teile wählen', 'Choose items')} ({selected.length})</span>
      </label>
      <div className="grid max-h-56 grid-cols-3 gap-2 overflow-y-auto">
        {items.map((it) => {
          const on = selected.includes(it.id)
          return (
            <button
              type="button"
              key={it.id}
              onClick={() => toggle(it.id)}
              className={cn('relative aspect-square overflow-hidden rounded-lg border-2 bg-surface', on ? 'border-accent' : 'border-transparent')}
            >
              {it.image ? (
                <img src={it.image} alt={it.name} className="h-full w-full object-cover" />
              ) : (
                <span className="flex h-full w-full items-center justify-center p-1 text-[10px] text-muted">{it.name}</span>
              )}
              {on && (
                <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white">
                  <Check className="h-3 w-3" />
                </span>
              )}
            </button>
          )
        })}
      </div>
      <div className="flex justify-end gap-2 pt-1">
        <button type="button" className="btn-ghost" onClick={onCancel}>
          {t('Abbrechen', 'Cancel')}
        </button>
        <button type="submit" className="btn-primary" disabled={saving || selected.length === 0}>
          {saving ? t('Speichere…', 'Saving…') : t('Speichern', 'Save')}
        </button>
      </div>
    </form>
  )
}
