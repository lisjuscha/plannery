import { NavLink, Outlet } from 'react-router-dom'
import { cn } from '@/lib/cn'

const TABS = [
  { to: '/closet', label: 'Teile', end: true },
  { to: '/closet/outfits', label: 'Outfits' },
  { to: '/closet/kalender', label: 'Kalender' },
]

export function ClosetLayout() {
  return (
    <section>
      <div className="mb-4">
        <h1 className="text-3xl">Closet</h1>
        <p className="mt-1 text-sm text-muted">Garderobe, Outfits &amp; Planung</p>
      </div>

      <div className="mb-5 -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
        <div className="inline-flex rounded-full border border-line bg-surface p-1">
          {TABS.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.end}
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
