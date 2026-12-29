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
  icon: LucideIcon
  end?: boolean
}

/** Main modules in navigation order. */
export const NAV_ITEMS: NavItem[] = [
  { key: 'home', to: '/', label: 'Heute', labelEn: 'Today', icon: CalendarDays, end: true },
  { key: 'tracker', to: '/uebersicht', label: 'Übersicht', labelEn: 'Overview', icon: LayoutGrid },
  { key: 'wellness', to: '/wellness/ernaehrung', label: 'Wellness', labelEn: 'Wellness', icon: Leaf },
  { key: 'reset', to: '/reset/atmen', label: 'Reset', labelEn: 'Reset', icon: Sparkles },
  { key: 'diary', to: '/diary', label: 'Diary', labelEn: 'Diary', icon: BookHeart },
  { key: 'money', to: '/money', label: 'Money', labelEn: 'Money', icon: Wallet },
  { key: 'closet', to: '/closet', label: 'Closet', labelEn: 'Closet', icon: Shirt },
]

/** Modules that can be toggled in Settings (home is always on). */
export const TOGGLEABLE_MODULES = NAV_ITEMS.filter((i) => i.key !== 'home')
