import { useEffect, useState } from 'react'

/** User content preferences (device-local), like theme/modulePrefs. */

export type AffirmationSource = 'gentle' | 'bible'
export type DiaryPromptMode = 'journal' | 'bible'

const AFF_KEY = 'plannery:affirmationSource'
const DIARY_KEY = 'plannery:diaryPrompt'

function read<T extends string>(key: string, fallback: T, allowed: readonly T[]): T {
  try {
    const v = window.localStorage.getItem(key)
    return v && (allowed as readonly string[]).includes(v) ? (v as T) : fallback
  } catch {
    return fallback
  }
}

let affSource: AffirmationSource = read(AFF_KEY, 'gentle', ['gentle', 'bible'])
let diaryMode: DiaryPromptMode = read(DIARY_KEY, 'journal', ['journal', 'bible'])
let listeners: Array<() => void> = []

function emit() {
  for (const l of listeners) l()
}

function useStore<T>(select: () => T): T {
  const [, force] = useState(0)
  useEffect(() => {
    const l = () => force((n) => n + 1)
    listeners.push(l)
    return () => {
      listeners = listeners.filter((x) => x !== l)
    }
  }, [])
  return select()
}

export function useAffirmationSource(): AffirmationSource {
  return useStore(() => affSource)
}

export function setAffirmationSource(v: AffirmationSource) {
  affSource = v
  try {
    window.localStorage.setItem(AFF_KEY, v)
  } catch {
    /* ignore */
  }
  emit()
}

export function useDiaryPromptMode(): DiaryPromptMode {
  return useStore(() => diaryMode)
}

export function setDiaryPromptMode(v: DiaryPromptMode) {
  diaryMode = v
  try {
    window.localStorage.setItem(DIARY_KEY, v)
  } catch {
    /* ignore */
  }
  emit()
}
