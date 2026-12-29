import { useEffect, useMemo, useState } from 'react'
import { orderBy } from 'firebase/firestore'
import { Pencil, Trash2, Heart, Sparkles } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { toast } from '@/components/ui/toast'
import { useT } from '@/i18n'
import { todayKey, mondayOf, addDays, weekdayShort } from '@/lib/date'
import { type Habit, type HabitLog, habitIcon, HABIT_ICON_KEYS, SEED_HABITS } from './habits'

export function Habits() {
  const t = useT()
  const habitsRepo = useRepo<Habit>('habits', [orderBy('order', 'asc')])
  const logRepo = useRepo<HabitLog>('habitLog')
  const today = todayKey()
  const [editing, setEditing] = useState(false)

  const habits = habitsRepo.items
  const total = habits.length

  const doneToday = useMemo(
    () => new Set(logRepo.items.filter((l) => l.date === today).map((l) => l.habitId)),
    [logRepo.items, today],
  )
  const doneCount = habits.filter((h) => doneToday.has(h.id)).length
  const allDone = total > 0 && doneCount === total

  const weekStart = mondayOf(today)
  const week = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart])
  const doneByDay = useMemo(() => {
    const m = new Map<string, number>()
    for (const d of week) {
      const set = new Set(logRepo.items.filter((l) => l.date === d).map((l) => l.habitId))
      m.set(d, habits.filter((h) => set.has(h.id)).length)
    }
    return m
  }, [week, logRepo.items, habits])

  async function toggle(h: Habit) {
    try {
      const existing = logRepo.items.find((l) => l.date === today && l.habitId === h.id)
      if (existing) await logRepo.remove(existing.id)
      else await logRepo.add({ date: today, habitId: h.id })
    } catch (err) {
      toast(err instanceof Error ? err.message : t('Fehler', 'Error'), 'error')
    }
  }

  async function seed() {
    try {
      for (const h of SEED_HABITS) await habitsRepo.add(h)
    } catch (err) {
      toast(err instanceof Error ? err.message : t('Fehler', 'Error'), 'error')
    }
  }

  if (habitsRepo.loading) return null

  return (
    <div className="card relative mt-6 overflow-hidden p-5">
      {allDone && <SparkleField />}

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-accent/70">little rituals</p>
          <h2 className="text-xl">{t('Tägliche Rituale', 'Daily rituals')}</h2>
        </div>
        <div className="flex items-center gap-3">
          {total > 0 && (
            <span className="text-sm text-muted">
              {doneCount} / {total}
            </span>
          )}
          <button onClick={() => setEditing(true)} className="btn-ghost !px-2" aria-label={t('Rituale bearbeiten', 'Edit rituals')}>
            <Pencil className="h-4 w-4" />
          </button>
        </div>
      </div>

      {total === 0 ? (
        <div className="relative mt-4 flex flex-col items-center gap-3 py-4 text-center">
          <p className="text-sm text-muted">{t('Noch keine Rituale. Starte mit ein paar Vorschlägen.', 'No rituals yet. Start with a few suggestions.')}</p>
          <button onClick={seed} className="btn-primary">
            {t('Starter-Rituale laden', 'Load starter rituals')}
          </button>
          <button onClick={() => setEditing(true)} className="btn-ghost text-sm">
            {t('oder eigene anlegen', 'or create your own')}
          </button>
        </div>
      ) : (
        <>
          <div className="relative mt-5 flex justify-between gap-1">
            {habits.map((h) => {
              const Icon = habitIcon(h.icon)
              const done = doneToday.has(h.id)
              return (
                <button
                  key={h.id}
                  onClick={() => toggle(h)}
                  className="flex flex-1 flex-col items-center gap-1.5"
                  aria-pressed={done}
                  aria-label={h.name}
                >
                  <span
                    className={`flex h-14 w-14 items-center justify-center rounded-full border transition-all ${
                      done
                        ? 'border-accent bg-accent text-white shadow-soft'
                        : 'border-line bg-accent-soft/40 text-accent'
                    }`}
                  >
                    <Icon className="h-6 w-6" strokeWidth={1.75} />
                  </span>
                  <span className="line-clamp-1 text-[11px] text-muted">{h.name}</span>
                </button>
              )
            })}
          </div>

          <div className="relative mt-5 border-t border-line/60 pt-4">
            <div className="grid grid-cols-7 gap-1">
              {week.map((d) => {
                const n = doneByDay.get(d) ?? 0
                const full = total > 0 && n === total
                const isToday = d === today
                return (
                  <div key={d} className="flex flex-col items-center gap-1">
                    <span className="text-[10px] text-muted">{weekdayShort(d)}</span>
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full ${
                        isToday ? 'border-2 border-accent' : 'border border-line'
                      } ${full ? 'bg-accent' : ''}`}
                    >
                      {!full && n > 0 && <span className="h-2 w-2 rounded-full bg-accent/60" />}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {allDone && (
            <p className="relative mt-4 flex items-center justify-center gap-1.5 font-script text-2xl text-accent">
              all rituals done <Heart className="h-5 w-5 fill-accent" />
            </p>
          )}
        </>
      )}

      {editing && (
        <HabitEditor
          items={habits}
          onAdd={(p) => habitsRepo.add(p)}
          onUpdate={(id, patch) => habitsRepo.update(id, patch)}
          onRemove={(id) => habitsRepo.remove(id)}
          onSeed={seed}
          onClose={() => setEditing(false)}
        />
      )}
    </div>
  )
}

type Spot = { top?: string; left?: string; right?: string; bottom?: string; size: number; delay: number }

const SPARKLES: Spot[] = [
  { top: '8%', left: '8%', size: 16, delay: 0 },
  { top: '16%', right: '12%', size: 12, delay: 0.5 },
  { top: '46%', left: '12%', size: 10, delay: 1.1 },
  { top: '32%', right: '22%', size: 14, delay: 0.8 },
  { bottom: '20%', left: '20%', size: 12, delay: 1.4 },
  { bottom: '14%', right: '16%', size: 16, delay: 0.3 },
]

function SparkleField() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {SPARKLES.map((s, i) => (
        <Sparkles
          key={i}
          className="absolute text-accent/70"
          style={{
            top: s.top,
            left: s.left,
            right: s.right,
            bottom: s.bottom,
            width: s.size,
            height: s.size,
            animation: `twinkle 2.4s ease-in-out ${s.delay}s infinite`,
          }}
        />
      ))}
    </div>
  )
}

function HabitEditor({
  items,
  onAdd,
  onUpdate,
  onRemove,
  onSeed,
  onClose,
}: {
  items: Habit[]
  onAdd: (p: Omit<Habit, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>
  onUpdate: (id: string, patch: Partial<Habit>) => Promise<void>
  onRemove: (id: string) => Promise<void>
  onSeed: () => Promise<void>
  onClose: () => void
}) {
  const t = useT()
  async function add() {
    try {
      await onAdd({ name: t('Neues Ritual', 'New ritual'), icon: 'sparkles', order: items.length })
    } catch (err) {
      toast(err instanceof Error ? err.message : t('Fehler', 'Error'), 'error')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-card p-5 pb-8 shadow-soft sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-xl">{t('Rituale bearbeiten', 'Edit rituals')}</h3>
          <button onClick={onClose} className="btn-ghost text-sm">
            {t('Fertig', 'Done')}
          </button>
        </div>

        <div className="space-y-2">
          {items.map((h) => (
            <HabitRow key={h.id} habit={h} onUpdate={onUpdate} onRemove={onRemove} />
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-2">
          <button onClick={add} className="btn-primary">
            {t('Neues Ritual', 'New ritual')}
          </button>
          {items.length === 0 && (
            <button onClick={onSeed} className="btn-ghost text-sm">
              {t('Starter-Rituale laden', 'Load starter rituals')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function HabitRow({
  habit,
  onUpdate,
  onRemove,
}: {
  habit: Habit
  onUpdate: (id: string, patch: Partial<Habit>) => Promise<void>
  onRemove: (id: string) => Promise<void>
}) {
  const [name, setName] = useState(habit.name)
  const [picker, setPicker] = useState(false)
  const Icon = habitIcon(habit.icon)
  const t = useT()

  useEffect(() => {
    setName(habit.name)
  }, [habit.name])

  function commitName() {
    const v = name.trim()
    if (!v) {
      setName(habit.name)
      return
    }
    if (v !== habit.name) onUpdate(habit.id, { name: v }).catch((err) => toast(err instanceof Error ? err.message : t('Fehler', 'Error'), 'error'))
  }

  return (
    <div className="rounded-xl border border-line p-3">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setPicker((p) => !p)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft/50 text-accent"
          aria-label={t('Icon wählen', 'Choose icon')}
        >
          <Icon className="h-5 w-5" strokeWidth={1.75} />
        </button>
        <input
          className="input flex-1"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={commitName}
          placeholder={t('Name', 'Name')}
        />
        <button
          onClick={() => onRemove(habit.id).catch((err) => toast(err instanceof Error ? err.message : t('Fehler', 'Error'), 'error'))}
          className="shrink-0 text-muted hover:text-red-500"
          aria-label={t('Ritual löschen', 'Delete ritual')}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      {picker && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {HABIT_ICON_KEYS.map((k) => {
            const I = habitIcon(k)
            return (
              <button
                key={k}
                onClick={() => {
                  onUpdate(habit.id, { icon: k }).catch((err) => toast(err instanceof Error ? err.message : t('Fehler', 'Error'), 'error'))
                  setPicker(false)
                }}
                className={`flex h-9 w-9 items-center justify-center rounded-full border ${
                  habit.icon === k ? 'border-accent bg-accent text-white' : 'border-line text-accent'
                }`}
                aria-label={k}
              >
                <I className="h-4 w-4" strokeWidth={1.75} />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
