import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, RefreshCw, TrendingUp, LineChart, KeyRound } from 'lucide-react'
import { useRepo, useAppSettings } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { useT } from '@/i18n'
import { eur } from '@/lib/date'
import { fetchPrices } from './quotes'
import { ASSET_TYPES, ASSET_TYPE_EN, type AssetType, type Position } from './types'

export function Anlagen() {
  const t = useT()
  const { items, loading, add, update, remove } = useRepo<Position>('positions')
  const { settings, set } = useAppSettings()
  const apiKey = (settings.twelveDataKey as string) || ''

  const [editing, setEditing] = useState<Position | null>(null)
  const [creating, setCreating] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const priceOf = (p: Position) => p.currentPrice ?? p.buyPrice ?? 0
  const total = useMemo(() => items.reduce((s, p) => s + p.quantity * priceOf(p), 0), [items])
  const gain = useMemo(
    () =>
      items.reduce((s, p) => (p.currentPrice != null && p.buyPrice != null ? s + (p.currentPrice - p.buyPrice) * p.quantity : s), 0),
    [items],
  )

  async function refresh() {
    const tickers = items.filter((p) => p.ticker).map((p) => p.ticker!)
    if (tickers.length === 0) return toast(t('Keine Positionen mit Ticker', 'No positions with a ticker'), 'error')
    if (!apiKey) return toast(t('Erst Kurs-API-Key hinterlegen', 'Add a quote API key first'), 'error')
    setRefreshing(true)
    try {
      const prices = await fetchPrices(tickers, apiKey)
      let n = 0
      for (const p of items) {
        const price = p.ticker ? prices[p.ticker.trim().toUpperCase()] : undefined
        if (price != null) {
          await update(p.id, { currentPrice: price, pricedAt: new Date().toISOString() })
          n++
        }
      }
      toast(n > 0 ? t(`${n} Kurse aktualisiert`, `${n} quotes updated`) : t('Keine Kurse gefunden', 'No quotes found'), n > 0 ? 'success' : 'error')
    } catch (e) {
      toast(e instanceof Error ? e.message : t('Kurs-Abruf fehlgeschlagen', 'Quote fetch failed'), 'error')
    } finally {
      setRefreshing(false)
    }
  }

  const close = () => {
    setCreating(false)
    setEditing(null)
  }

  return (
    <div>
      {/* Portfolio value */}
      <div className="card mb-4 p-5">
        <p className="text-xs text-muted">{t('Depotwert', 'Portfolio value')}</p>
        <p className="text-2xl font-medium tabular-nums">{eur(total)}</p>
        {gain !== 0 && (
          <p className={`mt-1 flex items-center gap-1 text-sm tabular-nums ${gain >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            <TrendingUp className="h-3 w-3" /> {gain >= 0 ? '+' : '−'}
            {eur(Math.abs(gain))} {t('seit Kauf', 'since purchase')}
          </p>
        )}
      </div>

      <div className="mb-4 flex justify-between gap-2">
        <button className="btn-ghost" onClick={refresh} disabled={refreshing}>
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} /> {t('Kurse', 'Quotes')}
        </button>
        <button className="btn-primary" onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" /> {t('Position', 'Position')}
        </button>
      </div>

      {/* API key connection */}
      <ApiKeyCard apiKey={apiKey} onSave={(k) => set({ twelveDataKey: k })} />

      {!loading && items.length === 0 && (
        <EmptyState
          icon={<LineChart className="h-8 w-8" />}
          title={t('Noch keine Positionen', 'No positions yet')}
          hint={t('Erfasse Aktien, ETFs & Co. Mit Ticker + API-Key holt der Kurse-Button die aktuellen Preise.', 'Add stocks, ETFs & co. With a ticker + API key, the Quotes button fetches current prices.')}
        />
      )}

      <div className="space-y-3">
        {items.map((p) => {
          const value = p.quantity * priceOf(p)
          const g = p.currentPrice != null && p.buyPrice != null ? (p.currentPrice - p.buyPrice) * p.quantity : null
          return (
            <article key={p.id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-lg">
                    {p.name} {p.ticker && <span className="text-xs text-muted">· {p.ticker}</span>}
                  </h3>
                  <p className="text-xs text-muted tabular-nums">
                    {p.quantity} × {eur(priceOf(p))} {t(p.type, ASSET_TYPE_EN[p.type] ?? p.type)}
                  </p>
                </div>
                <div className="flex shrink-0 items-start gap-1">
                  <span className="mr-1 text-right">
                    <span className="block tabular-nums">{eur(value)}</span>
                    {g != null && (
                      <span className={`block text-xs tabular-nums ${g >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                        {g >= 0 ? '+' : '−'}
                        {eur(Math.abs(g))}
                      </span>
                    )}
                  </span>
                  <button className="btn-ghost !px-2" aria-label={t('Bearbeiten', 'Edit')} onClick={() => setEditing(p)}>
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    className="btn-ghost !px-2 text-muted hover:text-red-500"
                    aria-label={t('Löschen', 'Delete')}
                    onClick={() => remove(p.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      <Modal open={creating || !!editing} onClose={close} title={editing ? t('Position bearbeiten', 'Edit position') : t('Neue Position', 'New position')}>
        <PositionForm
          key={editing?.id ?? 'new'}
          position={editing}
          onCancel={close}
          onSave={async (data) => {
            try {
              if (editing) await update(editing.id, data)
              else await add(data)
              toast(t('Position gespeichert', 'Position saved'))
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

function ApiKeyCard({ apiKey, onSave }: { apiKey: string; onSave: (k: string) => Promise<void> | void }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [val, setVal] = useState('')

  if (apiKey && !open) {
    return (
      <div className="mb-4 flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-2 text-sm">
        <span className="flex items-center gap-2 text-muted">
          <KeyRound className="h-4 w-4 text-accent" /> {t('Kurs-API verbunden', 'Quote API connected')}
        </span>
        <button className="text-accent hover:underline" onClick={() => setOpen(true)}>
          {t('ändern', 'change')}
        </button>
      </div>
    )
  }

  return (
    <div className="mb-4 rounded-xl border border-line bg-surface p-4 text-sm">
      <p className="flex items-center gap-2 font-medium">
        <KeyRound className="h-4 w-4 text-accent" /> {t('Kurs-API-Key (Twelve Data)', 'Quote API key (Twelve Data)')}
      </p>
      <p className="mt-1 text-xs text-muted">
        {t('Für Live-Kurse. Wird privat in deinem Firestore gespeichert, nicht im Code. Gratis-Key auf twelvedata.com.', 'For live quotes. Stored privately in your Firestore, not in the code. Free key at twelvedata.com.')}
      </p>
      <div className="mt-2 flex gap-2">
        <input
          className="input flex-1"
          placeholder={t('API-Key einfügen', 'Paste API key')}
          value={val}
          onChange={(e) => setVal(e.target.value)}
        />
        <button
          className="btn-primary"
          onClick={async () => {
            await onSave(val.trim())
            setVal('')
            setOpen(false)
            toast(t('Kurs-API verbunden', 'Quote API connected'))
          }}
          disabled={!val.trim()}
        >
          {t('Speichern', 'Save')}
        </button>
      </div>
    </div>
  )
}

type PositionData = Omit<Position, 'id' | 'createdAt' | 'updatedAt'>

function PositionForm({
  position,
  onSave,
  onCancel,
}: {
  position: Position | null
  onSave: (d: PositionData) => void
  onCancel: () => void
}) {
  const t = useT()
  const [name, setName] = useState(position?.name ?? '')
  const [type, setType] = useState<AssetType>(position?.type ?? 'ETF')
  const [ticker, setTicker] = useState(position?.ticker ?? '')
  const [quantity, setQuantity] = useState(position?.quantity?.toString() ?? '')
  const [buyPrice, setBuyPrice] = useState(position?.buyPrice?.toString() ?? '')
  const [currentPrice, setCurrentPrice] = useState(position?.currentPrice?.toString() ?? '')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const q = Number(quantity)
    if (!name.trim() || !q) return
    onSave({
      name: name.trim(),
      type,
      ticker: ticker.trim().toUpperCase() || undefined,
      quantity: q,
      buyPrice: buyPrice ? Number(buyPrice) : undefined,
      currentPrice: currentPrice ? Number(currentPrice) : undefined,
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block text-sm">
        <span className="text-muted">{t('Name', 'Name')}</span>
        <input className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} autoFocus placeholder={t('z.B. Vanguard FTSE All-World', 'e.g. Vanguard FTSE All-World')} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm">
          <span className="text-muted">{t('Art', 'Type')}</span>
          <select className="input mt-1" value={type} onChange={(e) => setType(e.target.value as AssetType)}>
            {ASSET_TYPES.map((at) => (
              <option key={at} value={at}>{t(at, ASSET_TYPE_EN[at] ?? at)}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t('Ticker (optional)', 'Ticker (optional)')}</span>
          <input className="input mt-1" value={ticker} onChange={(e) => setTicker(e.target.value)} placeholder={t('z.B. VWCE', 'e.g. VWCE')} />
        </label>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <label className="block text-sm">
          <span className="text-muted">{t('Anzahl', 'Quantity')}</span>
          <input type="number" step="0.0001" min="0" className="input mt-1" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t('Kaufkurs', 'Buy price')}</span>
          <input type="number" step="0.01" min="0" className="input mt-1" value={buyPrice} onChange={(e) => setBuyPrice(e.target.value)} />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t('akt. Kurs', 'Current')}</span>
          <input type="number" step="0.01" min="0" className="input mt-1" value={currentPrice} onChange={(e) => setCurrentPrice(e.target.value)} />
        </label>
      </div>
      <p className="text-xs text-muted">{t('Mit Ticker + API-Key wird der aktuelle Kurs automatisch über den Kurse-Button geholt.', 'With a ticker + API key, the current quote is fetched automatically via the Quotes button.')}</p>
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
