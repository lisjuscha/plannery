import type { BaseDoc } from '@/data/firestore'

export type ClothingCategory =
  | 'Oberteile'
  | 'Hosen'
  | 'Kleider'
  | 'Röcke'
  | 'Jacken'
  | 'Schuhe'
  | 'Accessoires'
  | 'Sonstiges'

export type Season = 'Frühling' | 'Sommer' | 'Herbst' | 'Winter' | 'Ganzjährig'

export interface ClosetItem extends BaseDoc {
  name: string
  category: ClothingCategory
  color?: string
  season?: Season
  /** Komprimiertes Foto als data:-URL (client-seitig verkleinert). */
  image?: string
}

export interface Outfit extends BaseDoc {
  name: string
  itemIds: string[]
  /** Geplanter Tag (YYYY-MM-DD) für den Outfit-Kalender. */
  date?: string
}

export const CLOTHING_CATEGORIES: ClothingCategory[] = [
  'Oberteile',
  'Hosen',
  'Kleider',
  'Röcke',
  'Jacken',
  'Schuhe',
  'Accessoires',
  'Sonstiges',
]

export const SEASONS: Season[] = ['Frühling', 'Sommer', 'Herbst', 'Winter', 'Ganzjährig']
