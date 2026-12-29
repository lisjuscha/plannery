import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { RefreshCw, Plus, Check, Trash2, Target } from 'lucide-react'
import { NAV_ITEMS } from '@/app/navItems'
import { isEnabled, useModulePrefs } from '@/app/modulePrefs'
import { useDisplayName } from '@/app/profile'
import { useRepo } from '@/data/firestore'
import { toast } from '@/components/ui/toast'
import { formatLong, todayKey } from '@/lib/date'
import { useAuth } from '@/auth/AuthProvider'
import { AFFIRMATIONS } from '@/content/affirmations'
import { Habits } from './HabitsCard'
import type { Goal, PlannerTask } from './types'

export function Today() {
  const { user } = useAuth()
  const { name: displayName } = useDisplayName()
  const prefs = useModulePrefs()
  const name = displayName || (user?.email?.split('@')[0] ?? '')
  const hour = new Date().getHours()
  const greeting = hour < 11 ? 'Guten Morgen' : hour < 18 ? 'Hallo' : 'Guten Abend'
  const tiles = NAV_ITEMS.filter((i) => !i.end && isEnabled(prefs, i.key))
  const [aff, setAff] = useState(() => Math.floor(Math.random() * AFFIRMATIONS.length))

  return (
    <section>
      <p className="font-script text-4xl text-accent">{greeting}{name ? `, ${name}` : ''}</p>
      <h1 className="mt-1 text-2xl">{formatLong(todayKey())}</h1>

      <div className="card mt-5 flex items-center gap-3 p-5">
        <p className="flex-1 font-serif text-lg italic">{AFFIRMATIONS[aff]}</p>
        <button
          onClick={() => setAff((a) => (a + 1) % AFFIRMATIONS.length)}
          className="btn-ghost shrink-0 !px-2"
          aria-label="Andere Affirmation"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {tiles.map((t) => (
          <Link
            key={t.to}
            to={t.to}
            className="card group flex flex-col gap-3 p-5 transition-transform hover:-translate-y-0.5"
          >
            <t.icon className="h-6 w-6 text-accent" strokeWidth={1.75} />
            <span className="text-sm font-medium">{t.label}</span>
          </Link>
        ))}
      </div>

      <Habits />
      <Tasks />
      <Goals />
    </section>
  )
}

function Tasks() {
  const today = todayKey()
  const { items, add, update, remove } = useRepo<PlannerTask>('plannerEntries')
  const [title, setTitle] = useState('')
  const todays = useMemo(
    () => items.filter((t) => t.date === today).sort((a, b) => Number(a.done) - Number(b.done)),
    [items, today],
  )

  async function onAdd(e: React.FormEvent) {
    e.preventDefault()
    const t = title.trim()
    if (!t) return
    try {
      await add({ date: today, title: t, done: false } as Omit<PlannerTask, 'id' | 'createdAt' | 'updatedAt'>)
      setTitle('')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Fehler', 'error')
    }
  }

  return (
    <div className="card mt-6 p-5">
      <h2 className="mb-3 text-xl">Aufgaben heute</h2>
      <form onSubmit={onAdd} className="mb-3 flex gap-2">
        <input className="input flex-1" placeholder="Was steht an?" value={title} onChange={(e) => setTitle(e.target.value)} />
        <button type="submit" className="btn-primary !px-3" aria-label="Hinzufügen">
          <Plus className="h-5 w-5" />
        </button>
      </form>
      {todays.length === 0 ? (
        <p className="text-sm text-muted">Noch keine Aufgaben für heute.</p>
      ) : (
        <ul className="divide-y divide-line">
          {todays.map((t) => (
            <li key={t.id} className="flex items-center gap-3 py-2">
              <button
                onClick={() => update(t.id, { done: !t.done })}
                aria-label={t.done ? 'Offen' : 'Erledigt'}
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                  t.done ? 'border-accent bg-accent text-white' : 'border-line'
                }`}
              >
                {t.done && <Check className="h-4 w-4" />}
              </button>
              <span className={`flex-1 ${t.done ? 'text-muted line-through' : ''}`}>{t.title}</span>
              <button onClick={() => remove(t.id)} className="text-muted hover:text-red-500" aria-label="Löschen">
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Goals() {
  const { items, add, update, remove } = useRepo<Goal>('goals')
  const [title, setTitle] = useState('')
  const sorted = useMemo(() => [...items].sort((a, b) => Number(a.done) - Number(b.done)), [items])

  async function onAdd(e: React.FormEvent) {
    e.preventDefault()
    const t = title.trim()
    if (!t) return
    try {
      await add({ title: t, done: false } as Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>)
      setTitle('')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Fehler', 'error')
    }
  }

  return (
    <div className="card mt-6 p-5">
      <h2 className="mb-3 flex items-center gap-2 text-xl">
        <Target className="h-5 w-5 text-accent" /> Ziele
      </h2>
      <form onSubmit={onAdd} className="mb-3 flex gap-2">
        <input className="input flex-1" placeholder="Ein Ziel …" value={title} onChange={(e) => setTitle(e.target.value)} />
        <button type="submit" className="btn-primary !px-3" aria-label="Hinzufügen">
          <Plus className="h-5 w-5" />
        </button>
      </form>
      {sorted.length === 0 ? (
        <p className="text-sm text-muted">Noch keine Ziele.</p>
      ) : (
        <ul className="divide-y divide-line">
          {sorted.map((g) => (
            <li key={g.id} className="flex items-center gap-3 py-2">
              <button
                onClick={() => update(g.id, { done: !g.done })}
                aria-label={g.done ? 'Offen' : 'Erledigt'}
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                  g.done ? 'border-accent bg-accent text-white' : 'border-line'
                }`}
              >
                {g.done && <Check className="h-4 w-4" />}
              </button>
              <span className={`flex-1 ${g.done ? 'text-muted line-through' : ''}`}>{g.title}</span>
              <button onClick={() => remove(g.id)} className="text-muted hover:text-red-500" aria-label="Löschen">
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
