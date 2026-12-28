import { useState } from 'react'
import { Link } from 'react-router-dom'
import { RefreshCw } from 'lucide-react'
import { NAV_ITEMS } from '@/app/navItems'
import { isEnabled, useModulePrefs } from '@/app/modulePrefs'
import { formatLong, todayKey } from '@/lib/date'
import { useAuth } from '@/auth/AuthProvider'
import { AFFIRMATIONS } from '@/content/affirmations'

export function Today() {
  const { user } = useAuth()
  const prefs = useModulePrefs()
  const name = user?.email?.split('@')[0] ?? ''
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

      <div className="card mt-6 p-6">
        <h2 className="text-xl">Dein Tag</h2>
        <p className="mt-2 text-sm text-muted">
          Hier erscheinen bald deine Aufgaben, Stimmung, geplanten Posts und dein Budget auf
          einen Blick. Die Module werden gerade gebaut.
        </p>
      </div>
    </section>
  )
}
