import { useSyncExternalStore } from 'react'

/**
 * Tiny global signal: how many modals are currently open. The bottom navigation
 * subscribes so it can hide itself while a modal (bottom sheet on mobile) is up -
 * on iOS the nav's backdrop-filter layer can otherwise paint over the sheet and
 * cover its action buttons. A counter handles nested modals safely.
 */
let count = 0
const listeners = new Set<() => void>()

function emit() {
  for (const l of listeners) l()
}

export function pushModal() {
  count += 1
  emit()
}

export function popModal() {
  count = Math.max(0, count - 1)
  emit()
}

export function useAnyModalOpen(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => count > 0,
    () => false,
  )
}
