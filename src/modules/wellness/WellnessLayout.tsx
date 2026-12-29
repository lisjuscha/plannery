import { NavLink, Outlet } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { useT } from '@/i18n'

export function WellnessLayout() {
  const t = useT()
  const tabs = [
    { to: '/wellness/ernaehrung', label: t('Ernährung', 'Nutrition') },
    { to: '/wellness/wochenplan', label: t('Wochenplan', 'Weekly plan') },
    { to: '/wellness/zutaten', label: t('Zutaten', 'Ingredients') },
    { to: '/wellness/rezepte', label: t('Rezepte', 'Recipes') },
    { to: '/wellness/workouts', label: t('Workouts', 'Workouts') },
    { to: '/wellness/einkauf', label: t('Einkauf', 'Shopping') },
  ]
  return (
    <section>
      <div className="mb-4">
        <h1 className="text-3xl">Wellness</h1>
        <p className="mt-1 text-sm text-muted">{t('Ernährung & Sport', 'Nutrition & fitness')}</p>
      </div>

      <div className="mb-5 -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
        <div className="inline-flex rounded-full border border-line bg-surface p-1">
          {tabs.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              className={({ isActive }) =>
                cn(
                  'whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                  isActive ? 'bg-accent text-white' : 'text-muted hover:text-ink',
                )
              }
            >
              {t.label}
            </NavLink>
          ))}
        </div>
      </div>

      <Outlet />
    </section>
  )
}
