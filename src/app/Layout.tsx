import { Suspense } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { Moon, Sun, LogOut, Settings as SettingsIcon } from 'lucide-react'
import { Nav } from './Nav'
import { useTheme } from './theme'
import { useAuth } from '@/auth/AuthProvider'
import { Toaster } from '@/components/ui/toast'
import { UpdatePrompt } from './UpdatePrompt'
import { useT } from '@/i18n'

export function Layout() {
  const { isDark, setMode } = useTheme()
  const { user, signOut } = useAuth()
  const t = useT()

  return (
    <div className="min-h-dvh md:pl-56">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-cream/90 px-4 py-3 backdrop-blur md:px-8">
        <p className="font-script text-2xl text-accent md:hidden">Plannery</p>
        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={() => setMode(isDark ? 'light' : 'dark')}
            className="btn-ghost !px-2"
            aria-label={isDark ? t('Helles Design', 'Light theme') : t('Dunkles Design', 'Dark theme')}
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <Link to="/settings" className="btn-ghost !px-2" aria-label={t('Einstellungen', 'Settings')}>
            <SettingsIcon className="h-5 w-5" />
          </Link>
          {user && (
            <button onClick={signOut} className="btn-ghost !px-2" aria-label={t('Abmelden', 'Sign out')}>
              <LogOut className="h-5 w-5" />
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 pb-24 pt-5 md:px-8 md:pb-10">
        <Suspense fallback={<p className="py-16 text-center font-script text-2xl text-accent">{t('einen Moment …', 'one moment …')}</p>}>
          <Outlet />
        </Suspense>
      </main>

      <Nav />
      <Toaster />
      <UpdatePrompt />
    </div>
  )
}
