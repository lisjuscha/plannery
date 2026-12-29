import { useEffect, useReducer } from 'react'

export type Mode = 'system' | 'light' | 'dark'

export interface Palette {
  id: string
  name: string
  nameEn: string
  swatch: string
}

/** Selectable colour palettes (token values live in styles/theme.css). */
export const PALETTES: Palette[] = [
  { id: 'sandsky', name: 'Sand & Himmel', nameEn: 'Sand & Sky', swatch: '#648EC0' },
  { id: 'cerulean', name: 'Cerulean', nameEn: 'Cerulean', swatch: '#5E82AE' },
  { id: 'rosecafe', name: 'Rosé Café', nameEn: 'Rosé Café', swatch: '#B46C72' },
  { id: 'blueberry', name: 'Blaubeere', nameEn: 'Blueberry', swatch: '#5C6B8A' },
  { id: 'orchard', name: 'Orchard', nameEn: 'Orchard', swatch: '#6F7A5A' },
]

const MODE_KEY = 'plannery:mode'
const PALETTE_KEY = 'plannery:palette'

function systemDark(): boolean {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
}
function effectiveDark(m: Mode): boolean {
  return m === 'dark' || (m === 'system' && systemDark())
}

let mode: Mode = ((): Mode => {
  const v = window.localStorage.getItem(MODE_KEY)
  return v === 'light' || v === 'dark' || v === 'system' ? v : 'system'
})()
let palette = window.localStorage.getItem(PALETTE_KEY) || 'sandsky'

let listeners: Array<() => void> = []
const emit = () => listeners.forEach((l) => l())

function apply() {
  const root = document.documentElement
  root.classList.toggle('dark', effectiveDark(mode))
  root.setAttribute('data-palette', palette)
  // theme-color (Statusleiste) an die aktuelle Hintergrundfarbe der Palette anpassen.
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    const bg = getComputedStyle(root).getPropertyValue('--c-cream').trim()
    if (bg) meta.setAttribute('content', `rgb(${bg})`)
  }
}

if (typeof window !== 'undefined') {
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (mode === 'system') {
      apply()
      emit()
    }
  })
  apply()
}

export function setMode(m: Mode) {
  mode = m
  window.localStorage.setItem(MODE_KEY, m)
  apply()
  emit()
}
export function setPalette(p: string) {
  palette = p
  window.localStorage.setItem(PALETTE_KEY, p)
  apply()
  emit()
}

export function useTheme() {
  const [, force] = useReducer((x) => x + 1, 0)
  useEffect(() => {
    listeners.push(force)
    return () => {
      listeners = listeners.filter((l) => l !== force)
    }
  }, [])
  return { mode, palette, isDark: effectiveDark(mode), setMode, setPalette }
}
