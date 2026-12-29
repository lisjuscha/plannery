/** Datums-Helfer. Alle Keys sind lokale ISO-Tage (YYYY-MM-DD). */

export function todayKey(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(key: string, delta: number): string {
  const d = parseKey(key)
  d.setDate(d.getDate() + delta)
  return todayKey(d)
}

const WEEKDAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']
const MONTHS = [
  'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
  'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
]

export function formatLong(key: string): string {
  const d = parseKey(key)
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()}. ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

export function formatMonth(year: number, month0: number): string {
  return `${MONTHS[month0]} ${year}`
}

export function monthKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function eur(n: number): string {
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(n)
}

/** Montag (ISO-Wochenstart) des Tages, als YYYY-MM-DD. */
export function mondayOf(key: string): string {
  const d = parseKey(key)
  const mondayIdx = (d.getDay() + 6) % 7
  d.setDate(d.getDate() - mondayIdx)
  return todayKey(d)
}

const WD_SHORT = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
export function weekdayShort(key: string): string {
  return WD_SHORT[(parseKey(key).getDay() + 6) % 7]
}
