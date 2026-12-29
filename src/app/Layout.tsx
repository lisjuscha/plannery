import { Link, Outlet } from 'react-router-dom'
import { Moon, Sun, LogOut, Settings as SettingsIcon } from 'lucide-react'
import { Nav } from './Nav'
import { useTheme } from './theme'
import { useAuth } from '@/auth/AuthProvider'
import { Toaster } from '@/components/ui/toast'
import { UpdatePrompt } from './UpdatePrompt'

export function Layout() {
  const { isDark, setMode } = useTheme()
  const { user, signOut } = useAuth()

  return (
    <div className="min-h-dvh md:pl-56">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-cream/90 px-4 py-3 backdrop-blur md:px-8">
        <p className="font-script text-2xl text-accent md:hidden">Plannery</p>
        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={() => setMode(isDark ? 'light' : 'dark')}
            className="btn-ghost !px-2"
            aria-label={isDark ? 'Helles Design' : 'Dunkles Design'}
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <Link to="/settings" className="btn-ghost !px-2" aria-label="Einstellungen">
            <SettingsIcon className="h-5 w-5" />
          </Link>
          {user && (
            <button onClick={signOut} className="btn-ghost !px-2" aria-label="Abmelden">
              <LogOut className="h-5 w-5" />
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 pb-24 pt-5 md:px-8 md:pb-10">
        <Outlet />
      </main>

      <Nav />
      <Toaster />
      <UpdatePrompt />
    </div>
  )
}
