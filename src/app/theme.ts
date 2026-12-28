import { useEffect, useState } from 'react'

type Theme = 'light' | 'dark'
const KEY = 'plannery:theme'

function systemTheme(): Theme {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function apply(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  const meta = document.querySelector('meta[name="theme-color"]')
  meta?.setAttribute('content', theme === 'dark' ? '#1A1816' : '#F4F1EC')
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(
    () => (window.localStorage.getItem(KEY) as Theme) || systemTheme(),
  )
  useEffect(() => {
    apply(theme)
    window.localStorage.setItem(KEY, theme)
  }, [theme])

  return { theme, toggle: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')) }
}
