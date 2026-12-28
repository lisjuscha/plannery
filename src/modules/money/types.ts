import type { BaseDoc } from '@/data/firestore'

export type TxType = 'income' | 'expense'

export interface Tx extends BaseDoc {
  type: TxType
  amount: number
  category: string
  date: string // YYYY-MM-DD
  note?: string
}

export interface Budget extends BaseDoc {
  category: string
  monthlyLimit: number
}

export interface SavingsGoal extends BaseDoc {
  title: string
  target: number
  saved: number
  deadline?: string // YYYY-MM-DD
}

export type Interval = 'monatlich' | 'vierteljährlich' | 'halbjährlich' | 'jährlich'

export interface Contract extends BaseDoc {
  name: string
  category: string
  amount: number
  interval: Interval
  /** Nächste Abbuchung (YYYY-MM-DD). */
  nextPayment?: string
  /** Kündigungsfrist in Tagen vor Laufzeitende/Verlängerung. */
  noticeDays?: number
  /** Laufzeitende / nächster Verlängerungstermin (YYYY-MM-DD). */
  termEnd?: string
  cancelled?: boolean
}

export const EXPENSE_CATEGORIES = [
  'Lebensmittel',
  'Restaurant',
  'Shopping',
  'Wohnen',
  'Transport',
  'Freizeit',
  'Gesundheit',
  'Abos',
  'Bildung',
  'Sonstiges',
]

export const INCOME_CATEGORIES = ['Gehalt', 'Nebenjob', 'Erstattung', 'Geschenk', 'Sonstiges']

export const CONTRACT_CATEGORIES = [
  'Abo',
  'Versicherung',
  'Mobilfunk',
  'Internet',
  'Strom',
  'Fitness',
  'Streaming',
  'Sonstiges',
]

export const INTERVALS: Interval[] = ['monatlich', 'vierteljährlich', 'halbjährlich', 'jährlich']

export type AssetType = 'Aktie' | 'ETF' | 'Krypto' | 'Sonstiges'
export const ASSET_TYPES: AssetType[] = ['Aktie', 'ETF', 'Krypto', 'Sonstiges']

export interface Position extends BaseDoc {
  name: string
  type: AssetType
  /** Ticker-Symbol für Live-Kurse (z.B. AAPL, VWCE). Leer = manueller Kurs. */
  ticker?: string
  quantity: number
  buyPrice?: number
  currentPrice?: number
  /** Zeitpunkt des letzten Kurs-Abrufs (ISO). */
  pricedAt?: string
}
