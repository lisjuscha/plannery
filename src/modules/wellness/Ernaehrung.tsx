import { useMemo, useState } from 'react'
import { Plus, Trash2, Droplet, Minus, Settings2, Utensils, Star } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { Ring, Bar } from '@/components/ui/Ring'
import { todayKey } from '@/lib/date'
import { useT } from '@/i18n'
import { useGoals } from './goals'
import type { Meal, WaterEntry, NutritionGoals } from './types'

const WATER_STEP = 250

export function Ernaehrung() {
  const t = useT()
  const today = todayKey()
  const meals = useRepo<Meal>('meals')
  const water = useRepo<WaterEntry>('water')
  const { goals, setGoals } = useGoals()
  const [adding, setAdding] = useState(false)
  const [editGoals, setEditGoals] = useState(false)

  const todayMeals = useMemo(() => meals.items.filter((m) => m.date === today), [meals.items, today])
  const todayWater = useMemo(() => water.items.filter((w) => w.date === today), [water.items, today])

  const totals = todayMeals.reduce(
    (a, m) => ({
      kcal: a.kcal + (m.kcal || 0),
      protein: a.protein + (m.protein || 0),
      carbs: a.carbs + (m.carbs || 0),
      fat: a.fat + (m.fat || 0),
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  )
  const waterMl = todayWater.reduce((a, w) => a + (w.ml || 0), 0)

  async function addWater() {
    try {
      await water.add({ date: today, ml: WATER_STEP } as Omit<WaterEntry, 'id' | 'createdAt' | 'updatedAt'>)
    } catch (e) {
      toast(e instanceof Error ? e.message : t('Fehler', 'Error'), 'error')
    }
  }
  async function removeWater() {
    const last = todayWater[0]
    if (last) await water.remove(last.id)
  }

  // Favourites first, then recent distinct meals, for one-tap re-logging.
  const quickItems = useMemo(() => {
    const seen = new Set<string>()
    const pick: Meal[] = []
    for (const m of meals.items.filter((x) => x.favorite)) {
      const k = m.name.toLowerCase()
      if (!seen.has(k)) {
        seen.add(k)
        pick.push(m)
      }
    }
    const recent = [...meals.items].sort((a, b) => (a.date < b.date ? 1 : -1))
    for (const m of recent) {
      if (pick.length >= 8) break
      const k = m.name.toLowerCase()
      if (!seen.has(k)) {
        seen.add(k)
        pick.push(m)
      }
    }
    return pick
  }, [meals.items])

  async function relog(m: Meal) {
    try {
      await meals.add({ date: today, name: m.name, kcal: m.kcal, protein: m.protein, carbs: m.carbs, fat: m.fat } as Omit<Meal, 'id' | 'createdAt' | 'updatedAt'>)
      toast(t('Mahlzeit geloggt', 'Meal logged'))
    } catch (e) {
      toast(e instanceof Error ? e.message : t('Fehler', 'Error'), 'error')
    }
  }

  async function toggleFav(m: Meal) {
    try {
      await meals.update(m.id, { favorite: !m.favorite })
    } catch (e) {
      toast(e instanceof Error ? e.message : t('Fehler', 'Error'), 'error')
    }
  }

  return (
    <div className="space-y-6">
      {/* kcal ring + macros */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg">{t('Heute', 'Today')}</h3>
          <button className="btn-ghost !px-2" aria-label={t('Ziele', 'Goals')} onClick={() => setEditGoals(true)}>
            <Settings2 className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-3 flex flex-col items-center gap-6 sm:flex-row">
          <Ring value={totals.kcal} max={goals.kcal}>
            <span className="text-2xl font-medium tabular-nums">{Math.round(totals.kcal)}</span>
            <span className="text-xs text-muted">{t('von', 'of')} {goals.kcal} kcal</span>
          </Ring>
          <div className="w-full flex-1 space-y-3">
            <Bar label={t('Protein', 'Protein')} value={totals.protein} max={goals.protein} />
            <Bar label={t('Kohlenhydrate', 'Carbs')} value={totals.carbs} max={goals.carbs} />
            <Bar label={t('Fett', 'Fat')} value={totals.fat} max={goals.fat} />
          </div>
        </div>
      </div>

      {/* Water */}
      <div className="card flex items-center justify-between p-5">
        <div className="flex items-center gap-3">
          <Droplet className="h-6 w-6 text-accent" />
          <div>
            <p className="font-medium tabular-nums">
              {(waterMl / 1000).toLocaleString('de-DE')} / {(goals.waterMl / 1000).toLocaleString('de-DE')} l
            </p>
            <p className="text-xs text-muted">{Math.round((waterMl / goals.waterMl) * 100) || 0}% {t('des Ziels', 'of goal')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-ghost !px-2" aria-label={t('Weniger', 'Less')} onClick={removeWater} disabled={todayWater.length === 0}>
            <Minus className="h-5 w-5" />
          </button>
          <button className="btn-primary !px-3" onClick={addWater}>
            <Plus className="h-4 w-4" /> {WATER_STEP} ml
          </button>
        </div>
      </div>

      {/* Today's meals */}
      <div>
        <div className="mb-2 flex items-center justify-between px-1">
          <h3 className="text-lg">{t('Mahlzeiten', 'Meals')}</h3>
          <button className="btn-primary" onClick={() => setAdding(true)}>
            <Plus className="h-4 w-4" /> {t('Mahlzeit', 'Meal')}
          </button>
        </div>

        {quickItems.length > 0 && (
          <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1">
            {quickItems.map((m) => (
              <button
                key={m.id}
                onClick={() => relog(m)}
                className="flex shrink-0 items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm text-ink hover:bg-accent-soft/50"
              >
                {m.favorite && <Star className="h-3.5 w-3.5 fill-accent text-accent" />}
                {m.name}
                <span className="text-xs text-muted tabular-nums">{Math.round(m.kcal)}</span>
              </button>
            ))}
          </div>
        )}

        {!meals.loading && todayMeals.length === 0 && (
          <EmptyState icon={<Utensils className="h-8 w-8" />} title={t('Noch nichts geloggt', 'Nothing logged yet')} hint={t('Trag deine erste Mahlzeit für heute ein.', 'Log your first meal for today.')} />
        )}

        {todayMeals.length > 0 && (
          <ul className="card divide-y divide-line">
            {todayMeals.map((m) => (
              <li key={m.id} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate">{m.name}</p>
                  <p className="text-xs text-muted tabular-nums">
                    {Math.round(m.kcal)} kcal
                    {m.protein ? ` · P ${m.protein}` : ''}
                    {m.carbs ? ` · K ${m.carbs}` : ''}
                    {m.fat ? ` · F ${m.fat}` : ''}
                  </p>
                </div>
                <button
                  className={m.favorite ? 'text-accent' : 'text-muted hover:text-accent'}
                  aria-label={m.favorite ? t('Favorit entfernen', 'Unfavourite') : t('Als Favorit', 'Favourite')}
                  onClick={() => toggleFav(m)}
                >
                  <Star className={`h-4 w-4 ${m.favorite ? 'fill-accent' : ''}`} />
                </button>
                <button
                  className="text-muted hover:text-red-500"
                  aria-label={t('Löschen', 'Delete')}
                  onClick={() => meals.remove(m.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Modal open={adding} onClose={() => setAdding(false)} title={t('Mahlzeit loggen', 'Log meal')}>
        <MealForm
          onCancel={() => setAdding(false)}
          onSave={async (data) => {
            try {
              await meals.add({ ...data, date: today } as Omit<Meal, 'id' | 'createdAt' | 'updatedAt'>)
              toast(t('Mahlzeit geloggt', 'Meal logged'))
              setAdding(false)
            } catch (e) {
              toast(e instanceof Error ? e.message : t('Speichern fehlgeschlagen', 'Could not save'), 'error')
            }
          }}
        />
      </Modal>

      <Modal open={editGoals} onClose={() => setEditGoals(false)} title={t('Tagesziele', 'Daily goals')}>
        <GoalsForm
          goals={goals}
          onCancel={() => setEditGoals(false)}
          onSave={(g) => {
            setGoals(g)
            setEditGoals(false)
            toast(t('Ziele gespeichert', 'Goals saved'))
          }}
        />
      </Modal>
    </div>
  )
}

function MealForm({
  onSave,
  onCancel,
}: {
  onSave: (d: { name: string; kcal: number; protein?: number; carbs?: number; fat?: number }) => void
  onCancel: () => void
}) {
  const t = useT()
  const [name, setName] = useState('')
  const [kcal, setKcal] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')

  const num = (s: string) => (s ? Number(s) : undefined)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !kcal) return
    onSave({
      name: name.trim(),
      kcal: Number(kcal),
      protein: num(protein),
      carbs: num(carbs),
      fat: num(fat),
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block text-sm">
        <span className="text-muted">{t('Name', 'Name')}</span>
        <input className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} autoFocus placeholder={t('z.B. Porridge mit Beeren', 'e.g. porridge with berries')} />
      </label>
      <label className="block text-sm">
        <span className="text-muted">{t('Kalorien (kcal)', 'Calories (kcal)')}</span>
        <input type="number" min="0" className="input mt-1" value={kcal} onChange={(e) => setKcal(e.target.value)} />
      </label>
      <div className="grid grid-cols-3 gap-2">
        <label className="block text-sm">
          <span className="text-muted">{t('Protein', 'Protein')}</span>
          <input type="number" min="0" className="input mt-1" value={protein} onChange={(e) => setProtein(e.target.value)} />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t('Kohlenh.', 'Carbs')}</span>
          <input type="number" min="0" className="input mt-1" value={carbs} onChange={(e) => setCarbs(e.target.value)} />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t('Fett', 'Fat')}</span>
          <input type="number" min="0" className="input mt-1" value={fat} onChange={(e) => setFat(e.target.value)} />
        </label>
      </div>
      <div className="flex justify-end gap-2 pt-1">
        <button type="button" className="btn-ghost" onClick={onCancel}>
          {t('Abbrechen', 'Cancel')}
        </button>
        <button type="submit" className="btn-primary">
          {t('Loggen', 'Log')}
        </button>
      </div>
    </form>
  )
}

function GoalsForm({
  goals,
  onSave,
  onCancel,
}: {
  goals: NutritionGoals
  onSave: (g: NutritionGoals) => void
  onCancel: () => void
}) {
  const t = useT()
  const [kcal, setKcal] = useState(goals.kcal.toString())
  const [protein, setProtein] = useState(goals.protein.toString())
  const [carbs, setCarbs] = useState(goals.carbs.toString())
  const [fat, setFat] = useState(goals.fat.toString())
  const [waterMl, setWaterMl] = useState(goals.waterMl.toString())

  function submit(e: React.FormEvent) {
    e.preventDefault()
    onSave({
      kcal: Number(kcal) || 0,
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fat: Number(fat) || 0,
      waterMl: Number(waterMl) || 0,
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <p className="text-xs text-muted">{t('Gerätelokal gespeichert. Cloud-Sync der Ziele kommt später.', 'Stored on this device. Cloud sync for goals comes later.')}</p>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm">
          <span className="text-muted">kcal</span>
          <input type="number" className="input mt-1" value={kcal} onChange={(e) => setKcal(e.target.value)} />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t('Wasser (ml)', 'Water (ml)')}</span>
          <input type="number" step="250" className="input mt-1" value={waterMl} onChange={(e) => setWaterMl(e.target.value)} />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t('Protein (g)', 'Protein (g)')}</span>
          <input type="number" className="input mt-1" value={protein} onChange={(e) => setProtein(e.target.value)} />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t('Kohlenhydrate (g)', 'Carbs (g)')}</span>
          <input type="number" className="input mt-1" value={carbs} onChange={(e) => setCarbs(e.target.value)} />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t('Fett (g)', 'Fat (g)')}</span>
          <input type="number" className="input mt-1" value={fat} onChange={(e) => setFat(e.target.value)} />
        </label>
      </div>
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
