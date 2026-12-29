import { NavLink, Outlet } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { useT } from '@/i18n'

const TABS = [
  { to: '/money', de: 'Übersicht', en: 'Overview', end: true },
  { to: '/money/budget', de: 'Budget', en: 'Budget' },
  { to: '/money/sparen', de: 'Sparen', en: 'Savings' },
  { to: '/money/anlagen', de: 'Anlagen', en: 'Investments' },
  { to: '/money/vertraege', de: 'Verträge', en: 'Contracts' },
  { to: '/money/termine', de: 'Termine', en: 'Dates' },
]

export function MoneyLayout() {
  const t = useT()
  return (
    <section>
      <div className="mb-4">
        <h1 className="text-3xl">Money</h1>
        <p className="mt-1 text-sm text-muted">{t('Budget, Verträge & mehr', 'Budget, contracts & more')}</p>
      </div>

      <div className="mb-5 -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
        <div className="inline-flex rounded-full border border-line bg-surface p-1">
          {TABS.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                cn(
                  'whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                  isActive ? 'bg-accent text-white' : 'text-muted hover:text-ink',
                )
              }
            >
              {t(tab.de, tab.en)}
            </NavLink>
          ))}
        </div>
      </div>

      <Outlet />
    </section>
  )
}
