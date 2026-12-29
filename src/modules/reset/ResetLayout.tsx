import { NavLink, Outlet } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { useT } from '@/i18n'

export function ResetLayout() {
  const t = useT()
  const tabs = [
    { to: '/reset/atmen', label: t('Atmen', 'Breathing') },
    { to: '/reset/qigong', label: t('Qigong', 'Qigong') },
    { to: '/reset/dehnen', label: t('Dehnen', 'Stretching') },
    { to: '/reset/verlauf', label: t('Verlauf', 'History') },
  ]

  return (
    <section>
      <div className="mb-4">
        <h1 className="text-3xl">{t('Mini-Reset', 'Mini reset')}</h1>
        <p className="mt-1 text-sm text-muted">{t('Atem, Bewegung & Pause', 'Breath, movement & pause')}</p>
      </div>

      <div className="mb-5 -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
        <div className="inline-flex rounded-full border border-line bg-surface p-1">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                cn(
                  'whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                  isActive ? 'bg-accent text-white' : 'text-muted hover:text-ink',
                )
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </div>
      </div>

      <Outlet />
    </section>
  )
}
