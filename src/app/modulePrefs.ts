import { useEffect, useState } from 'react'

const KEY = 'plannery:modules'

export type ModulePrefs = Record<string, boolean>

function load(): ModulePrefs {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) || '{}')
  } catch {
    return {}
  }
}

let prefs: ModulePrefs = load()
let listeners: Array<(p: ModulePrefs) => void> = []

function emit() {
  window.localStorage.setItem(KEY, JSON.stringify(prefs))
  listeners.forEach((l) => l(prefs))
}

/** Modul ist an, solange nicht explizit auf false gesetzt (Default an). Home immer an. */
export function isEnabled(p: ModulePrefs, key: string): boolean {
  return key === 'home' || p[key] !== false
}

export function setModule(key: string, on: boolean) {
  prefs = { ...prefs, [key]: on }
  emit()
}

export function useModulePrefs(): ModulePrefs {
  const [p, setP] = useState(prefs)
  useEffect(() => {
    listeners.push(setP)
    return () => {
      listeners = listeners.filter((l) => l !== setP)
    }
  }, [])
  return p
}
