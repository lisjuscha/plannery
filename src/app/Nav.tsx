import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { NAV_ITEMS } from './navItems'
import { isEnabled, useModulePrefs } from './modulePrefs'
import { useT } from '@/i18n'

/** Mobile: fixed bottom nav. Desktop (md+): left sidebar. */
export function Nav() {
  const prefs = useModulePrefs()
  const t = useT()
  const items = NAV_ITEMS.filter((i) => isEnabled(prefs, i.key))
  return (
    <>
      {/* Bottom nav (mobile) – floating liquid-glass bar */}
      <nav
        aria-label={t('Hauptnavigation', 'Main navigation')}
        className="fixed inset-x-0 bottom-0 z-30 md:hidden"
        style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
      >
        <ul className="mx-3 flex items-stretch justify-between rounded-2xl border border-line/60 bg-card/70 px-1 shadow-soft backdrop-blur-xl backdrop-saturate-150">
          {items.map((item) => (
            <li key={item.to} className="flex-1">
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex flex-col items-center gap-0.5 rounded-xl py-2.5 text-[10px] font-medium transition-colors',
                    isActive ? 'text-accent' : 'text-muted hover:text-ink',
                  )
                }
              >
                <item.icon className="h-5 w-5" strokeWidth={1.75} />
                {t(item.label, item.labelEn)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Sidebar (desktop) */}
      <nav
        aria-label={t('Hauptnavigation', 'Main navigation')}
        className="fixed inset-y-0 left-0 z-30 hidden w-56 flex-col border-r border-line bg-surface px-3 py-6 md:flex"
      >
        <div className="px-3">
          <p className="font-script text-3xl leading-none text-accent">Plannery</p>
          <p className="text-xs text-muted">Atelier</p>
        </div>
        <ul className="mt-8 space-y-1">
          {items.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors',
                    isActive ? 'bg-accent-soft text-ink' : 'text-muted hover:bg-accent-soft/60 hover:text-ink',
                  )
                }
              >
                <item.icon className="h-5 w-5" strokeWidth={1.75} />
                {t(item.label, item.labelEn)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
