import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/cn'
import { addDays, mondayOf, todayKey, weekdayShort } from '@/lib/date'
import { useT } from '@/i18n'
import { MEAL_SLOTS, MEAL_SLOT_EN, type MealPlanEntry, type MealSlot, type Recipe } from './types'

export function Wochenplan() {
  const t = useT()
  const plan = useRepo<MealPlanEntry>('mealPlan')
  const recipes = useRepo<Recipe>('recipes')
  const [weekStart, setWeekStart] = useState(() => mondayOf(todayKey()))
  const [slot, setSlot] = useState<{ date: string; slot: MealSlot } | null>(null)

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart])
  const entryAt = (date: string, s: MealSlot) => plan.items.find((e) => e.date === date && e.slot === s)

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <button className="btn-ghost !px-2" onClick={() => setWeekStart(addDays(weekStart, -7))} aria-label={t('Vorige Woche', 'Previous week')}>
          <ChevronLeft className="h-5 w-5" />
        </button>
        <span className="text-sm font-medium">{t('Woche ab', 'Week of')} {weekStart}</span>
        <button className="btn-ghost !px-2" onClick={() => setWeekStart(addDays(weekStart, 7))} aria-label={t('Nächste Woche', 'Next week')}>
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="space-y-3">
        {days.map((date) => (
          <div key={date} className={cn('card p-4', date === todayKey() && 'ring-1 ring-accent')}>
            <p className="mb-2 text-sm font-medium">
              {weekdayShort(date)} <span className="text-muted">{date.slice(8)}.{date.slice(5, 7)}.</span>
            </p>
            <div className="grid grid-cols-2 gap-2">
              {MEAL_SLOTS.map((s) => {
                const e = entryAt(date, s)
                return (
                  <button
                    key={s}
                    onClick={() => setSlot({ date, slot: s })}
                    className="rounded-lg border border-line bg-surface px-3 py-2 text-left text-sm hover:bg-accent-soft/50"
                  >
                    <span className="block text-[11px] text-muted">{t(s, MEAL_SLOT_EN[s])}</span>
                    <span className={cn('block truncate', !e && 'text-muted/60')}>{e ? e.title : t('+ planen', '+ plan')}</span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <Modal open={!!slot} onClose={() => setSlot(null)} title={slot ? `${t(slot.slot, MEAL_SLOT_EN[slot.slot])} · ${slot.date}` : ''}>
        {slot && (
          <SlotForm
            existing={entryAt(slot.date, slot.slot)}
            recipeTitles={recipes.items.map((r) => r.title)}
            onClear={async () => {
              const e = entryAt(slot.date, slot.slot)
              if (e) await plan.remove(e.id)
              setSlot(null)
            }}
            onSave={async (title) => {
              try {
                const e = entryAt(slot.date, slot.slot)
                if (e) await plan.update(e.id, { title })
                else await plan.add({ date: slot.date, slot: slot.slot, title } as Omit<MealPlanEntry, 'id' | 'createdAt' | 'updatedAt'>)
                toast(t('Geplant', 'Planned'))
                setSlot(null)
              } catch (err) {
                toast(err instanceof Error ? err.message : t('Fehler', 'Error'), 'error')
              }
            }}
          />
        )}
      </Modal>
    </div>
  )
}

function SlotForm({
  existing,
  recipeTitles,
  onSave,
  onClear,
}: {
  existing?: MealPlanEntry
  recipeTitles: string[]
  onSave: (title: string) => void
  onClear: () => void
}) {
  const t = useT()
  const [title, setTitle] = useState(existing?.title ?? '')

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (title.trim()) onSave(title.trim())
      }}
      className="space-y-3"
    >
      <label className="block text-sm">
        <span className="text-muted">{t('Mahlzeit', 'Meal')}</span>
        <input className="input mt-1" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus placeholder={t('z.B. Porridge', 'e.g. porridge')} list="recipe-list" />
        <datalist id="recipe-list">
          {recipeTitles.map((t) => (
            <option key={t} value={t} />
          ))}
        </datalist>
      </label>
      {recipeTitles.length > 0 && (
        <p className="text-xs text-muted">{t('Tipp: Eigene Rezepte erscheinen als Vorschläge beim Tippen.', 'Tip: your own recipes appear as suggestions while typing.')}</p>
      )}
      <div className="flex justify-between gap-2 pt-1">
        {existing ? (
          <button type="button" className="btn-ghost text-muted hover:text-red-500" onClick={onClear}>
            <X className="h-4 w-4" /> {t('Entfernen', 'Remove')}
          </button>
        ) : (
          <span />
        )}
        <button type="submit" className="btn-primary">
          {t('Speichern', 'Save')}
        </button>
      </div>
    </form>
  )
}
