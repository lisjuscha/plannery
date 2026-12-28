import {
  CalendarDays,
  Shirt,
  Megaphone,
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
  { to: '/content', label: 'Content', icon: Megaphone },
  { to: '/wellness/rezepte', label: 'Wellness', icon: Leaf },
  { to: '/money', label: 'Money', icon: Wallet },
  { to: '/reset', label: 'Reset', icon: Sparkles },
  { to: '/diary', label: 'Diary', icon: BookHeart },
]
