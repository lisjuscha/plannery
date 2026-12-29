/**
 * Live quotes from Twelve Data. Sends only ticker symbols, never amounts or
 * personal data. Returns a map symbol → price (EUR / trading currency).
 */
import { tr } from '@/i18n'

export async function fetchPrices(symbols: string[], apiKey: string): Promise<Record<string, number>> {
  const unique = [...new Set(symbols.map((s) => s.trim().toUpperCase()).filter(Boolean))]
  if (unique.length === 0 || !apiKey) return {}

  const url = `https://api.twelvedata.com/price?symbol=${encodeURIComponent(unique.join(','))}&apikey=${encodeURIComponent(apiKey)}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(tr(`Kurs-Dienst antwortete mit ${res.status}`, `Quote service responded with ${res.status}`))
  const json = await res.json()

  // Twelve Data error object (e.g. invalid key / rate limit)
  if (json && json.status === 'error') throw new Error(json.message || tr('Kurs-Dienst-Fehler', 'Quote service error'))

  const out: Record<string, number> = {}
  if (unique.length === 1) {
    const p = parseFloat(json.price)
    if (!Number.isNaN(p)) out[unique[0]] = p
  } else {
    for (const sym of unique) {
      const p = parseFloat(json?.[sym]?.price)
      if (!Number.isNaN(p)) out[sym] = p
    }
  }
  return out
}
