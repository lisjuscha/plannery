import type { BaseDoc } from '@/data/firestore'

export type TxType = 'income' | 'expense'

export interface Tx extends BaseDoc {
  type: TxType
  amount: number
  category: string
  date: string // YYYY-MM-DD
  note?: string
  /** Set when this booking was generated from a recurring template (dedup key). */
  recurringId?: string
}

/** Template for a recurring income/expense, materialised into a Tx per occurrence. */
export interface RecurringTx extends BaseDoc {
  type: TxType
  amount: number
  category: string
  interval: Interval
  /** Day of month the charge falls on (clamped to the month length). */
  dayOfMonth: number
  startDate: string // YYYY-MM-DD
  endDate?: string // YYYY-MM-DD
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
  /** Next charge (YYYY-MM-DD). */
  nextPayment?: string
  /** Notice period in days before term end / renewal. */
  noticeDays?: number
  /** Term end / next renewal date (YYYY-MM-DD). */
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
  /** Ticker symbol for live quotes (e.g. AAPL, VWCE). Empty = manual price. */
  ticker?: string
  quantity: number
  buyPrice?: number
  currentPrice?: number
  /** Timestamp of the last quote fetch (ISO). */
  pricedAt?: string
}

/**
 * English display labels. The stored values stay the German strings
 * (backward compatible - categories/types/intervals are persisted as plaintext).
 * Keyed by the German value; display is `t(value, CATEGORY_EN[value] ?? value)`.
 */
export const CATEGORY_EN: Record<string, string> = {
  // Expense categories
  Lebensmittel: 'Groceries',
  Restaurant: 'Restaurant',
  Shopping: 'Shopping',
  Wohnen: 'Housing',
  Transport: 'Transport',
  Freizeit: 'Leisure',
  Gesundheit: 'Health',
  Abos: 'Subscriptions',
  Bildung: 'Education',
  // Income categories
  Gehalt: 'Salary',
  Nebenjob: 'Side job',
  Erstattung: 'Reimbursement',
  Geschenk: 'Gift',
  // Shared
  Sonstiges: 'Other',
}

export const CONTRACT_CATEGORY_EN: Record<string, string> = {
  Abo: 'Subscription',
  Versicherung: 'Insurance',
  Mobilfunk: 'Mobile',
  Internet: 'Internet',
  Strom: 'Electricity',
  Fitness: 'Fitness',
  Streaming: 'Streaming',
  Sonstiges: 'Other',
}

export const INTERVAL_EN: Record<Interval, string> = {
  monatlich: 'monthly',
  vierteljährlich: 'quarterly',
  halbjährlich: 'semi-annually',
  jährlich: 'annually',
}

export const ASSET_TYPE_EN: Record<AssetType, string> = {
  Aktie: 'Stock',
  ETF: 'ETF',
  Krypto: 'Crypto',
  Sonstiges: 'Other',
}
