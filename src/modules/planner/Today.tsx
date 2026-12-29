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
import { useT, useLang } from '@/i18n'
import { Habits } from './HabitsCard'
import type { Goal, PlannerTask } from './types'

export function Today() {
  const { user } = useAuth()
  const t = useT()
  const lang = useLang()
  const { name: displayName } = useDisplayName()
  const prefs = useModulePrefs()
  const name = displayName || (user?.email?.split('@')[0] ?? '')
  const hour = new Date().getHours()
  const greeting = hour < 11 ? t('Guten Morgen', 'Good morning') : hour < 18 ? t('Hallo', 'Hello') : t('Guten Abend', 'Good evening')
  const tiles = NAV_ITEMS.filter((i) => !i.end && isEnabled(prefs, i.key))
  const affList = AFFIRMATIONS[lang]
  const [aff, setAff] = useState(() => Math.floor(Math.random() * affList.length))

  return (
    <section>
      <p className="font-script text-4xl text-accent">{greeting}{name ? `, ${name}` : ''}</p>
      <h1 className="mt-1 text-2xl">{formatLong(todayKey())}</h1>

      <div className="card mt-5 flex items-center gap-3 p-5">
        <p className="flex-1 font-serif text-lg italic">{affList[aff % affList.length]}</p>
        <button
          onClick={() => setAff((a) => (a + 1) % affList.length)}
          className="btn-ghost shrink-0 !px-2"
          aria-label={t('Andere Affirmation', 'Another affirmation')}
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {tiles.map((tile) => (
          <Link
            key={tile.to}
            to={tile.to}
            className="card group flex flex-col gap-3 p-5 transition-transform hover:-translate-y-0.5"
          >
            <tile.icon className="h-6 w-6 text-accent" strokeWidth={1.75} />
            <span className="text-sm font-medium">{t(tile.label, tile.labelEn)}</span>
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
  const t = useT()
  const today = todayKey()
  const { items, add, update, remove } = useRepo<PlannerTask>('plannerEntries')
  const [title, setTitle] = useState('')
  const todays = useMemo(
    () => items.filter((task) => task.date === today).sort((a, b) => Number(a.done) - Number(b.done)),
    [items, today],
  )

  async function onAdd(e: React.FormEvent) {
    e.preventDefault()
    const v = title.trim()
    if (!v) return
    try {
      await add({ date: today, title: v, done: false } as Omit<PlannerTask, 'id' | 'createdAt' | 'updatedAt'>)
      setTitle('')
    } catch (err) {
      toast(err instanceof Error ? err.message : t('Fehler', 'Error'), 'error')
    }
  }

  return (
    <div className="card mt-6 p-5">
      <h2 className="mb-3 text-xl">{t('Aufgaben heute', 'Tasks today')}</h2>
      <form onSubmit={onAdd} className="mb-3 flex gap-2">
        <input className="input flex-1" placeholder={t('Was steht an?', 'What’s on?')} value={title} onChange={(e) => setTitle(e.target.value)} />
        <button type="submit" className="btn-primary !px-3" aria-label={t('Hinzufügen', 'Add')}>
          <Plus className="h-5 w-5" />
        </button>
      </form>
      {todays.length === 0 ? (
        <p className="text-sm text-muted">{t('Noch keine Aufgaben für heute.', 'No tasks for today yet.')}</p>
      ) : (
        <ul className="divide-y divide-line">
          {todays.map((task) => (
            <li key={task.id} className="flex items-center gap-3 py-2">
              <button
                onClick={() => update(task.id, { done: !task.done })}
                aria-label={task.done ? t('Offen', 'Reopen') : t('Erledigt', 'Done')}
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                  task.done ? 'border-accent bg-accent text-white' : 'border-line'
                }`}
              >
                {task.done && <Check className="h-4 w-4" />}
              </button>
              <span className={`flex-1 ${task.done ? 'text-muted line-through' : ''}`}>{task.title}</span>
              <button onClick={() => remove(task.id)} className="text-muted hover:text-red-500" aria-label={t('Löschen', 'Delete')}>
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
  const t = useT()
  const { items, add, update, remove } = useRepo<Goal>('goals')
  const [title, setTitle] = useState('')
  const sorted = useMemo(() => [...items].sort((a, b) => Number(a.done) - Number(b.done)), [items])

  async function onAdd(e: React.FormEvent) {
    e.preventDefault()
    const v = title.trim()
    if (!v) return
    try {
      await add({ title: v, done: false } as Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>)
      setTitle('')
    } catch (err) {
      toast(err instanceof Error ? err.message : t('Fehler', 'Error'), 'error')
    }
  }

  return (
    <div className="card mt-6 p-5">
      <h2 className="mb-3 flex items-center gap-2 text-xl">
        <Target className="h-5 w-5 text-accent" /> {t('Ziele', 'Goals')}
      </h2>
      <form onSubmit={onAdd} className="mb-3 flex gap-2">
        <input className="input flex-1" placeholder={t('Ein Ziel …', 'A goal …')} value={title} onChange={(e) => setTitle(e.target.value)} />
        <button type="submit" className="btn-primary !px-3" aria-label={t('Hinzufügen', 'Add')}>
          <Plus className="h-5 w-5" />
        </button>
      </form>
      {sorted.length === 0 ? (
        <p className="text-sm text-muted">{t('Noch keine Ziele.', 'No goals yet.')}</p>
      ) : (
        <ul className="divide-y divide-line">
          {sorted.map((g) => (
            <li key={g.id} className="flex items-center gap-3 py-2">
              <button
                onClick={() => update(g.id, { done: !g.done })}
                aria-label={g.done ? t('Offen', 'Reopen') : t('Erledigt', 'Done')}
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                  g.done ? 'border-accent bg-accent text-white' : 'border-line'
                }`}
              >
                {g.done && <Check className="h-4 w-4" />}
              </button>
              <span className={`flex-1 ${g.done ? 'text-muted line-through' : ''}`}>{g.title}</span>
              <button onClick={() => remove(g.id)} className="text-muted hover:text-red-500" aria-label={t('Löschen', 'Delete')}>
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
