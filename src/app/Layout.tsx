import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { Moon, Sun } from 'lucide-react'
import { Nav } from './Nav'
import { useTheme } from './theme'
import { Toaster } from '@/components/ui/toast'
import { UpdatePrompt } from './UpdatePrompt'
import { useT } from '@/i18n'

export function Layout() {
  const { isDark, setMode } = useTheme()
  const t = useT()

  return (
    <div className="min-h-dvh md:pl-56">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-cream/90 px-4 py-3 backdrop-blur md:px-8">
        <p className="font-script text-2xl text-accent md:hidden">Plannery</p>
        <button
          onClick={() => setMode(isDark ? 'light' : 'dark')}
          className="btn-ghost ml-auto !px-2"
          aria-label={isDark ? t('Helles Design', 'Light theme') : t('Dunkles Design', 'Dark theme')}
        >
          {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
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
