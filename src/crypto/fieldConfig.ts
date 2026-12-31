import { decryptValue, encryptValue, getMaster, isEncrypted } from './crypto'

/**
 * Pro Collection die **lesbaren** Struktur-Felder (für Sortierung, Gruppierung, Charts
 * und Kurs-Abruf). Alles andere wird clientseitig verschlüsselt. createdAt/updatedAt/id
 * werden separat gesetzt und bleiben immer lesbar.
 *
 * Hinweis: closetItems.image bleibt lesbar - verschlüsselt würde ein Foto die
 * 1-MiB-Dokumentgrenze sprengen (ein Kleidungsfoto ist zudem wenig sensibel).
 */
const PLAINTEXT: Record<string, string[]> = {
  plannerEntries: ['date', 'done'],
  goals: ['done', 'due', 'horizon', 'order'],
  sidequests: ['type', 'status', 'category', 'image', 'order'],
  habits: ['icon', 'order'],
  habitLog: ['date', 'habitId'],
  trackers: ['icon', 'order'],
  trackerLog: ['trackerId', 'date', 'categoryId'],
  diaryEntries: ['date', 'mood', 'image'],
  moneyTx: ['type', 'category', 'date', 'recurringId'],
  recurringTx: ['type', 'category', 'interval', 'dayOfMonth', 'startDate', 'endDate'],
  budgets: ['category'],
  savingsGoals: ['deadline'],
  contracts: ['category', 'interval', 'nextPayment', 'termEnd', 'noticeDays', 'cancelled'],
  positions: ['type', 'ticker', 'pricedAt'],
  mealPlan: ['date', 'slot'],
  recipes: ['tags'],
  workouts: ['type', 'day'],
  shoppingItems: ['checked'],
  closetItems: ['category', 'season', 'seasons', 'image'],
  outfits: ['date'],
  ingredients: ['category'],
  resetSessions: ['date', 'kind'],
  resetRoutines: ['kind'],
  water: ['date'],
  meals: ['date', 'favorite'],
}

const ALWAYS_PLAIN = new Set(['id', 'createdAt', 'updatedAt'])

/** Verschlüsselt alle Nicht-Struktur-Felder eines zu schreibenden Objekts. */
export async function encryptDoc(collection: string, data: Record<string, unknown>): Promise<Record<string, unknown>> {
  const master = getMaster()
  if (!master) throw new Error('Verschlüsselung gesperrt, bitte entsperren')
  const plain = new Set(PLAINTEXT[collection] ?? [])
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(data)) {
    if (plain.has(k) || ALWAYS_PLAIN.has(k) || v === undefined) out[k] = v
    else out[k] = await encryptValue(master, v)
  }
  return out
}

/** Entschlüsselt alle verschlüsselten Felder eines gelesenen Objekts. */
export async function decryptDoc(data: Record<string, unknown>): Promise<Record<string, unknown>> {
  const master = getMaster()
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(data)) {
    if (isEncrypted(v) && master) {
      try {
        out[k] = await decryptValue(master, v)
      } catch {
        out[k] = null // falscher/fehlender Schlüssel - Feld unlesbar
      }
    } else {
      out[k] = v
    }
  }
  return out
}
