import type { BaseDoc } from '@/data/firestore'

export type QuestType = 'sidequest' | 'curiosity'
export type QuestStatus = 'idea' | 'doing' | 'done'

/** A sidequest (something to experience) or curiosity (something to explore). */
export interface Sidequest extends BaseDoc {
  title: string
  type: QuestType
  status: QuestStatus
  category?: string
  note?: string
  link?: string
  /** Optional photo as a compressed data URL (kept plaintext like closet/diary photos). */
  image?: string
  order?: number
}

export const TYPES: QuestType[] = ['sidequest', 'curiosity']
export const STATUSES: QuestStatus[] = ['idea', 'doing', 'done']

export const TYPE_LABEL: Record<QuestType, { de: string; en: string }> = {
  sidequest: { de: 'Sidequest', en: 'Sidequest' },
  curiosity: { de: 'Neugier', en: 'Curiosity' },
}

export const STATUS_LABEL: Record<QuestStatus, { de: string; en: string }> = {
  idea: { de: 'Idee', en: 'Idea' },
  doing: { de: 'Dabei', en: 'Doing' },
  done: { de: 'Erledigt', en: 'Done' },
}

/** Dot color per status (Tailwind classes). */
export const STATUS_DOT: Record<QuestStatus, string> = {
  idea: 'bg-muted',
  doing: 'bg-amber-400',
  done: 'bg-emerald-400',
}
