import { useEffect, useState } from 'react'

/**
 * Lightweight i18n. Strings are translated inline at the call site:
 *   const t = useT()
 *   t('Guten Morgen', 'Good morning')
 * This keeps both languages next to the usage and makes migrating module by
 * module trivial — no central key registry to maintain.
 */

export type LangMode = 'system' | 'de' | 'en'
export type Lang = 'de' | 'en'

const KEY = 'plannery:lang'

function loadMode(): LangMode {
  const v = typeof window !== 'undefined' ? window.localStorage.getItem(KEY) : null
  return v === 'de' || v === 'en' || v === 'system' ? v : 'system'
}

function deviceLang(): Lang {
  if (typeof navigator === 'undefined') return 'de'
  return navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en'
}

export function resolveLang(mode: LangMode): Lang {
  return mode === 'system' ? deviceLang() : mode
}

let mode: LangMode = loadMode()
let listeners: Array<(m: LangMode) => void> = []

function emit() {
  if (typeof window !== 'undefined') window.localStorage.setItem(KEY, mode)
  for (const l of listeners) l(mode)
}

export function getLangMode(): LangMode {
  return mode
}

export function setLangMode(next: LangMode) {
  mode = next
  emit()
}

/** Current resolved language, reactive. */
export function useLang(): Lang {
  const [m, setM] = useState(mode)
  useEffect(() => {
    listeners.push(setM)
    return () => {
      listeners = listeners.filter((l) => l !== setM)
    }
  }, [])
  return resolveLang(m)
}

/** Reactive language mode (for the Settings switch). */
export function useLangMode(): LangMode {
  const [m, setM] = useState(mode)
  useEffect(() => {
    listeners.push(setM)
    return () => {
      listeners = listeners.filter((l) => l !== setM)
    }
  }, [])
  return m
}

/** Returns a translator bound to the current language. */
export function useT(): (de: string, en: string) => string {
  const lang = useLang()
  return (de, en) => (lang === 'en' ? en : de)
}

/** Non-hook translator for use outside components. */
export function tr(de: string, en: string): string {
  return resolveLang(mode) === 'en' ? en : de
}
