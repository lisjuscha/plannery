import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Shirt, ImagePlus } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { compressImage } from '@/lib/image'
import { CLOTHING_CATEGORIES, SEASONS, type ClosetItem, type ClothingCategory, type Season } from './types'

export function Teile() {
  const { items, loading, add, update, remove } = useRepo<ClosetItem>('closetItems')
  const [editing, setEditing] = useState<ClosetItem | null>(null)
  const [creating, setCreating] = useState(false)
  const [filter, setFilter] = useState<ClothingCategory | 'Alle'>('Alle')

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
          <option value="Alle">Alle ({items.length})</option>
          {CLOTHING_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button className="btn-primary" onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" /> Teil
        </button>
      </div>

      {!loading && items.length === 0 && (
        <EmptyState
          icon={<Shirt className="h-8 w-8" />}
          title="Noch keine Teile"
          hint="Füge Kleidungsstücke mit Foto hinzu — daraus baust du später Outfits."
        />
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {shown.map((it) => (
          <div key={it.id} className="card overflow-hidden">
            <div className="aspect-square bg-surface">
              {it.image ? (
                <img src={it.image} alt={it.name} className="h-full w-full object-cover" />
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
                  {it.category}
                  {it.color ? ` · ${it.color}` : ''}
                </p>
              </div>
              <div className="flex shrink-0">
                <button className="btn-ghost !px-1.5" aria-label="Bearbeiten" onClick={() => setEditing(it)}>
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  className="btn-ghost !px-1.5 text-muted hover:text-red-500"
                  aria-label="Löschen"
                  onClick={() => remove(it.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={creating || !!editing} onClose={close} title={editing ? 'Teil bearbeiten' : 'Neues Teil'}>
        <ItemForm
          key={editing?.id ?? 'new'}
          item={editing}
          onCancel={close}
          onSave={async (data) => {
            try {
              if (editing) await update(editing.id, data)
              else await add(data)
              toast('Teil gespeichert')
              close()
            } catch (e) {
              toast(e instanceof Error ? e.message : 'Speichern fehlgeschlagen', 'error')
            }
          }}
        />
      </Modal>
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
  const [name, setName] = useState(item?.name ?? '')
  const [category, setCategory] = useState<ClothingCategory>(item?.category ?? 'Oberteile')
  const [color, setColor] = useState(item?.color ?? '')
  const [season, setSeason] = useState<Season | ''>(item?.season ?? '')
  const [image, setImage] = useState<string | undefined>(item?.image)
  const [busy, setBusy] = useState(false)

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    try {
      setImage(await compressImage(file))
    } catch {
      toast('Bild konnte nicht verarbeitet werden', 'error')
    } finally {
      setBusy(false)
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    onSave({
      name: name.trim(),
      category,
      color: color.trim() || undefined,
      season: season || undefined,
      image,
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface">
          {image ? (
            <img src={image} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-line">
              <Shirt className="h-8 w-8" />
            </div>
          )}
        </div>
        <label className="btn-ghost cursor-pointer">
          <ImagePlus className="h-4 w-4" /> {busy ? 'Lädt…' : image ? 'Foto ändern' : 'Foto wählen'}
          <input type="file" accept="image/*" hidden onChange={onFile} />
        </label>
      </div>
      <label className="block text-sm">
        <span className="text-muted">Name</span>
        <input className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} autoFocus placeholder="z.B. Leinenhemd beige" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm">
          <span className="text-muted">Kategorie</span>
          <select className="input mt-1" value={category} onChange={(e) => setCategory(e.target.value as ClothingCategory)}>
            {CLOTHING_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-muted">Saison</span>
          <select className="input mt-1" value={season} onChange={(e) => setSeason(e.target.value as Season | '')}>
            <option value="">—</option>
            {SEASONS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="block text-sm">
        <span className="text-muted">Farbe (optional)</span>
        <input className="input mt-1" value={color} onChange={(e) => setColor(e.target.value)} placeholder="z.B. beige" />
      </label>
      <div className="flex justify-end gap-2 pt-1">
        <button type="button" className="btn-ghost" onClick={onCancel}>
          Abbrechen
        </button>
        <button type="submit" className="btn-primary" disabled={busy}>
          Speichern
        </button>
      </div>
    </form>
  )
}
