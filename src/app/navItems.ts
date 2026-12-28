import {
  CalendarDays,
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
  icon: LucideIcon
  end?: boolean
}

/** Hauptmodule in Navigationsreihenfolge. */
export const NAV_ITEMS: NavItem[] = [
  { key: 'home', to: '/', label: 'Heute', icon: CalendarDays, end: true },
  { key: 'closet', to: '/closet', label: 'Closet', icon: Shirt },
  { key: 'wellness', to: '/wellness/ernaehrung', label: 'Wellness', icon: Leaf },
  { key: 'money', to: '/money', label: 'Money', icon: Wallet },
  { key: 'reset', to: '/reset/atmen', label: 'Reset', icon: Sparkles },
  { key: 'diary', to: '/diary', label: 'Diary', icon: BookHeart },
]

/** Module, die in den Einstellungen ein-/ausgeschaltet werden können (Home bleibt immer an). */
export const TOGGLEABLE_MODULES = NAV_ITEMS.filter((i) => i.key !== 'home')
