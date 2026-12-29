/** Date helpers. All keys are local ISO days (YYYY-MM-DD). */
import { getLangMode, resolveLang } from '@/i18n'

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

const WEEKDAYS = {
  de: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
}
const MONTHS = {
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
}

function lang() {
  return resolveLang(getLangMode())
}

export function formatLong(key: string): string {
  const d = parseKey(key)
  const l = lang()
  return l === 'en'
    ? `${WEEKDAYS.en[d.getDay()]}, ${MONTHS.en[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
    : `${WEEKDAYS.de[d.getDay()]}, ${d.getDate()}. ${MONTHS.de[d.getMonth()]} ${d.getFullYear()}`
}

export function formatMonth(year: number, month0: number): string {
  return `${MONTHS[lang()][month0]} ${year}`
}

export function monthKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function eur(n: number): string {
  return new Intl.NumberFormat(lang() === 'en' ? 'en-IE' : 'de-DE', { style: 'currency', currency: 'EUR' }).format(n)
}

/** Monday (ISO week start) of the day, as YYYY-MM-DD. */
export function mondayOf(key: string): string {
  const d = parseKey(key)
  const mondayIdx = (d.getDay() + 6) % 7
  d.setDate(d.getDate() - mondayIdx)
  return todayKey(d)
}

const WD_SHORT = {
  de: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
}
export function weekdayShort(key: string): string {
  return WD_SHORT[lang()][(parseKey(key).getDay() + 6) % 7]
}
