import { Link } from 'react-router-dom'
import { Page } from '@/components/ui/Page'
import { MODULE_ITEMS } from './navItems'
import { isEnabled, useModulePrefs } from './modulePrefs'
import { useT } from '@/i18n'

/** Hub: a grid of module cards linking into each area. */
export function Hub() {
  const t = useT()
  const prefs = useModulePrefs()
  const mods = MODULE_ITEMS.filter((m) => isEnabled(prefs, m.key))

  return (
    <Page title={t('Übersicht', 'Overview')} subtitle={t('Alle Bereiche an einem Ort', 'All your areas in one place')}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {mods.map((m) => (
          <Link
            key={m.to}
            to={m.to}
            className="group overflow-hidden rounded-2xl border border-line bg-card shadow-soft transition-transform hover:-translate-y-0.5"
          >
            <div className="bg-accent-soft/60 px-4 pb-2 pt-3">
              <span className="text-[10px] uppercase tracking-[0.18em] text-accent/70">{m.tagline}</span>
            </div>
            <div className="flex items-center gap-3 p-4">
              <m.icon className="h-6 w-6 shrink-0 text-accent" strokeWidth={1.75} />
              <span className="font-script text-base">{t(m.label, m.labelEn)}</span>
            </div>
          </Link>
        ))}
      </div>
    </Page>
  )
}
