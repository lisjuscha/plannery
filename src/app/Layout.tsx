import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { Nav } from './Nav'
import { Toaster } from '@/components/ui/toast'
import { UpdatePrompt } from './UpdatePrompt'
import { AppearanceSync } from './AppearanceSync'
import { useT } from '@/i18n'

export function Layout() {
  const t = useT()

  return (
    <div className="flex h-dvh flex-col md:pl-56">
      <header
        className="shrink-0 flex items-center border-b border-line bg-cream px-4 pb-3 md:px-8"
        style={{ paddingTop: 'max(0.4rem, env(safe-area-inset-top))', transform: 'translateZ(0)', isolation: 'isolate' }}
      >
        <p className="pt-2 font-script text-2xl text-accent md:hidden">Plannery</p>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto w-full max-w-3xl px-4 pb-24 pt-5 md:px-8 md:pb-10">
          <Suspense fallback={<p className="py-16 text-center font-script text-2xl text-accent">{t('einen Moment …', 'one moment …')}</p>}>
            <Outlet />
          </Suspense>
        </div>
      </main>

      <Nav />
      <Toaster />
      <UpdatePrompt />
      <AppearanceSync />
    </div>
  )
}
