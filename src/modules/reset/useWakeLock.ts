import { useCallback, useEffect, useRef } from 'react'

// Minimaltypen (nicht in allen TS-libs vorhanden)
interface WakeLockSentinelLike {
  released: boolean
  release: () => Promise<void>
}

/** Hält den Bildschirm an, solange aktiv. Re-acquire nach Tab-Wechsel. */
export function useWakeLock() {
  const ref = useRef<WakeLockSentinelLike | null>(null)
  const active = useRef(false)

  const request = useCallback(async () => {
    active.current = true
    try {
      const nav = navigator as unknown as { wakeLock?: { request: (t: string) => Promise<WakeLockSentinelLike> } }
      if (nav.wakeLock) ref.current = await nav.wakeLock.request('screen')
    } catch {
      /* nicht unterstützt / abgelehnt — unkritisch */
    }
  }, [])

  const release = useCallback(async () => {
    active.current = false
    try {
      await ref.current?.release()
    } catch {
      /* egal */
    }
    ref.current = null
  }, [])

  useEffect(() => {
    const onVisible = () => {
      if (active.current && document.visibilityState === 'visible' && (!ref.current || ref.current.released)) {
        request()
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      release()
    }
  }, [request, release])

  return { request, release }
}
