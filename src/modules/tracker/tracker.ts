import {
  Star,
  Smile,
  Sparkles,
  Dumbbell,
  BookOpen,
  BatteryFull,
  Activity,
  Moon,
  Palette,
  Heart,
  Droplet,
  Leaf,
  PenLine,
  Flower2,
  type LucideIcon,
} from 'lucide-react'
import type { BaseDoc } from '@/data/firestore'

/** Eine Legenden-Kategorie eines Trackers (z. B. „5 Sterne" in Rosa). */
export interface Category {
  id: string
  label: string
  color: string // Hex
}

/** Ein Jahres-Pixel-Tracker (z. B. „rate my day"). */
export interface Tracker extends BaseDoc {
  name: string
  icon: string
  order?: number
  categories: Category[]
}

/** Ein Tageswert: an Tag `date` wurde Kategorie `categoryId` gewählt. */
export interface TrackerLog extends BaseDoc {
  trackerId: string
  date: string // YYYY-MM-DD
  categoryId: string
}

/** Icons zur Auswahl pro Tracker. */
export const TRACKER_ICONS: Record<string, LucideIcon> = {
  star: Star,
  smile: Smile,
  sparkles: Sparkles,
  dumbbell: Dumbbell,
  book: BookOpen,
  battery: BatteryFull,
  activity: Activity,
  moon: Moon,
  palette: Palette,
  heart: Heart,
  droplet: Droplet,
  leaf: Leaf,
  pen: PenLine,
  flower: Flower2,
}

export const TRACKER_ICON_KEYS = Object.keys(TRACKER_ICONS)

export function trackerIcon(key: string): LucideIcon {
  return TRACKER_ICONS[key] ?? Star
}

/** Ästhetische Farbauswahl für Kategorien (hell/dunkel gut lesbar). */
export const TRACKER_COLORS = [
  '#F7B2C4',
  '#F6C9D4',
  '#F3A683',
  '#F8C9A0',
  '#F6D186',
  '#F3E0A3',
  '#D7E3A0',
  '#BFD8B8',
  '#8FBF8F',
  '#A8D5BA',
  '#9AC9C4',
  '#AEC6E8',
  '#B8B5E8',
  '#CDB4E0',
  '#C98BB9',
  '#EF6F6C',
  '#D8CFC4',
  '#CBD2D0',
]

/** Vorlage für einen neuen Tracker (Kategorien ohne id). */
export interface TrackerPreset {
  name: string
  icon: string
  categories: Array<Omit<Category, 'id'>>
}

