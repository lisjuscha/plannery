import {
  CalendarDays,
  LayoutGrid,
  Shirt,
  Leaf,
  Wallet,
  Sparkles,
  BookHeart,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  key: string
  to: string
  label: string
  labelEn: string
  /** Decorative script tagline shown on the home module cards (English, stylistic). */
  tagline: string
  icon: LucideIcon
  end?: boolean
}

/** Main modules in navigation order. */
export const NAV_ITEMS: NavItem[] = [
  { key: 'home', to: '/', label: 'Heute', labelEn: 'Today', tagline: 'one step at a time', icon: CalendarDays, end: true },
  { key: 'tracker', to: '/uebersicht', label: 'Übersicht', labelEn: 'Overview', tagline: 'a year in colour', icon: LayoutGrid },
  { key: 'wellness', to: '/wellness/ernaehrung', label: 'Wellness', labelEn: 'Wellness', tagline: 'move & nourish', icon: Leaf },
  { key: 'reset', to: '/reset/atmen', label: 'Reset', labelEn: 'Reset', tagline: 'pause & breathe', icon: Sparkles },
  { key: 'diary', to: '/diary', label: 'Diary', labelEn: 'Diary', tagline: 'dear diary', icon: BookHeart },
  { key: 'money', to: '/money', label: 'Money', labelEn: 'Money', tagline: 'make it, save it', icon: Wallet },
  { key: 'closet', to: '/closet', label: 'Closet', labelEn: 'Closet', tagline: 'style it, plan it', icon: Shirt },
]

/** Modules that can be toggled in Settings (home is always on). */
export const TOGGLEABLE_MODULES = NAV_ITEMS.filter((i) => i.key !== 'home')
