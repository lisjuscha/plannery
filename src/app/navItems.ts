import {
  CalendarDays,
  LayoutGrid,
  CalendarRange,
  Settings as SettingsIcon,
  Shirt,
  Leaf,
  Wallet,
  Sparkles,
  BookHeart,
  Target,
  Dumbbell,
  Compass,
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

/** Bottom bar - kept lean: home, the module hub, the tracker, and settings. */
export const NAV_ITEMS: NavItem[] = [
  { key: 'home', to: '/', label: 'Heute', labelEn: 'Today', icon: CalendarDays, end: true },
  { key: 'hub', to: '/uebersicht', label: 'Übersicht', labelEn: 'Overview', icon: LayoutGrid },
  { key: 'tracker', to: '/tracker', label: 'Tracker', labelEn: 'Tracker', icon: CalendarRange },
  { key: 'settings', to: '/settings', label: 'Einstellungen', labelEn: 'Settings', icon: SettingsIcon },
]

export interface ModuleItem {
  key: string
  to: string
  label: string
  labelEn: string
  /** Decorative script tagline for the hub cards. */
  tagline: string
  icon: LucideIcon
}

/** Modules reached from the Übersicht hub (and toggleable in Settings). */
export const MODULE_ITEMS: ModuleItem[] = [
  { key: 'goals', to: '/ziele', label: 'Vision', labelEn: 'Vision', tagline: 'aim & grow', icon: Target },
  { key: 'sidequests', to: '/sidequests', label: 'Sidequests', labelEn: 'Sidequests', tagline: 'chase the spark', icon: Compass },
  { key: 'wellness', to: '/wellness/ernaehrung', label: 'Nourish', labelEn: 'Nourish', tagline: 'eat well', icon: Leaf },
  { key: 'sport', to: '/sport', label: 'Sport', labelEn: 'Sport', tagline: 'train & move', icon: Dumbbell },
  { key: 'reset', to: '/reset/atmen', label: 'Reset', labelEn: 'Reset', tagline: 'pause & breathe', icon: Sparkles },
  { key: 'diary', to: '/diary', label: 'Journal', labelEn: 'Journal', tagline: 'dear diary', icon: BookHeart },
  { key: 'money', to: '/money', label: 'Money', labelEn: 'Money', tagline: 'make it, save it', icon: Wallet },
  { key: 'closet', to: '/closet', label: 'Closet', labelEn: 'Closet', tagline: 'style it, plan it', icon: Shirt },
]

/** Modules that can be toggled in Settings (the hub modules). */
export const TOGGLEABLE_MODULES = MODULE_ITEMS
