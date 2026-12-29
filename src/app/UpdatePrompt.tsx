import { useEffect, useRef, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { registerSW } from 'virtual:pwa-register'

/** Meldet eine neue Version und aktualisiert auf Knopfdruck (kein manuelles Neustarten mehr). */
export function UpdatePrompt() {
  const [needRefresh, setNeedRefresh] = useState(false)
  const updateRef = useRef<(reload?: boolean) => Promise<void>>()

  useEffect(() => {
    updateRef.current = registerSW({
      onNeedRefresh() {
        setNeedRefresh(true)
      },
    })
  }, [])

  if (!needRefresh) return null
  return (
    <div
      className="fixed inset-x-0 top-0 z-[70] flex items-center justify-center gap-3 bg-ink px-4 py-2 text-sm text-cream shadow-soft"
      style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }}
    >
      <RefreshCw className="h-4 w-4 shrink-0" />
      <span>Neue Version verfügbar.</span>
      <button
        className="rounded-full bg-cream px-3 py-1 font-medium text-ink"
        onClick={() => updateRef.current?.(true)}
      >
        Aktualisieren
      </button>
    </div>
  )
}
