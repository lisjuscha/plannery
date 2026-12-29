import { useEffect, useReducer } from 'react'

export type Mode = 'system' | 'light' | 'dark'

export interface Palette {
  id: string
  name: string
  nameEn: string
  swatch: string
}

/** Selectable decorative (script) fonts for the atelier headings/taglines. */
export interface ScriptFont {
  id: string
  name: string
  family: string
}
export const SCRIPT_FONTS: ScriptFont[] = [
  { id: 'pinyon', name: 'Pinyon', family: '"Pinyon Script", cursive' },
  { id: 'dancing', name: 'Dancing', family: '"Dancing Script", cursive' },
  { id: 'greatvibes', name: 'Great Vibes', family: '"Great Vibes", cursive' },
  { id: 'parisienne', name: 'Parisienne', family: '"Parisienne", cursive' },
]
function fontFamily(id: string): string {
  return (SCRIPT_FONTS.find((f) => f.id === id) ?? SCRIPT_FONTS[0]).family
}

/** Selectable colour palettes (token values live in styles/theme.css). */
export const PALETTES: Palette[] = [
  { id: 'sandsky', name: 'Sand & Himmel', nameEn: 'Sand & Sky', swatch: '#648EC0' },
  { id: 'cerulean', name: 'Cerulean', nameEn: 'Cerulean', swatch: '#6E8CB2' },
  { id: 'rosecafe', name: 'Rosé Café', nameEn: 'Rosé Café', swatch: '#B46C72' },
  { id: 'blueberry', name: 'Blaubeere', nameEn: 'Blueberry', swatch: '#5C6B8A' },
  { id: 'orchard', name: 'Terracotta', nameEn: 'Terracotta', swatch: '#9E4B46' },
]

const MODE_KEY = 'plannery:mode'
const PALETTE_KEY = 'plannery:palette'
const FONT_KEY = 'plannery:scriptFont'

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
let scriptFont = window.localStorage.getItem(FONT_KEY) || 'pinyon'

let listeners: Array<() => void> = []
const emit = () => listeners.forEach((l) => l())

function apply() {
  const root = document.documentElement
  root.classList.toggle('dark', effectiveDark(mode))
  root.setAttribute('data-palette', palette)
  root.style.setProperty('--font-script', fontFamily(scriptFont))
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
export function setScriptFont(f: string) {
  scriptFont = f
  window.localStorage.setItem(FONT_KEY, f)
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
  return { mode, palette, scriptFont, isDark: effectiveDark(mode), setMode, setPalette, setScriptFont }
}
