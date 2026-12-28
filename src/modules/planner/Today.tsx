import { Link } from 'react-router-dom'
import { NAV_ITEMS } from '@/app/navItems'
import { formatLong, todayKey } from '@/lib/date'
import { useAuth } from '@/auth/AuthProvider'

export function Today() {
  const { user } = useAuth()
  const name = user?.email?.split('@')[0] ?? ''
  const hour = new Date().getHours()
  const greeting = hour < 11 ? 'Guten Morgen' : hour < 18 ? 'Hallo' : 'Guten Abend'
  const tiles = NAV_ITEMS.filter((i) => !i.end)

  return (
    <section>
      <p className="font-script text-4xl text-accent">{greeting}{name ? `, ${name}` : ''}</p>
      <h1 className="mt-1 text-2xl">{formatLong(todayKey())}</h1>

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
