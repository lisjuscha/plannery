/**
 * Live-Kurse von Twelve Data. Sendet ausschließlich Ticker-Symbole, niemals Beträge
 * oder persönliche Daten. Gibt eine Map Symbol → Preis (EUR/Handelswährung) zurück.
 */
export async function fetchPrices(symbols: string[], apiKey: string): Promise<Record<string, number>> {
  const unique = [...new Set(symbols.map((s) => s.trim().toUpperCase()).filter(Boolean))]
  if (unique.length === 0 || !apiKey) return {}

  const url = `https://api.twelvedata.com/price?symbol=${encodeURIComponent(unique.join(','))}&apikey=${encodeURIComponent(apiKey)}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Kurs-Dienst antwortete mit ${res.status}`)
  const json = await res.json()

  // Fehlerobjekt von Twelve Data (z.B. ungültiger Key / Rate Limit)
  if (json && json.status === 'error') throw new Error(json.message || 'Kurs-Dienst-Fehler')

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
