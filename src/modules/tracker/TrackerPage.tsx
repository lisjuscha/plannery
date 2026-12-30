import { Fragment, useEffect, useMemo, useState } from 'react'
import { orderBy } from 'firebase/firestore'
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Page } from '@/components/ui/Page'
import { useRepo } from '@/data/firestore'
import { toast } from '@/components/ui/toast'
import { useT, useLang } from '@/i18n'
import { cn } from '@/lib/cn'
import { formatLong } from '@/lib/date'
import {
  type Tracker as TrackerDoc,
  type TrackerLog,
  type Category,
  type TrackerPreset,
  trackerIcon,
  TRACKER_ICON_KEYS,
  TRACKER_COLORS,
  TRACKER_PRESETS,
  MONTH_LETTERS,
  WEEKDAYS,
  MONTHS,
  daysInMonth,
  firstWeekday,
  startOfWeek,
  ymd,
  cellKey,
  withIds,
} from './tracker'

type TrackerView = 'year' | 'month' | 'week'

export function Tracker() {
  const t = useT()
  const lang = useLang()
  const trackersRepo = useRepo<TrackerDoc>('trackers', [orderBy('order', 'asc')])
  const logRepo = useRepo<TrackerLog>('trackerLog')
  const trackers = trackersRepo.items

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [view, setView] = useState<TrackerView>('year')
  const [cursor, setCursor] = useState(() => new Date())
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(false)
  const [cellDate, setCellDate] = useState<string | null>(null)

  const selected = trackers.find((tr) => tr.id === selectedId) ?? trackers[0] ?? null

  useEffect(() => {
    if (!selectedId && trackers[0]) setSelectedId(trackers[0].id)
  }, [trackers, selectedId])

  // All logged values for the selected tracker (keyed by date) — covers any view.
  const valueByDate = useMemo(() => {
    const m = new Map<string, string>()
    if (selected) {
      for (const l of logRepo.items) {
        if (l.trackerId === selected.id) m.set(l.date, l.categoryId)
      }
    }
    return m
  }, [logRepo.items, selected?.id])

  const catById = useMemo(() => {
    const m = new Map<string, Category>()
    if (selected) for (const c of selected.categories) m.set(c.id, c)
    return m
  }, [selected])

  const year = cursor.getFullYear()
  const month0 = cursor.getMonth()
  const weekStart = startOfWeek(cursor)
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekEnd.getDate() + 6)

  function step(dir: number) {
    const d = new Date(cursor)
    if (view === 'year') d.setFullYear(d.getFullYear() + dir)
    else if (view === 'month') d.setMonth(d.getMonth() + dir)
    else d.setDate(d.getDate() + dir * 7)
    setCursor(d)
  }

  const headerLabel =
    view === 'year'
      ? String(year)
      : view === 'month'
        ? `${MONTHS[lang][month0]} ${year}`
        : `${weekStart.getDate()}.–${weekEnd.getDate()}. ${MONTHS[lang][weekEnd.getMonth()].slice(0, 3)}`

  async function setCell(date: string, categoryId: string | null) {
    if (!selected) return
    try {
      const existing = logRepo.items.find((l) => l.trackerId === selected.id && l.date === date)
      if (categoryId === null) {
        if (existing) await logRepo.remove(existing.id)
        return
      }
      if (existing) await logRepo.update(existing.id, { categoryId })
      else await logRepo.add({ trackerId: selected.id, date, categoryId })
    } catch (err) {
      toast(err instanceof Error ? err.message : t('Fehler', 'Error'), 'error')
    }
  }

  async function addPreset(p: TrackerPreset) {
    try {
      const id = await trackersRepo.add({
        name: p.name,
        icon: p.icon,
        order: trackers.length,
        categories: withIds(p.categories),
      })
      setSelectedId(id)
      setAdding(false)
    } catch (err) {
      toast(err instanceof Error ? err.message : t('Fehler', 'Error'), 'error')
    }
  }

  async function addCustom() {
    try {
      const id = await trackersRepo.add({
        name: t('Neuer Tracker', 'New tracker'),
        icon: 'star',
        order: trackers.length,
        categories: withIds([{ label: t('Kategorie 1', 'Category 1'), color: TRACKER_COLORS[0] }]),
      })
      setSelectedId(id)
      setAdding(false)
      setEditing(true)
    } catch (err) {
      toast(err instanceof Error ? err.message : t('Fehler', 'Error'), 'error')
    }
  }

  async function removeTracker(id: string) {
    try {
      // remove the tracker and all its day values
      const logs = logRepo.items.filter((l) => l.trackerId === id)
      await Promise.all(logs.map((l) => logRepo.remove(l.id)))
      await trackersRepo.remove(id)
      setEditing(false)
      setSelectedId(null)
    } catch (err) {
      toast(err instanceof Error ? err.message : t('Fehler', 'Error'), 'error')
    }
  }

  if (trackersRepo.loading) return null

  return (
    <Page
      title={t('Tracker', 'Tracker')}
      subtitle={t('Dein Jahr in Pixeln, ein Wert pro Tag und Tracker.', 'Your year in pixels, one value per day and tracker.')}
    >
      {trackers.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
          <p className="font-script text-3xl text-accent">{t('Noch leer', 'Still empty')}</p>
          <p className="max-w-xs text-sm text-muted">
            {t(
              'Leg deinen ersten Tracker an, z. B. „rate my day", Stimmung oder skincare.',
              'Create your first tracker, e.g. “rate my day”, mood or skincare.',
            )}
          </p>
          <button className="btn-primary" onClick={() => setAdding(true)}>
            <Plus className="h-4 w-4" /> {t('Tracker hinzufügen', 'Add tracker')}
          </button>
        </div>
      ) : (
        <>
          {/* Tracker switcher */}
          <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
            {trackers.map((tr) => {
              const Icon = trackerIcon(tr.icon)
              const active = selected?.id === tr.id
              return (
                <button
                  key={tr.id}
                  onClick={() => setSelectedId(tr.id)}
                  className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors ${
                    active ? 'border-accent bg-accent-soft text-ink' : 'border-line text-muted hover:bg-accent-soft/50'
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                  {tr.name}
                </button>
              )
            })}
            <button
              onClick={() => setAdding(true)}
              className="flex shrink-0 items-center justify-center rounded-full border border-line px-3 py-1.5 text-muted hover:bg-accent-soft/50"
              aria-label={t('Tracker hinzufügen', 'Add tracker')}
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {selected && (
            <div className="card p-5">
              {/* view switch + edit */}
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="inline-flex rounded-full border border-line p-0.5">
                  {(['year', 'month', 'week'] as TrackerView[]).map((v) => (
                    <button
                      key={v}
                      onClick={() => setView(v)}
                      className={cn('rounded-full px-3 py-1 text-xs transition-colors', view === v ? 'bg-accent text-white' : 'text-muted')}
                    >
                      {v === 'year' ? t('Jahr', 'Year') : v === 'month' ? t('Monat', 'Month') : t('Woche', 'Week')}
                    </button>
                  ))}
                </div>
                <button onClick={() => setEditing(true)} className="btn-ghost !px-2" aria-label={t('Tracker bearbeiten', 'Edit tracker')}>
                  <Pencil className="h-4 w-4" />
                </button>
              </div>

              {/* period nav */}
              <div className="mb-4 flex items-center justify-center gap-2">
                <button onClick={() => step(-1)} className="btn-ghost !px-2" aria-label={t('Zurück', 'Previous')}>
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="min-w-[9rem] text-center text-lg font-medium">{headerLabel}</span>
                <button onClick={() => step(1)} className="btn-ghost !px-2" aria-label={t('Vor', 'Next')}>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {view === 'year' && <PixelGrid year={year} valueByDate={valueByDate} catById={catById} onCell={setCellDate} />}
              {view === 'month' && (
                <MonthGrid year={year} month0={month0} valueByDate={valueByDate} catById={catById} onCell={setCellDate} lang={lang} />
              )}
              {view === 'week' && (
                <WeekRow weekStart={weekStart} valueByDate={valueByDate} catById={catById} onCell={setCellDate} lang={lang} />
              )}

              {/* legend */}
              <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-line/60 pt-4">
                {selected.categories.map((c) => (
                  <span key={c.id} className="flex items-center gap-2 text-sm">
                    <span className="h-4 w-4 rounded-[4px]" style={{ backgroundColor: c.color }} />
                    {c.label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {adding && (
        <AddSheet onPreset={addPreset} onCustom={addCustom} onClose={() => setAdding(false)} />
      )}

      {editing && selected && (
        <TrackerEditor
          tracker={selected}
          onUpdate={(patch) => trackersRepo.update(selected.id, patch)}
          onRemove={() => removeTracker(selected.id)}
          onClose={() => setEditing(false)}
        />
      )}

      {cellDate && selected && (
        <CellSheet
          date={cellDate}
          categories={selected.categories}
          current={valueByDate.get(cellDate) ?? null}
          onPick={(catId) => {
            setCell(cellDate, catId)
            setCellDate(null)
          }}
          onClose={() => setCellDate(null)}
        />
      )}
    </Page>
  )
}

function PixelGrid({
  year,
  valueByDate,
  catById,
  onCell,
}: {
  year: number
  valueByDate: Map<string, string>
  catById: Map<string, Category>
  onCell: (date: string) => void
}) {
  return (
    <div className="overflow-x-auto">
      <div className="grid min-w-[300px] gap-[3px]" style={{ gridTemplateColumns: '1.25rem repeat(12, minmax(0, 1fr))' }}>
        <div />
        {MONTH_LETTERS.map((m, i) => (
          <div key={i} className="text-center text-[10px] text-muted">
            {m}
          </div>
        ))}
        {Array.from({ length: 31 }, (_, r) => {
          const day = r + 1
          return (
            <Fragment key={day}>
              <div className="pr-1 text-right text-[9px] leading-[1rem] text-muted">{day}</div>
              {Array.from({ length: 12 }, (_, month0) => {
                if (day > daysInMonth(year, month0)) return <div key={month0} />
                const date = cellKey(year, month0, day)
                const catId = valueByDate.get(date)
                const cat = catId ? catById.get(catId) : undefined
                return (
                  <button
                    key={month0}
                    onClick={() => onCell(date)}
                    className="aspect-square rounded-[4px] border border-line/40"
                    style={cat ? { backgroundColor: cat.color, borderColor: 'transparent' } : undefined}
                    aria-label={date}
                  />
                )
              })}
            </Fragment>
          )
        })}
      </div>
    </div>
  )
}

function MonthGrid({
  year,
  month0,
  valueByDate,
  catById,
  onCell,
  lang,
}: {
  year: number
  month0: number
  valueByDate: Map<string, string>
  catById: Map<string, Category>
  onCell: (date: string) => void
  lang: 'de' | 'en'
}) {
  const total = daysInMonth(year, month0)
  const lead = firstWeekday(year, month0)
  return (
    <div className="grid grid-cols-7 gap-1.5">
      {WEEKDAYS[lang].map((w, i) => (
        <div key={i} className="text-center text-[10px] text-muted">
          {w}
        </div>
      ))}
      {Array.from({ length: lead }, (_, i) => (
        <div key={`lead-${i}`} />
      ))}
      {Array.from({ length: total }, (_, i) => {
        const day = i + 1
        const date = cellKey(year, month0, day)
        const cat = valueByDate.get(date) ? catById.get(valueByDate.get(date)!) : undefined
        return (
          <button
            key={day}
            onClick={() => onCell(date)}
            className="relative aspect-square rounded-lg border border-line/40"
            style={cat ? { backgroundColor: cat.color, borderColor: 'transparent' } : undefined}
            aria-label={date}
          >
            <span className={`absolute left-1 top-0.5 text-[10px] ${cat ? 'text-black/55' : 'text-muted'}`}>{day}</span>
          </button>
        )
      })}
    </div>
  )
}

function WeekRow({
  weekStart,
  valueByDate,
  catById,
  onCell,
  lang,
}: {
  weekStart: Date
  valueByDate: Map<string, string>
  catById: Map<string, Category>
  onCell: (date: string) => void
  lang: 'de' | 'en'
}) {
  return (
    <div className="grid grid-cols-7 gap-2">
      {Array.from({ length: 7 }, (_, i) => {
        const d = new Date(weekStart)
        d.setDate(d.getDate() + i)
        const date = ymd(d)
        const cat = valueByDate.get(date) ? catById.get(valueByDate.get(date)!) : undefined
        return (
          <button
            key={i}
            onClick={() => onCell(date)}
            className="flex aspect-[3/4] flex-col items-center justify-between rounded-xl border border-line/40 p-1.5"
            style={cat ? { backgroundColor: cat.color, borderColor: 'transparent' } : undefined}
            aria-label={date}
          >
            <span className={`text-[10px] ${cat ? 'text-black/55' : 'text-muted'}`}>{WEEKDAYS[lang][i]}</span>
            <span className={`text-lg font-medium ${cat ? 'text-black/70' : 'text-ink'}`}>{d.getDate()}</span>
          </button>
        )
      })}
    </div>
  )
}

function CellSheet({
  date,
  categories,
  current,
  onPick,
  onClose,
}: {
  date: string
  categories: Category[]
  current: string | null
  onPick: (categoryId: string | null) => void
  onClose: () => void
}) {
  const t = useT()
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-t-3xl bg-card p-5 pb-8 shadow-soft sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg">{formatLong(date)}</h3>
          <button onClick={onClose} className="btn-ghost !px-2" aria-label={t('Schließen', 'Close')}>
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-2">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => onPick(c.id)}
              className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors ${
                current === c.id ? 'border-accent bg-accent-soft' : 'border-line hover:bg-accent-soft/50'
              }`}
            >
              <span className="h-5 w-5 rounded-[5px]" style={{ backgroundColor: c.color }} />
              {c.label}
            </button>
          ))}
        </div>
        {current && (
          <button onClick={() => onPick(null)} className="btn-ghost mt-3 text-sm text-muted">
            {t('Eintrag leeren', 'Clear entry')}
          </button>
        )}
      </div>
    </div>
  )
}

function AddSheet({
  onPreset,
  onCustom,
  onClose,
}: {
  onPreset: (p: TrackerPreset) => void
  onCustom: () => void
  onClose: () => void
}) {
  const t = useT()
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-card p-5 pb-8 shadow-soft sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-xl">{t('Tracker hinzufügen', 'Add tracker')}</h3>
          <button onClick={onClose} className="btn-ghost !px-2" aria-label={t('Schließen', 'Close')}>
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mb-3 text-sm text-muted">{t('Wähle eine Vorlage oder starte leer.', 'Pick a template or start blank.')}</p>
        <div className="space-y-2">
          {TRACKER_PRESETS.map((p) => {
            const Icon = trackerIcon(p.icon)
            return (
              <button
                key={p.name}
                onClick={() => onPreset(p)}
                className="flex w-full items-center gap-3 rounded-xl border border-line p-3 text-left transition-colors hover:bg-accent-soft/50"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft/60 text-accent">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-medium">{p.name}</span>
                  <span className="mt-1 flex gap-1">
                    {p.categories.map((c, i) => (
                      <span key={i} className="h-3 w-3 rounded-[3px]" style={{ backgroundColor: c.color }} />
                    ))}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
        <button onClick={onCustom} className="btn-ghost mt-4 w-full justify-center">
          <Plus className="h-4 w-4" /> {t('Eigener Tracker', 'Custom tracker')}
        </button>
      </div>
    </div>
  )
}

function TrackerEditor({
  tracker,
  onUpdate,
  onRemove,
  onClose,
}: {
  tracker: TrackerDoc
  onUpdate: (patch: Partial<TrackerDoc>) => Promise<void>
  onRemove: () => void
  onClose: () => void
}) {
  const t = useT()
  const [name, setName] = useState(tracker.name)

  useEffect(() => setName(tracker.name), [tracker.name])

  function fail(err: unknown) {
    toast(err instanceof Error ? err.message : t('Fehler', 'Error'), 'error')
  }

  function commitName() {
    const v = name.trim()
    if (!v) {
      setName(tracker.name)
      return
    }
    if (v !== tracker.name) onUpdate({ name: v }).catch(fail)
  }

  function updateCats(next: Category[]) {
    onUpdate({ categories: next }).catch(fail)
  }

  function addCategory() {
    const color = TRACKER_COLORS[tracker.categories.length % TRACKER_COLORS.length]
    updateCats([
      ...tracker.categories,
      { id: crypto.randomUUID(), label: t('Neue Kategorie', 'New category'), color },
    ])
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-card p-5 pb-8 shadow-soft sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-xl">{t('Tracker bearbeiten', 'Edit tracker')}</h3>
          <button onClick={onClose} className="btn-ghost text-sm">
            {t('Fertig', 'Done')}
          </button>
        </div>

        <label className="mb-1 block text-sm text-muted">{t('Name', 'Name')}</label>
        <input className="input w-full" value={name} onChange={(e) => setName(e.target.value)} onBlur={commitName} />

        <p className="mb-2 mt-4 text-sm text-muted">{t('Icon', 'Icon')}</p>
        <div className="flex flex-wrap gap-1.5">
          {TRACKER_ICON_KEYS.map((k) => {
            const I = trackerIcon(k)
            return (
              <button
                key={k}
                onClick={() => onUpdate({ icon: k }).catch(fail)}
                className={`flex h-9 w-9 items-center justify-center rounded-full border ${
                  tracker.icon === k ? 'border-accent bg-accent text-white' : 'border-line text-accent'
                }`}
                aria-label={k}
              >
                <I className="h-4 w-4" strokeWidth={1.75} />
              </button>
            )
          })}
        </div>

        <p className="mb-2 mt-4 text-sm text-muted">{t('Kategorien', 'Categories')}</p>
        <div className="space-y-2">
          {tracker.categories.map((c) => (
            <CategoryRow
              key={c.id}
              category={c}
              canDelete={tracker.categories.length > 1}
              onChange={(patch) => updateCats(tracker.categories.map((x) => (x.id === c.id ? { ...x, ...patch } : x)))}
              onRemove={() => updateCats(tracker.categories.filter((x) => x.id !== c.id))}
            />
          ))}
        </div>
        <button onClick={addCategory} className="btn-ghost mt-2 text-sm">
          <Plus className="h-4 w-4" /> {t('Kategorie', 'Category')}
        </button>

        <button
          onClick={() => {
            if (window.confirm(t('Diesen Tracker und alle Einträge löschen?', 'Delete this tracker and all its entries?'))) onRemove()
          }}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 py-2.5 text-sm text-red-500 hover:bg-red-50"
        >
          <Trash2 className="h-4 w-4" /> {t('Tracker löschen', 'Delete tracker')}
        </button>
      </div>
    </div>
  )
}

function CategoryRow({
  category,
  canDelete,
  onChange,
  onRemove,
}: {
  category: Category
  canDelete: boolean
  onChange: (patch: Partial<Category>) => void
  onRemove: () => void
}) {
  const t = useT()
  const [label, setLabel] = useState(category.label)
  const [picker, setPicker] = useState(false)

  useEffect(() => setLabel(category.label), [category.label])

  function commit() {
    const v = label.trim()
    if (!v) {
      setLabel(category.label)
      return
    }
    if (v !== category.label) onChange({ label: v })
  }

  return (
    <div className="rounded-xl border border-line p-3">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setPicker((p) => !p)}
          className="h-8 w-8 shrink-0 rounded-full border border-line"
          style={{ backgroundColor: category.color }}
          aria-label={t('Farbe wählen', 'Choose colour')}
        />
        <input className="input flex-1" value={label} onChange={(e) => setLabel(e.target.value)} onBlur={commit} placeholder={t('Bezeichnung', 'Label')} />
        {canDelete && (
          <button onClick={onRemove} className="shrink-0 text-muted hover:text-red-500" aria-label={t('Kategorie löschen', 'Delete category')}>
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
      {picker && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {TRACKER_COLORS.map((col) => (
            <button
              key={col}
              onClick={() => {
                onChange({ color: col })
                setPicker(false)
              }}
              className={`h-7 w-7 rounded-full border-2 ${category.color === col ? 'border-ink' : 'border-transparent'}`}
              style={{ backgroundColor: col }}
              aria-label={col}
            />
          ))}
        </div>
      )}
    </div>
  )
}
