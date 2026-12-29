import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Layers, Check } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/cn'
import { useT } from '@/i18n'
import { formatLong } from '@/lib/date'
import type { ClosetItem, Outfit } from './types'

export function Outfits() {
  const t = useT()
  const outfits = useRepo<Outfit>('outfits')
  const closet = useRepo<ClosetItem>('closetItems')
  const [editing, setEditing] = useState<Outfit | null>(null)
  const [creating, setCreating] = useState(false)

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
        <EmptyState icon={<Layers className="h-8 w-8" />} title={t('Noch keine Outfits', 'No outfits yet')} hint={t('Stelle deine Lieblingskombinationen zusammen.', 'Put together your favourite combinations.')} />
      )}

      <div className="space-y-4">
        {outfits.items.map((o) => {
          const its = o.itemIds.map((id) => itemMap.get(id)).filter(Boolean) as ClosetItem[]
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
              <div className="mt-3 flex flex-wrap gap-2">
                {its.map((it) => (
                  <div key={it.id} className="h-16 w-16 overflow-hidden rounded-lg bg-surface" title={it.name}>
                    {it.image ? (
                      <img src={it.image} alt={it.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] text-muted">{it.name}</div>
                    )}
                  </div>
                ))}
              </div>
            </article>
          )
        })}
      </div>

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
  const [date, setDate] = useState(outfit?.date ?? '')
  const [selected, setSelected] = useState<string[]>(outfit?.itemIds ?? [])

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || selected.length === 0) return
    onSave({ name: name.trim(), itemIds: selected, date: date || undefined })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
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
      <label className="block text-sm">
        <span className="text-muted">{t('Für Tag einplanen (optional)', 'Plan for a day (optional)')}</span>
        <input type="date" className="input mt-1" value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      <div className="flex justify-end gap-2 pt-1">
        <button type="button" className="btn-ghost" onClick={onCancel}>
          {t('Abbrechen', 'Cancel')}
        </button>
        <button type="submit" className="btn-primary" disabled={selected.length === 0}>
          {t('Speichern', 'Save')}
        </button>
      </div>
    </form>
  )
}
