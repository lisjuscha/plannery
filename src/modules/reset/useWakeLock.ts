import { useCallback, useEffect, useRef } from 'react'

// Minimal types (not present in all TS libs)
interface WakeLockSentinelLike {
  released: boolean
  release: () => Promise<void>
}

/** Keeps the screen awake while active. Re-acquires after tab switch. */
export function useWakeLock() {
  const ref = useRef<WakeLockSentinelLike | null>(null)
  const active = useRef(false)

  const request = useCallback(async () => {
    active.current = true
    try {
      const nav = navigator as unknown as { wakeLock?: { request: (t: string) => Promise<WakeLockSentinelLike> } }
      if (nav.wakeLock) ref.current = await nav.wakeLock.request('screen')
    } catch {
      /* not supported / denied - non-critical */
    }
  }, [])

  const release = useCallback(async () => {
    active.current = false
    try {
      await ref.current?.release()
    } catch {
      /* ignore */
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
