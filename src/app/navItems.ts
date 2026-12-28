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
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

/** Hauptmodule in Navigationsreihenfolge. */
export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Heute', icon: CalendarDays, end: true },
  { to: '/closet', label: 'Closet', icon: Shirt },
  { to: '/wellness/ernaehrung', label: 'Wellness', icon: Leaf },
  { to: '/money', label: 'Money', icon: Wallet },
  { to: '/reset/atmen', label: 'Reset', icon: Sparkles },
  { to: '/diary', label: 'Diary', icon: BookHeart },
]
