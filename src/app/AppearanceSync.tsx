import { useEffect, useRef } from 'react'
import { useAppSettings } from '@/data/firestore'
import { useTheme, setMode, setPalette, setScriptFont, type Mode } from './theme'
import { useLangMode, setLangMode, type LangMode } from '@/i18n'
import {
  useAffirmationSource,
  setAffirmationSource,
  useDiaryPromptMode,
  setDiaryPromptMode,
  type AffirmationSource,
  type DiaryPromptMode,
} from './contentPrefs'

interface AppearancePrefs {
  mode?: Mode
  palette?: string
  scriptFont?: string
  lang?: LangMode
  affirmationSource?: AffirmationSource
  diaryPrompt?: DiaryPromptMode
}

/**
 * Syncs appearance prefs (mode/palette/font/language/content) to Firestore so they follow the
 * user across devices and survive a cache wipe. localStorage stays the instant (anti-flash) cache;
 * Firestore wins on login. Renders nothing.
 */
export function AppearanceSync() {
  const { settings, set, loaded } = useAppSettings()
  const { mode, palette, scriptFont } = useTheme()
  const lang = useLangMode()
  const affirmationSource = useAffirmationSource()
  const diaryPrompt = useDiaryPromptMode()
  const hydrated = useRef(false)

  // Apply the stored appearance once the first settings snapshot arrives.
  useEffect(() => {
    if (!loaded || hydrated.current) return
    hydrated.current = true
    const a = settings.appearance as AppearancePrefs | undefined
    if (a) {
      if (a.mode) setMode(a.mode)
      if (a.palette) setPalette(a.palette)
      if (a.scriptFont) setScriptFont(a.scriptFont)
      if (a.lang) setLangMode(a.lang)
      if (a.affirmationSource) setAffirmationSource(a.affirmationSource)
      if (a.diaryPrompt) setDiaryPromptMode(a.diaryPrompt)
    }
  }, [loaded, settings])

  // Persist any later change back to Firestore.
  useEffect(() => {
    if (!hydrated.current) return
    set({ appearance: { mode, palette, scriptFont, lang, affirmationSource, diaryPrompt } }).catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, palette, scriptFont, lang, affirmationSource, diaryPrompt])

  return null
}
