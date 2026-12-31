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
  /** @deprecated Single season of older items; new items use `seasons`. Kept for backward-compatible reads. */
  season?: Season
  /** Seasons this item suits (multi-select). */
  seasons?: Season[]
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

/** English display labels. Stored values stay the German strings (backward compatible). */
export const CATEGORY_EN: Record<ClothingCategory, string> = {
  Oberteile: 'Tops',
  Hosen: 'Trousers',
  Kleider: 'Dresses',
  Röcke: 'Skirts',
  Jacken: 'Jackets',
  Schuhe: 'Shoes',
  Accessoires: 'Accessories',
  Sonstiges: 'Other',
}

export const SEASON_EN: Record<Season, string> = {
  Frühling: 'Spring',
  Sommer: 'Summer',
  Herbst: 'Autumn',
  Winter: 'Winter',
  Ganzjährig: 'All year',
}