/** Fertige Tracker-Vorlagen (wie in den Pixa-Beispielen). */
export const TRACKER_PRESETS: TrackerPreset[] = [
  {
    name: 'rate my day',
    icon: 'star',
    categories: [
      { label: '5 Sterne', color: '#8FBF8F' },
      { label: '4 Sterne', color: '#BFD8B8' },
      { label: '3 Sterne', color: '#F3E0A3' },
      { label: '2 Sterne', color: '#F8C9A0' },
      { label: '1 Stern', color: '#EF6F6C' },
    ],
  },
  {
    name: 'Stimmung',
    icon: 'smile',
    categories: [
      { label: 'glücklich', color: '#F8C9A0' },
      { label: 'ruhig', color: '#A8D5BA' },
      { label: 'dankbar', color: '#F7B2C4' },
      { label: 'ängstlich', color: '#B8B5E8' },
      { label: 'traurig', color: '#AEC6E8' },
      { label: 'müde', color: '#D8CFC4' },
    ],
  },
  {
    name: 'skincare log',
    icon: 'sparkles',
    categories: [
      { label: 'reine Haut', color: '#F6C9D4' },
      { label: 'Unreinheiten', color: '#C98BB9' },
      { label: 'fettig', color: '#F6D186' },
      { label: 'trocken', color: '#F8C9A0' },
      { label: 'Rötungen', color: '#F3A683' },
      { label: 'empfindlich', color: '#CDB4E0' },
    ],
  },
  {
    name: 'gym log',
    icon: 'dumbbell',
    categories: [
      { label: 'Beine & Po', color: '#C98BB9' },
      { label: 'Oberkörper', color: '#B8B5E8' },
      { label: 'Core', color: '#F6D186' },
      { label: 'Ganzkörper', color: '#A8D5BA' },
      { label: 'Cardio', color: '#F3A683' },
      { label: 'Ruhetag', color: '#D8CFC4' },
    ],
  },
  {
    name: 'study tracker',
    icon: 'book',
    categories: [
      { label: 'unter 30 min', color: '#F3E0A3' },
      { label: '30-60 min', color: '#D7E3A0' },
      { label: '1-2 Std', color: '#BFD8B8' },
      { label: '2-3 Std', color: '#9AC9C4' },
      { label: '3-4 Std', color: '#AEC6E8' },
      { label: '4-6 Std', color: '#CDB4E0' },
      { label: '6+ Std', color: '#B98FC9' },
    ],
  },
  {
    name: 'social battery',
    icon: 'battery',
    categories: [
      { label: 'voll geladen', color: '#8FBF8F' },
      { label: 'energiegeladen', color: '#BFD8B8' },
      { label: 'dazwischen', color: '#D7E3A0' },
      { label: 'niedrig', color: '#F6D186' },
      { label: 'leer', color: '#F8C9A0' },
    ],
  },
  {
    name: 'health log',
    icon: 'activity',
    categories: [
      { label: 'fit', color: '#A8D5BA' },
      { label: 'erkältet', color: '#F6C9D4' },
      { label: 'Fieber', color: '#CDB4E0' },
      { label: 'Kopfschmerz', color: '#F3E0A3' },
      { label: 'Bauchschmerz', color: '#F3A683' },
      { label: 'Gliederschmerz', color: '#F8C9A0' },
      { label: 'Übelkeit', color: '#F7B2C4' },
    ],
  },
  {
    name: 'pain tracker',
    icon: 'heart',
    categories: [
      { label: 'kein Schmerz', color: '#F3E0A3' },
      { label: 'leicht', color: '#F8C9A0' },
      { label: 'mäßig', color: '#F3A683' },
      { label: 'stark', color: '#F7B2C4' },
      { label: 'sehr stark', color: '#C98BB9' },
    ],
  },
  {
    name: 'Schlaf',
    icon: 'moon',
    categories: [
      { label: 'super', color: '#A8D5BA' },
      { label: 'gut', color: '#BFD8B8' },
      { label: 'okay', color: '#F3E0A3' },
      { label: 'unruhig', color: '#F8C9A0' },
      { label: 'schlecht', color: '#F3A683' },
    ],
  },
  {
    name: 'hobby log',
    icon: 'palette',
    categories: [
      { label: 'Lesen', color: '#F7B2C4' },
      { label: 'Häkeln', color: '#CDB4E0' },
      { label: 'Malen', color: '#F6D186' },
      { label: 'Gaming', color: '#AEC6E8' },
      { label: 'Backen', color: '#F8C9A0' },
      { label: 'Musik', color: '#A8D5BA' },
      { label: 'Fotografie', color: '#F3A683' },
    ],
  },
]

const MONTH_LETTERS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']
export { MONTH_LETTERS }

/** Weekday headers (Monday-first) and month names, per language. */
export const WEEKDAYS: Record<'de' | 'en', string[]> = {
  de: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
  en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
}
export const MONTHS: Record<'de' | 'en', string[]> = {
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
}

export function daysInMonth(year: number, month0: number): number {
  return new Date(year, month0 + 1, 0).getDate()
}

/** Local YYYY-MM-DD for a Date. */
export function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Monday 00:00 of the week containing `d`. */
export function startOfWeek(d: Date): Date {
  const x = new Date(d)
  const offset = (x.getDay() + 6) % 7 // 0 = Monday
  x.setDate(x.getDate() - offset)
  x.setHours(0, 0, 0, 0)
  return x
}

/** Weekday index (0 = Monday) of the first day of a month. */
export function firstWeekday(year: number, month0: number): number {
  return (new Date(year, month0, 1).getDay() + 6) % 7
}

/** YYYY-MM-DD für Jahr/Monat(0)/Tag. */
export function cellKey(year: number, month0: number, day: number): string {
  return `${year}-${String(month0 + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/** Kategorien einer Vorlage mit frischen ids versehen. */
export function withIds(cats: Array<Omit<Category, 'id'>>): Category[] {
  return cats.map((c) => ({ ...c, id: crypto.randomUUID() }))
}
