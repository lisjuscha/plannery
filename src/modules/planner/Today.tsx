import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { RefreshCw, Plus, Check, Trash2, Target, Sparkles } from 'lucide-react'
import { NAV_ITEMS } from '@/app/navItems'
import { isEnabled, useModulePrefs } from '@/app/modulePrefs'
import { useDisplayName } from '@/app/profile'
import { useRepo } from '@/data/firestore'
import { toast } from '@/components/ui/toast'
import { formatLong, todayKey } from '@/lib/date'
import { useAuth } from '@/auth/AuthProvider'
import { AFFIRMATIONS } from '@/content/affirmations'
import { BIBLE_VERSES } from '@/content/bibleVerses'
import { useAffirmationSource } from '@/app/contentPrefs'
import { useT, useLang } from '@/i18n'
import { Habits } from './HabitsCard'
import type { Goal, PlannerTask } from './types'

export function Today() {
  const { user } = useAuth()
  const t = useT()
  const lang = useLang()
  const source = useAffirmationSource()
  const { name: displayName } = useDisplayName()
  const prefs = useModulePrefs()
  const name = displayName || (user?.email?.split('@')[0] ?? '')
  const hour = new Date().getHours()
  const greeting = hour < 11 ? t('Guten Morgen', 'Good morning') : hour < 18 ? t('Hallo', 'Hello') : t('Guten Abend', 'Good evening')
  const tiles = NAV_ITEMS.filter((i) => !i.end && isEnabled(prefs, i.key))

  const affItems = useMemo(
    () =>
      source === 'bible'
        ? BIBLE_VERSES.map((v) => ({ text: v[lang].text, ref: v[lang].ref }))
        : AFFIRMATIONS[lang].map((text) => ({ text, ref: undefined as string | undefined })),
    [source, lang],
  )
  const [aff, setAff] = useState(() => Math.floor(Math.random() * 997))
  const current = affItems[aff % affItems.length]

  return (
    <section>
      {/* Decorative greeting banner */}
      <div className="relative overflow-hidden rounded-3xl border border-line/60 bg-gradient-to-br from-accent-soft via-accent-soft/40 to-card p-6 shadow-soft">
        <Sparkles className="absolute right-4 top-4 h-5 w-5 text-accent/40" strokeWidth={1.5} />
        <p className="font-script text-base text-accent/80">one step at a time</p>
        <p className="mt-1 font-script text-4xl leading-tight text-accent">
          {greeting}
          {name ? `, ${name}` : ''}
        </p>
        <h1 className="mt-1 text-lg text-ink/80">{formatLong(todayKey())}</h1>
      </div>

      <div className="card mt-5 flex items-center gap-3 p-5">
        <div className="flex-1">
          <p className="font-serif text-lg italic">{current.text}</p>
          {current.ref && <p className="mt-1 text-xs text-muted">— {current.ref}</p>}
        </div>
        <button
          onClick={() => setAff((a) => a + 1)}
          className="btn-ghost shrink-0 !px-2"
          aria-label={source === 'bible' ? t('Anderer Vers', 'Another verse') : t('Andere Affirmation', 'Another affirmation')}
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {/* Module cards — atelier style */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {tiles.map((tile) => (
          <Link
            key={tile.to}
            to={tile.to}
            className="group overflow-hidden rounded-2xl border border-line bg-card shadow-soft transition-transform hover:-translate-y-0.5"
          >
            <div className="bg-accent-soft/60 px-4 pb-2 pt-3">
              <span className="font-script text-sm text-accent">{tile.tagline}</span>
            </div>
            <div className="flex items-center gap-3 p-4">
              <tile.icon className="h-6 w-6 shrink-0 text-accent" strokeWidth={1.75} />
              <span className="text-sm font-medium">{t(tile.label, tile.labelEn)}</span>
            </div>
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
