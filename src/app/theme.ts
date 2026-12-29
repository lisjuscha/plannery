import { useEffect, useReducer } from 'react'

export type Mode = 'system' | 'light' | 'dark'

export interface Palette {
  id: string
  name: string
  nameEn: string
  swatch: string
  /** Three representative colours for the icon-style palette picker. */
  dots: [string, string, string]
}

/** Selectable decorative (script) fonts for the headings/taglines. */
export interface ScriptFont {
  id: string
  name: string
  family: string
}
export const SCRIPT_FONTS: ScriptFont[] = [
  { id: 'bodoni', name: 'Bodoni', family: '"Bodoni 72 Smallcaps", "Bodoni 72", "Bodoni Moda", Didot, serif' },
  { id: 'optima', name: 'Optima', family: 'Optima, "Optima nova", Candara, "Gill Sans", "Segoe UI", sans-serif' },
]
function fontFamily(id: string): string {
  return (SCRIPT_FONTS.find((f) => f.id === id) ?? SCRIPT_FONTS[0]).family
}

/** Selectable colour palettes (token values live in styles/theme.css). */
export const PALETTES: Palette[] = [
  { id: 'sandsky', name: 'Sand & Himmel', nameEn: 'Sand & Sky', swatch: '#648EC0', dots: ['#648EC0', '#EDEAE5', '#4E3C35'] },
  { id: 'lavender', name: 'Lavender', nameEn: 'Lavender', swatch: '#7A6FC2', dots: ['#7A6FC2', '#F4F2F9', '#2A2740'] },
  { id: 'olive', name: 'Olive', nameEn: 'Olive', swatch: '#6E7A52', dots: ['#6E7A52', '#F2F4ED', '#39402E'] },
  { id: 'bronze', name: 'Bronze', nameEn: 'Bronze', swatch: '#B07D4A', dots: ['#B07D4A', '#F5F0E7', '#4A3B2A'] },
  { id: 'orchard', name: 'Terracotta', nameEn: 'Terracotta', swatch: '#9E4B46', dots: ['#9E4B46', '#F4F1EC', '#40362F'] },
  { id: 'oxblood', name: 'Oxblood', nameEn: 'Oxblood', swatch: '#8C3A46', dots: ['#8C3A46', '#F4EFEA', '#3A2024'] },
  { id: 'mono', name: 'Mono', nameEn: 'Mono', swatch: '#2C2C2E', dots: ['#1A1A1B', '#9A9A9A', '#F2F2F0'] },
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
let scriptFont = window.localStorage.getItem(FONT_KEY) || 'bodoni'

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
