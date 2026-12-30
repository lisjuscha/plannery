import { useMemo, useState } from 'react'
import { Plus, Check, Trash2, ChevronDown, ChevronRight, Target } from 'lucide-react'
import { useRepo } from '@/data/firestore'
import { Page } from '@/components/ui/Page'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/cn'
import { formatLong } from '@/lib/date'
import { useT, useLang } from '@/i18n'
import { HORIZONS, HORIZON_LABEL, goalProgress, type Goal, type GoalHorizon, type SubTask } from './types'

type NewGoal = Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>
type Filter = 'all' | GoalHorizon | 'none'

export function GoalsPage() {
  const t = useT()
  const lang = useLang()
  const { items, add, update, remove } = useRepo<Goal>('goals')
  const [filter, setFilter] = useState<Filter>('all')
  const [title, setTitle] = useState('')
  const [horizon, setHorizon] = useState<GoalHorizon | ''>('')
  const [due, setDue] = useState('')

  async function onAdd(e: React.FormEvent) {
    e.preventDefault()
    const v = title.trim()
    if (!v) return
    try {
      await add({ title: v, done: false, horizon: horizon || undefined, due: due || undefined, subtasks: [] } as NewGoal)
      setTitle('')
      setDue('')
    } catch (err) {
      toast(err instanceof Error ? err.message : t('Fehler', 'Error'), 'error')
    }
  }

  // Group by horizon; goals without one land in a trailing "none" group.
  const groups = useMemo(() => {
    const order: Filter[] = ['year', 'month', 'week', 'none']
    const byKey = (g: Goal): Filter => g.horizon ?? 'none'
    const sortFn = (a: Goal, b: Goal) => Number(a.done) - Number(b.done)
    return order
      .filter((k) => filter === 'all' || filter === k)
      .map((k) => ({ key: k, items: items.filter((g) => byKey(g) === k).sort(sortFn) }))
      .filter((grp) => grp.items.length > 0)
  }, [items, filter])

  const chips: { key: Filter; label: string }[] = [
    { key: 'all', label: t('Alle', 'All') },
    ...HORIZONS.map((h) => ({ key: h as Filter, label: HORIZON_LABEL[h][lang] })),
    { key: 'none', label: t('Ohne', 'None') },
  ]

  return (
    <Page title={t('Ziele', 'Goals')} subtitle={t('Vorhaben mit Unterschritten', 'Intentions with subtasks')}>
      <form onSubmit={onAdd} className="card mb-4 space-y-3 p-4">
        <input className="input" placeholder={t('Ein Ziel …', 'A goal …')} value={title} onChange={(e) => setTitle(e.target.value)} />
        <div className="flex gap-2">
          <select className="input flex-1" value={horizon} onChange={(e) => setHorizon(e.target.value as GoalHorizon | '')}>
            <option value="">{t('Kein Zeithorizont', 'No horizon')}</option>
            {HORIZONS.map((h) => (
              <option key={h} value={h}>
                {HORIZON_LABEL[h][lang]}
              </option>
            ))}
          </select>
          <input type="date" className="input flex-1" value={due} onChange={(e) => setDue(e.target.value)} aria-label={t('Zieldatum', 'Due date')} />
          <button type="submit" className="btn-primary !px-3" aria-label={t('Hinzufügen', 'Add')}>
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </form>

      <div className="mb-4 flex flex-wrap gap-2">
        {chips.map((c) => (
          <button
            key={c.key}
            onClick={() => setFilter(c.key)}
            className={cn(
              'rounded-full border px-3 py-1 text-sm transition-colors',
              filter === c.key ? 'border-accent bg-accent text-white' : 'border-line text-muted',
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <EmptyState icon={<Target className="h-8 w-8" />} title={t('Noch keine Ziele', 'No goals yet')} hint={t('Lege dein erstes Vorhaben an.', 'Add your first intention.')} />
      ) : (
        <div className="space-y-6">
          {groups.map((grp) => (
            <section key={grp.key}>
              <h2 className="mb-2 text-sm uppercase tracking-[0.18em] text-muted">
                {grp.key === 'none' ? t('Ohne Zeithorizont', 'No horizon') : HORIZON_LABEL[grp.key as GoalHorizon][lang]}
              </h2>
              <div className="space-y-3">
                {grp.items.map((g) => (
                  <GoalCard key={g.id} goal={g} onUpdate={(d) => update(g.id, d)} onRemove={() => remove(g.id)} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </Page>
  )
}

function GoalCard({ goal, onUpdate, onRemove }: { goal: Goal; onUpdate: (d: Partial<Goal>) => void; onRemove: () => void }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [sub, setSub] = useState('')
  const subs = goal.subtasks ?? []
  const pct = Math.round(goalProgress(goal) * 100)

  function setSubs(next: SubTask[]) {
    // Keep the done flag in sync: all subtasks done => goal done.
    const allDone = next.length > 0 && next.every((s) => s.done)
    onUpdate({ subtasks: next, done: next.length > 0 ? allDone : goal.done })
  }

  function addSub(e: React.FormEvent) {
    e.preventDefault()
    const v = sub.trim()
    if (!v) return
    setSubs([...subs, { title: v, done: false }])
    setSub('')
  }

  return (
    <article className="card p-4">
      <div className="flex items-center gap-3">
        <button
          onClick={() => onUpdate({ done: !goal.done })}
          aria-label={goal.done ? t('Offen', 'Reopen') : t('Erledigt', 'Done')}
          className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-full border', goal.done ? 'border-accent bg-accent text-white' : 'border-line')}
        >
          {goal.done && <Check className="h-4 w-4" />}
        </button>
        <div className="min-w-0 flex-1">
          <p className={cn('truncate', goal.done && 'text-muted line-through')}>{goal.title}</p>
          {goal.due && <p className="text-xs text-muted">{t('bis', 'by')} {formatLong(goal.due)}</p>}
        </div>
        {subs.length > 0 && <span className="shrink-0 text-xs text-muted">{pct}%</span>}
        <button onClick={() => setOpen((o) => !o)} className="shrink-0 text-muted" aria-label={t('Unterziele', 'Subtasks')}>
          {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>
        <button onClick={onRemove} className="shrink-0 text-muted hover:text-red-500" aria-label={t('Löschen', 'Delete')}>
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {subs.length > 0 && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface">
          <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
        </div>
      )}

      {open && (
        <div className="mt-3 border-t border-line pt-3">
          {subs.length > 0 && (
            <ul className="mb-2 space-y-1">
              {subs.map((s, i) => (
                <li key={i} className="flex items-center gap-2">
                  <button
                    onClick={() => setSubs(subs.map((x, j) => (j === i ? { ...x, done: !x.done } : x)))}
                    aria-label={s.done ? t('Offen', 'Reopen') : t('Erledigt', 'Done')}
                    className={cn('flex h-5 w-5 shrink-0 items-center justify-center rounded-full border', s.done ? 'border-accent bg-accent text-white' : 'border-line')}
                  >
                    {s.done && <Check className="h-3 w-3" />}
                  </button>
                  <span className={cn('flex-1 text-sm', s.done && 'text-muted line-through')}>{s.title}</span>
                  <button onClick={() => setSubs(subs.filter((_, j) => j !== i))} className="text-muted hover:text-red-500" aria-label={t('Löschen', 'Delete')}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <form onSubmit={addSub} className="flex gap-2">
            <input className="input flex-1 !py-1.5 text-sm" placeholder={t('Unterschritt …', 'Subtask …')} value={sub} onChange={(e) => setSub(e.target.value)} />
            <button type="submit" className="btn-ghost !px-2" aria-label={t('Hinzufügen', 'Add')}>
              <Plus className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </article>
  )
}
